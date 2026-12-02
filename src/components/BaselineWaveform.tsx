import { useEffect, useRef } from 'react';

function points(time: number) {
  return Array.from({ length: 56 }, (_, index) => {
    const x = 10 + index * 500 / 55;
    const y = 52 + Math.sin(index * 0.49 - time * 1.8) * 6
      + Math.sin(index * 1.69 - time * 3.1) * 2.5;
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
}

export function BaselineWaveform() {
  const line = useRef<SVGPolylineElement>(null);

  useEffect(() => {
    const element = line.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    const render = (time: number) => {
      element.setAttribute('points', points(time / 1000));
      frame = requestAnimationFrame(render);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches && !document.hidden) frame = requestAnimationFrame(render);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element.ownerSVGElement!);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <polyline ref={line} className="baseline-waveform" points={points(0)} />;
}
