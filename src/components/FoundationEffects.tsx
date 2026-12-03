import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../scrollMotion';
import { siteData } from '../data/siteData';
import './foundation.css';

const bootLines = [
  'INITIALIZING ONTOLOGY_CORE...',
  'MAPPING DATA LINEAGE...',
  'LOADING ARCHITECTURE WORKBENCH...',
  'INTERFACE READY',
];

export function FoundationEffects() {
  const cursor = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)', () => {
      const layer = cursor.current!;
      const dot = layer.querySelector('i')!;
      const ring = layer.querySelector('svg')!;
      const html = document.documentElement;
      // The square tracks the hit point exactly. Retarget two reusable tweens for the ring.
      const follow = { duration: 0.24, ease: 'power3.out' };
      const moveX = gsap.quickTo(ring, 'x', follow);
      const moveY = gsap.quickTo(ring, 'y', follow);
      let magnet: HTMLElement | null = null;
      let visible = false;

      function release() {
        if (!magnet) return;
        magnet.style.removeProperty('translate');
        magnet.removeAttribute('data-magnetic');
        magnet = null;
      }
      function hide() {
        release();
        visible = false;
        layer.hidden = true;
        html.classList.remove('precision-pointer');
      }
      function move(event: PointerEvent) {
        const target = event.target;
        // Native dialogs live above fixed elements. Preserve their cursor and native editing affordances.
        if (event.pointerType !== 'mouse' || !(target instanceof Element) ||
          target.closest('dialog,input,textarea,select,[contenteditable],button:disabled')) {
          hide();
          return;
        }
        const { clientX: x, clientY: y } = event;
        if (!visible) {
          moveX(x, x);
          moveY(y, y);
          layer.hidden = false;
          html.classList.add('precision-pointer');
          visible = true;
        } else {
          moveX(x);
          moveY(y);
        }
        dot.style.transform = `translate3d(${x}px,${y}px,0)`;
        const control = target.closest<HTMLElement>('button,a[href],summary');
        layer.toggleAttribute('data-hover', !!control);
        // Limit displacement so compact targets stay under the pointer. Individual translate
        // leaves existing GSAP and Framer transforms intact.
        if (control !== magnet) release();
        if (!control?.matches('button,a[href]')) return;
        const box = control.getBoundingClientRect();
        const pull = (offset: number) => Math.max(-3, Math.min(3, offset * 0.12));
        const dx = pull(x - box.left - box.width / 2);
        const dy = pull(y - box.top - box.height / 2);
        magnet = control;
        control.setAttribute('data-magnetic', '');
        control.style.translate = `${dx}px ${dy}px`;
      }
      const events = new AbortController();
      const options = { signal: events.signal };
      window.addEventListener('pointermove', move, options);
      window.addEventListener('pointerover', move, options);
      document.documentElement.addEventListener('pointerleave', hide, options);
      window.addEventListener('blur', hide, options);
      window.addEventListener('keydown', hide, options);
      window.addEventListener('scroll', release, options);
      return () => { events.abort(); hide(); };
    });
    return () => media.revert();
  }, []);

  return <>
    <div className="boot-screen" data-boot aria-hidden="true">
      <div className="boot-terminal">
        <div className="boot-heading"><strong>■ {siteData.profile.name}</strong><span>ARCHITECTURE // BOOT</span></div>
        {bootLines.map((line, i) => <div key={line} data-boot-line>
          <span>[ 0{i + 1} ]</span> {line}
        </div>)}
        <div className="boot-track"><div data-boot-fill /></div>
      </div>
    </div>
    <div ref={cursor} className="precision-layer" hidden aria-hidden="true">
      <i />
      <svg width="34" height="34" viewBox="0 0 34 34">
        <circle cx="17" cy="17" r="10" fill="none" stroke="currentColor" />
      </svg>
    </div>
  </>;
}
