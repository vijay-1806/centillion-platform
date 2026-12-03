import { useEffect, useRef, useState } from 'react';
import { canvasProjection } from './globeProjection';
import * as THREE from 'three';
import { siteData } from '../data/siteData';

const colors = {
  primary: 0x000000, primaryOpacity: .64,
  secondary: 0xA3A3A3, secondaryOpacity: .82,
  points: 0x000000, pointsOpacity: .55,
};

export function WireframeGlobe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const [selected, select] = useState<number | null>(null);
  const item = selected === null ? null : siteData.ontology[selected];
  useEffect(() => {
    if (selected === null) return;
    const dismiss = (event: PointerEvent) => {
      if (!controls.current?.contains(event.target as Node)) select(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        controls.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus({ preventScroll:true });
        select(null);
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [selected]);

  const callouts = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const panel = controls.current;
    if (!container || !panel) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000);
    let baseCameraZ = 8;
    let width = 1, height = 1;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha:true, antialias:true });
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const software = !gl || /swiftshader|llvmpipe|softpipe|software/i.test(
      String(gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)));
    const renderer = software ? null : new THREE.WebGLRenderer({ canvas, context:gl!, alpha:true });
    const displayCanvas = renderer ? canvas : document.createElement('canvas');
    if (!renderer) gl?.getExtension('WEBGL_lose_context')?.loseContext();
    renderer?.setClearColor(0x000000, 0);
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

    const drawCanvas = renderer ? null : canvasProjection(displayCanvas, [wireframeMesh, ringMesh, meridianMesh]);
    // Four real sphere vertices, addressed by latitude row and longitude column.
    const anchors = [[5, 5], [6, 9], [10, 4], [10, 8]].map(([row, column], i) => ({
      vertex: new THREE.Vector3().fromBufferAttribute(sphereGeo.attributes.position, row * 25 + column),
      button: panel.querySelectorAll<HTMLButtonElement>('.globe-node')[i],
    }));
    const projected = new THREE.Vector3();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, frame = 0, last = 0, time = 0;
    let x = 0, y = 0, depth = 0, targetX = 0, targetY = 0, targetDepth = 0;

    const move = (event: MouseEvent) => {
      if (!visible || reduced.matches) return;
      targetX = event.clientX / innerWidth - .5;
      targetY = event.clientY / innerHeight - .5;
    };
    const scroll = () => {
      // On phones the globe follows the headline, so measure travel from its own viewport entry.
      const top = container.getBoundingClientRect().top;
      const start = Math.max(0, Math.min(innerHeight - height, top + window.scrollY));
      targetDepth = Math.min(1, Math.max(0, (start - top) / height));
    };
    const draw = (now: number) => {
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
      last = now;
      // Pause under the pointer so a moving target stays easy to click or inspect.
      const inspecting = panel.matches(':hover, :has(:focus-visible), :has([aria-expanded=true])');
      if (reduced.matches) {
        x = y = depth = time = 0;
      } else if (!inspecting) {
        const ease = 1 - Math.exp(-6 * dt);
        x += (targetX - x) * ease;
        y += (targetY - y) * ease;
        depth += (targetDepth - depth) * ease;
        time += dt;
      }
      // Bounded rotation keeps all four selectable vertices on the visible hemisphere.
      globeGroup.rotation.set(baseRotX + y * .28 + depth * .16,
        Math.sin(time * .22) * .16 + x * .38 + depth * .24, baseRotZ - depth * .15);
      camera.position.z = baseCameraZ * (1 - depth * .13 - x * .035);
      meridianMesh.rotation.x = Math.sin(time * .15) * .3;
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      if (renderer) renderer.render(scene, camera);
      else drawCanvas!(camera, colors.primaryOpacity);

      // Project into CSS pixels after updating both matrices. No React renders per frame.
      for (const { vertex, button } of anchors) {
        projected.copy(vertex).applyMatrix4(globeGroup.matrixWorld).project(camera);
        button.style.transform = `translate3d(${(1 + projected.x) * width / 2}px,${(1 - projected.y) * height / 2}px,0)`;
      }
      callouts.current?.style.setProperty('--orbit-x', x * 22 + 'px');
      callouts.current?.style.setProperty('--orbit-y', y * 15 - depth * 24 + 'px');
      if (visible && !reduced.matches && !inspecting) frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible) draw(performance.now());
    };
    // Resume after the pointer, keyboard focus or open label releases the globe.
    const wake = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches) frame = requestAnimationFrame(draw);
    };
    const selection = new MutationObserver(wake);
    selection.observe(panel, { subtree:true, attributes:true, attributeFilter:['aria-expanded'] });
    panel.addEventListener('pointerleave', wake);
    panel.addEventListener('focusout', wake);
    const resize = new ResizeObserver(() => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      camera.aspect = width / height;
      baseCameraZ = 7.6 / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      const ratio = Math.min(devicePixelRatio, 1500 / Math.max(width, height));
      if (renderer) {
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height);
      } else {
        displayCanvas.width = Math.round(width * ratio);
        displayCanvas.height = Math.round(height * ratio);
        displayCanvas.style.width = width + 'px';
        displayCanvas.style.height = height + 'px';
      }
      scroll();
      sync();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(container);
    observer.observe(container);
    reduced.addEventListener('change', sync);
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });

    return () => {
      observer.disconnect();
      selection.disconnect();
      panel.removeEventListener('pointerleave', wake);
      panel.removeEventListener('focusout', wake);
      resize.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', sync);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('scroll', scroll);
      sphereGeo.dispose();
      wireframeGeo.dispose();
      ringGeo.dispose();
      ringEdges.dispose();
      meridianGeo.dispose();
      meridianEdges.dispose();
      primaryLineMat.dispose();
      secondaryLineMat.dispose();
      pointsMat.dispose();
      renderer?.dispose();
      displayCanvas.remove();
    };
  }, []);

  return <>
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
    <div ref={callouts} className="orbital-callouts">
      {siteData.ui.globe.map(label => <span key={label}>{label}</span>)}
    </div>
    <div ref={controls} className="globe-controls" role="group" aria-label="Explore Centillion architecture nodes">
      {siteData.ontology.map((node, i) => <button key={node.id} className="globe-node"
        aria-label={'Inspect ' + node.object} aria-expanded={selected === i}
        aria-controls={selected === i ? 'globe-note' : undefined}
        onClick={() => select(selected === i ? null : i)}>{node.id}</button>)}
      {item && <aside className="globe-note" id="globe-note" aria-live="polite">
        <header><span className="eyebrow">{item.id} // {item.action}</span>
          <button aria-label="Close globe label" onClick={() => {
            controls.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus({ preventScroll:true });
            select(null);
          }}>×</button>
        </header>
        <h3>{item.object}</h3><p>{item.summary}</p>
      </aside>}
    </div>
  </>;
}
