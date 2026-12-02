import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { siteData } from '../data/siteData';

const colors = {
  primary: 0x000000, primaryOpacity: .64,
  secondary: 0xA3A3A3, secondaryOpacity: .82,
  points: 0x000000, pointsOpacity: .55,
};

export function WireframeGlobe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const callouts = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    const baseCameraZ = 5.4;
    camera.position.z = baseCameraZ;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = gl.getParameter(debugInfo?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    // Rasterize once on software WebGL so the decorative globe cannot monopolize scroll frames.
    const softwareCanvas = /swiftshader|llvmpipe|softpipe|software/i.test(String(rendererName))
      ? document.createElement('canvas')
      : undefined;
    const displayCanvas = softwareCanvas ?? renderer.domElement;
    const sizeCanvas = (width: number, height: number) => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 520 / Math.max(width, height)));
      renderer.setSize(width, height);
    };
    sizeCanvas(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(displayCanvas);

    const globeGroup = new THREE.Group();
    const baseRotX = THREE.MathUtils.degToRad(12);
    const baseRotZ = THREE.MathUtils.degToRad(14);
    globeGroup.rotation.x = baseRotX;
    globeGroup.rotation.z = baseRotZ;
    scene.add(globeGroup);


    // Outer wireframe sphere
    const sphereGeo = new THREE.SphereGeometry(2.15, 24, 16);
    const wireframeGeo = new THREE.WireframeGeometry(sphereGeo);
    const primaryLineMat = new THREE.LineBasicMaterial({
      color: colors.primary,
      transparent: true,
      opacity: colors.primaryOpacity,
    });
    const wireframeMesh = new THREE.LineSegments(wireframeGeo, primaryLineMat);
    globeGroup.add(wireframeMesh);

    // Primary equatorial orbital ring
    const ringGeo = new THREE.RingGeometry(2.56, 2.575, 96);
    const ringEdges = new THREE.EdgesGeometry(ringGeo);
    const secondaryLineMat = new THREE.LineBasicMaterial({
      color: colors.secondary,
      transparent: true,
      opacity: colors.secondaryOpacity,
    });
    const ringMesh = new THREE.LineSegments(ringEdges, secondaryLineMat);
    ringMesh.rotation.x = Math.PI / 2.2;
    globeGroup.add(ringMesh);

    // Secondary orthogonal meridian ring for depth during scroll tilt
    const meridianGeo = new THREE.RingGeometry(2.38, 2.39, 72);
    const meridianEdges = new THREE.EdgesGeometry(meridianGeo);
    const meridianMesh = new THREE.LineSegments(meridianEdges, secondaryLineMat);
    meridianMesh.rotation.y = Math.PI / 3;
    globeGroup.add(meridianMesh);

    // Subtle vertex nodes
    const pointsMat = new THREE.PointsMaterial({
      color: colors.points,
      size: 0.032,
      transparent: true,
      opacity: colors.pointsOpacity,
    });
    const pointsCloud = new THREE.Points(sphereGeo, pointsMat);
    globeGroup.add(pointsCloud);

    // Scroll targets & smoothed state
    let targetScrollRatio = 0;
    let smoothedScrollRatio = 0;
    let targetHeroScroll = 0;
    let smoothedHeroScroll = 0;
    let idleRotationY = 0;
    let lastTime = performance.now();

    const updateScrollTargets = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScrollRatio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      const heroHeight = Math.max(400, container.clientHeight || window.innerHeight);
      targetHeroScroll = Math.min(1.5, Math.max(0, scrollTop / heroHeight));
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let pointerX = 0;
    let pointerY = 0;
    const move = (event: MouseEvent) => {
      if (!visible || reducedMotion.matches) return;
      pointerX = event.clientX / innerWidth - .5;
      pointerY = event.clientY / innerHeight - .5;
      moveCallouts();
    };
    const moveCallouts = () => {
      if (!visible || reducedMotion.matches) return;
      targetHeroScroll = Math.min(1.5, window.scrollY / Math.max(400, height));
      callouts.current?.style.setProperty('--orbit-x', (pointerX * 22) + 'px');
      callouts.current?.style.setProperty('--orbit-y', (pointerY * 15 - targetHeroScroll * 24) + 'px');
    };
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('scroll', moveCallouts, { passive: true });
    let animationFrameId = 0;
    const stopRendering = () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', updateScrollTargets);
    };
    const animate = (now: number) => {
      animationFrameId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Exponential smoothing independent of refresh rate
      const damping = 1 - Math.exp(-5.5 * dt);
      smoothedScrollRatio += (targetScrollRatio - smoothedScrollRatio) * damping;
      smoothedHeroScroll += (targetHeroScroll - smoothedHeroScroll) * damping;

      idleRotationY += 0.085 * dt;

      // Smooth scroll-linked rotation, tilt, vertical parallax, and depth
      globeGroup.rotation.y = idleRotationY + smoothedScrollRatio * Math.PI * 1.15 + pointerX * .18;
      globeGroup.rotation.x = baseRotX + smoothedHeroScroll * 0.36 + pointerY * .12;
      globeGroup.rotation.z = baseRotZ - smoothedHeroScroll * 0.16;
      globeGroup.position.y = -smoothedHeroScroll * 0.38;

      const scaleFactor = 1 + smoothedHeroScroll * 0.1;
      globeGroup.scale.setScalar(scaleFactor);
      camera.position.z = baseCameraZ - smoothedHeroScroll * 0.32;

      ringMesh.rotation.z -= 0.05 * dt + smoothedHeroScroll * 0.004;
      meridianMesh.rotation.x += 0.03 * dt;

      // Subtle opacity attenuation as hero scrolls out of focus
      const activeColors = colors;
      const fade = Math.max(0.25, 1 - smoothedHeroScroll * 0.55);
      primaryLineMat.opacity = activeColors.primaryOpacity * fade;
      secondaryLineMat.opacity = activeColors.secondaryOpacity * fade;
      pointsMat.opacity = activeColors.pointsOpacity * fade;

      renderer.render(scene, camera);
    };
    const renderStill = () => {
      if (!visible || (!softwareCanvas && !reducedMotion.matches)) return;
      globeGroup.rotation.set(baseRotX, 0, baseRotZ);
      globeGroup.position.y = 0;
      globeGroup.scale.setScalar(1);
      camera.position.z = baseCameraZ;
      renderer.render(scene, camera);
      if (softwareCanvas) {
        softwareCanvas.width = renderer.domElement.width;
        softwareCanvas.height = renderer.domElement.height;
        softwareCanvas.style.width = renderer.domElement.style.width;
        softwareCanvas.style.height = renderer.domElement.style.height;
        softwareCanvas.getContext('2d')?.drawImage(renderer.domElement, 0, 0);
      }
    };


    const syncRendering = () => {
      stopRendering();
      if (!visible) return;
      if (softwareCanvas || reducedMotion.matches) {
        renderStill();
        return;
      }

      updateScrollTargets();
      lastTime = performance.now();
      window.addEventListener('scroll', updateScrollTargets, { passive: true });
      animationFrameId = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncRendering();
    });
    observer.observe(container);
    reducedMotion.addEventListener('change', syncRendering);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      sizeCanvas(w, h);
      syncRendering();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener('change', syncRendering);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('scroll', moveCallouts);
      stopRendering();
      window.removeEventListener('resize', handleResize);
      sphereGeo.dispose();
      wireframeGeo.dispose();
      ringGeo.dispose();
      ringEdges.dispose();
      meridianGeo.dispose();
      meridianEdges.dispose();
      primaryLineMat.dispose();
      secondaryLineMat.dispose();
      pointsMat.dispose();
      renderer.dispose();
      displayCanvas.remove();
    };
  }, []);

  return <>
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
    <div ref={callouts} className="orbital-callouts">
      {siteData.ui.globe.map(label => <span key={label}>{label}</span>)}
    </div>
  </>;
}
