import * as THREE from 'three';

// Software WebGL can stall the scroll thread. Project the same Three.js line geometry
// into a lightweight canvas instead, keeping the interactive nodes aligned on both paths.
export function canvasProjection(canvas: HTMLCanvasElement, lines: THREE.LineSegments[]) {
  const context = canvas.getContext('2d')!;
  const projection = new THREE.Matrix4();
  const point = new THREE.Vector3();
  return (camera: THREE.PerspectiveCamera, opacity: number) => {
    const w = canvas.width / 2;
    const h = canvas.height / 2;
    context.clearRect(0, 0, w * 2, h * 2);
    context.globalAlpha = opacity;
    context.lineWidth = .85;
    lines.forEach((line, index) => {
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(line.matrixWorld);
      const vertices = line.geometry.getAttribute('position');
      context.strokeStyle = index ? '#A3A3A3' : '#000000';
      context.beginPath();
      for (let i = 0; i < vertices.count; i++) {
        point.fromBufferAttribute(vertices, i).applyMatrix4(projection);
        const x = (point.x + 1) * w;
        const y = (1 - point.y) * h;
        if (i % 2) context.lineTo(x, y);
        else context.moveTo(x, y);
      }
      context.stroke();
    });
  };
}
