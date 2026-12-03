import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { X } from 'lucide-react';
import { siteData } from '../data/siteData';

const COLORS = {
  ink: 0x000000,
  midGray: 0x525252,
  lightGray: 0xa3a3a3,
};

export default function HeroScene3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const activeItem = selected === null ? null : siteData.ontology[selected];

  useEffect(() => {
    if (selected === null) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!pinsRef.current?.contains(e.target as Node)) setSelected(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        pinsRef.current
          ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
          ?.focus({ preventScroll: true });
        setSelected(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selected]);

  useEffect(() => {
    const container = containerRef.current;
    const pinsLayer = pinsRef.current;
    if (!container || !pinsLayer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    let baseCamZ = 7.2;

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
    const dbg = gl?.getExtension('WEBGL_debug_renderer_info');
    const isSoftware =
      !gl ||
      /swiftshader|llvmpipe|softpipe|software/i.test(
        String(gl.getParameter(dbg?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)),
      );

    const renderer = isSoftware
      ? null
      : new THREE.WebGLRenderer({ canvas, context: gl!, alpha: true, antialias: true });

    if (!renderer) {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } else {
      renderer.setClearColor(0x000000, 0);
      container.appendChild(canvas);
    }

    const rootGroup = new THREE.Group();
    const baseTiltX = THREE.MathUtils.degToRad(14);
    const baseTiltZ = THREE.MathUtils.degToRad(-10);
    rootGroup.rotation.set(baseTiltX, 0, baseTiltZ);
    scene.add(rootGroup);

    // Outer geodesic icosahedron wireframe (monochrome black)
    const outerGeo = new THREE.IcosahedronGeometry(2.05, 2);
    const outerWireGeo = new THREE.WireframeGeometry(outerGeo);
    const outerLineMat = new THREE.LineBasicMaterial({
      color: COLORS.ink,
      transparent: true,
      opacity: 0.52,
    });
    const outerMesh = new THREE.LineSegments(outerWireGeo, outerLineMat);
    rootGroup.add(outerMesh);

    // Inner ontology core octahedron (deep charcoal)
    const coreGeo = new THREE.OctahedronGeometry(0.95, 0);
    const coreEdges = new THREE.EdgesGeometry(coreGeo);
    const coreLineMat = new THREE.LineBasicMaterial({
      color: COLORS.ink,
      transparent: true,
      opacity: 0.88,
    });
    const coreMesh = new THREE.LineSegments(coreEdges, coreLineMat);
    rootGroup.add(coreMesh);

    // Tilted primary orbital ring (dark gray)
    const ring1Geo = new THREE.TorusGeometry(2.45, 0.012, 12, 120);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: COLORS.midGray,
      transparent: true,
      opacity: 0.78,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 2.35;
    ring1.rotation.y = 0.28;
    rootGroup.add(ring1);

    // Orthogonal meridian ring (light gray)
    const ring2Geo = new THREE.TorusGeometry(2.68, 0.008, 10, 120);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: COLORS.lightGray,
      transparent: true,
      opacity: 0.85,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 3;
    ring2.rotation.x = -0.35;
    rootGroup.add(ring2);

    // Monochrome dotted orbital lattice (black + mid-gray points)
    const particleCount = 160;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const cBlack = new THREE.Color(COLORS.ink);
    const cGray = new THREE.Color(COLORS.midGray);

    for (let i = 0; i < particleCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.08 + (i % 5) * 0.14;
      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = r * Math.cos(phi);
      particlePositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tone = i % 3 === 0 ? cBlack : cGray;
      particleColors[i * 3] = tone.r;
      particleColors[i * 3 + 1] = tone.g;
      particleColors[i * 3 + 2] = tone.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.062,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
    });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    rootGroup.add(particlesMesh);

    const anchorCoords = [
      new THREE.Vector3(-1.35, 1.15, 1.15),
      new THREE.Vector3(1.4, 0.95, 1.1),
      new THREE.Vector3(-1.15, -1.1, 1.35),
      new THREE.Vector3(1.25, -0.9, 1.3),
    ];
    const pinButtons = Array.from(pinsLayer.querySelectorAll<HTMLButtonElement>('.hero-scene-pin'));
    const projected = new THREE.Vector3();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 1;
    let height = 1;
    let visible = false;
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;

    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let scrollProgress = 0;
    let targetScroll = 0;

    const onPointerMove = (e: MouseEvent) => {
      if (!visible || reduced.matches) return;
      targetX = e.clientX / window.innerWidth - 0.5;
      targetY = e.clientY / window.innerHeight - 0.5;
    };

    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const travel = Math.max(1, window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, -rect.top / travel));
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const inspecting = pinsLayer.matches(':hover, :has(:focus-visible), :has([aria-expanded="true"])');
      if (reduced.matches) {
        pointerX = pointerY = scrollProgress = elapsed = 0;
      } else if (!inspecting) {
        const ease = 1 - Math.exp(-6 * dt);
        pointerX += (targetX - pointerX) * ease;
        pointerY += (targetY - pointerY) * ease;
        scrollProgress += (targetScroll - scrollProgress) * ease;
        elapsed += dt;
      }

      rootGroup.rotation.set(
        baseTiltX + pointerY * 0.42 + scrollProgress * 0.55,
        Math.sin(elapsed * 0.25) * 0.2 + pointerX * 0.55 + scrollProgress * 0.85,
        baseTiltZ - scrollProgress * 0.28,
      );

      coreMesh.rotation.y = -elapsed * 0.45 + pointerX * 0.5 + scrollProgress * 0.9;
      coreMesh.rotation.x = elapsed * 0.22;
      ring1.rotation.z = elapsed * 0.24 + scrollProgress * 1.25;
      ring2.rotation.z = -elapsed * 0.16 - scrollProgress * 0.8;
      particlesMesh.rotation.y = elapsed * 0.12;

      // "Scroll to dive in": camera zooms smoothly through the outer wireframe lattice toward the core
      camera.position.z =
        baseCamZ * (1 - scrollProgress * 0.68) - Math.abs(pointerX) * 0.04;
      outerLineMat.opacity = Math.max(0.14, 0.52 - scrollProgress * 0.36);
      coreLineMat.opacity = Math.min(1, 0.82 + scrollProgress * 0.18);
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();

      if (renderer) {
        renderer.render(scene, camera);
      }

      for (let i = 0; i < pinButtons.length; i++) {
        const btn = pinButtons[i];
        const anchor = anchorCoords[i];
        if (!btn || !anchor) continue;
        projected.copy(anchor).applyMatrix4(rootGroup.matrixWorld).project(camera);
        const px = (1 + projected.x) * (width / 2);
        const py = (1 - projected.y) * (height / 2);
        btn.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }

      if (visible && !reduced.matches && !inspecting) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const syncRender = () => {
      cancelAnimationFrame(rafId);
      if (visible) {
        lastTime = performance.now();
        renderFrame(lastTime);
      }
    };

    const wake = () => {
      cancelAnimationFrame(rafId);
      if (visible && !reduced.matches) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const mutationObserver = new MutationObserver(wake);
    mutationObserver.observe(pinsLayer, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-expanded'],
    });
    pinsLayer.addEventListener('pointerleave', wake);
    pinsLayer.addEventListener('focusout', wake);

    const resizeObserver = new ResizeObserver(() => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      camera.aspect = width / height;
      baseCamZ = 6.9 / Math.min(1, camera.aspect * 1.05);
      camera.updateProjectionMatrix();
      if (renderer) {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
      }
      onScroll();
      syncRender();
    });

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncRender();
    });

    resizeObserver.observe(container);
    intersectionObserver.observe(container);
    reduced.addEventListener('change', syncRender);
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      pinsLayer.removeEventListener('pointerleave', wake);
      pinsLayer.removeEventListener('focusout', wake);
      reduced.removeEventListener('change', syncRender);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('scroll', onScroll);

      outerGeo.dispose();
      outerWireGeo.dispose();
      outerLineMat.dispose();
      coreGeo.dispose();
      coreEdges.dispose();
      coreLineMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer?.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <>
      <div ref={containerRef} className="ds-hero-canvas-wrap" aria-hidden="true" />
      <div
        ref={pinsRef}
        className="hero-scene-pins"
        role="group"
        aria-label="Inspect Centillion core ontology domains"
      >
        {siteData.ontology.map((node, i) => (
          <button
            key={node.id}
            type="button"
            data-ds
            className="hero-scene-pin"
            aria-label={`Inspect ${node.object}`}
            aria-expanded={selected === i}
            aria-controls={selected === i ? 'hero-node-card' : undefined}
            data-cursor="VIEW"
            onClick={() => setSelected(selected === i ? null : i)}
          >
            {node.id}
          </button>
        ))}

        {activeItem && (
          <aside id="hero-node-card" className="hero-node-card" aria-live="polite">
            <div className="hero-node-card-head">
              <span className="ds-type-micro">
                {activeItem.id} // {activeItem.action}
              </span>
              <button
                type="button"
                data-ds
                className="hero-node-close"
                aria-label="Close ontology node detail"
                onClick={() => {
                  pinsRef.current
                    ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
                    ?.focus({ preventScroll: true });
                  setSelected(null);
                }}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <h3>{activeItem.object}</h3>
            <p>{activeItem.summary}</p>
          </aside>
        )}
      </div>
    </>
  );
}
