import type { PointerEvent, ReactNode } from 'react';
import './depth.css';

// Keep tilt on a child so the pinned chapter timeline owns the outer transform.
export function OfferingCard({ children }: { children: ReactNode }) {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty('--pitch', (0.5 - y) * 4 + 'deg');
    card.style.setProperty('--yaw', (x - 0.5) * 4 + 'deg');
    card.style.setProperty('--light-x', x * 100 + '%');
    card.style.setProperty('--light-y', y * 100 + '%');
    card.dataset.tilt = '';
  }

  return <div className="offering-card grid lg:grid-cols-2" onPointerMove={tilt}
    onPointerLeave={event => { delete event.currentTarget.dataset.tilt; }}
    onPointerCancel={event => { delete event.currentTarget.dataset.tilt; }}>
    {children}
  </div>;
}
