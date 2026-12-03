import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../scrollMotion';
import { siteData } from '../data/siteData';
import './foundation.css';

const letters = siteData.profile.name.split('');

export function FoundationEffects() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelLayerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
      () => {
        const layer = cursorRef.current;
        const labelLayer = labelLayerRef.current;
        if (!layer || !labelLayer) return undefined;

        const dot = layer.querySelector<HTMLElement>('.precision-dot');
        const ring = layer.querySelector<SVGSVGElement>('.precision-ring');
        const labelEl = labelLayer.querySelector<HTMLElement>('.precision-label');
        if (!dot || !ring || !labelEl) return undefined;

        const html = document.documentElement;
        const follow = { duration: 0.24, ease: 'power3.out' };
        const moveRingX = gsap.quickTo(ring, 'x', follow);
        const moveRingY = gsap.quickTo(ring, 'y', follow);
        const moveLabelX = gsap.quickTo(labelEl, 'x', { duration: 0.19, ease: 'power3.out' });
        const moveLabelY = gsap.quickTo(labelEl, 'y', { duration: 0.19, ease: 'power3.out' });

        let magnet: HTMLElement | null = null;
        let visible = false;
        let lastLabel = '';

        function releaseMagnet() {
          if (!magnet) return;
          magnet.style.removeProperty('translate');
          magnet.removeAttribute('data-magnetic-active');
          magnet = null;
        }

        function hideCursor() {
          releaseMagnet();
          visible = false;
          layer!.hidden = true;
          labelLayer!.hidden = true;
          labelLayer!.removeAttribute('data-cursor-active');
          html.classList.remove('precision-pointer');
        }

        function onMove(event: PointerEvent) {
          const target = event.target;
          if (
            event.pointerType !== 'mouse' ||
            !(target instanceof Element) ||
            target.closest('dialog,input,textarea,select,[contenteditable],button:disabled')
          ) {
            hideCursor();
            return;
          }

          const { clientX: x, clientY: y } = event;
          if (!visible) {
            moveRingX(x, x);
            moveRingY(y, y);
            moveLabelX(x, x);
            moveLabelY(y, y);
            layer!.hidden = false;
            labelLayer!.hidden = false;
            html.classList.add('precision-pointer');
            visible = true;
          } else {
            moveRingX(x);
            moveRingY(y);
            moveLabelX(x);
            moveLabelY(y);
          }

          dot!.style.transform = `translate3d(${x}px,${y}px,0)`;

          const cursorOwner = target.closest<HTMLElement>('[data-cursor]');
          const cursorText = cursorOwner?.getAttribute('data-cursor') ?? '';
          if (cursorText) {
            if (cursorText !== lastLabel) {
              lastLabel = cursorText;
              labelEl!.textContent = cursorText;
            }
            labelLayer!.setAttribute('data-cursor-active', '');
          } else {
            lastLabel = '';
            labelLayer!.removeAttribute('data-cursor-active');
          }

          const control = target.closest<HTMLElement>('button, a[href], summary, [data-magnetic]');
          layer!.toggleAttribute('data-hover', Boolean(control));

          if (control !== magnet) releaseMagnet();
          if (!control || !control.matches('button, a[href], [data-magnetic]')) return;

          const box = control.getBoundingClientRect();
          const strength = control.hasAttribute('data-magnetic') ? 0.24 : 0.12;
          const clampMax = control.hasAttribute('data-magnetic') ? 9 : 3.5;
          const pull = (offset: number) => Math.max(-clampMax, Math.min(clampMax, offset * strength));
          const dx = pull(x - box.left - box.width / 2);
          const dy = pull(y - box.top - box.height / 2);

          magnet = control;
          control.setAttribute('data-magnetic-active', '');
          control.style.translate = `${dx}px ${dy}px`;
        }

        const events = new AbortController();
        const options = { signal: events.signal };
        window.addEventListener('pointermove', onMove, options);
        window.addEventListener('pointerover', onMove, options);
        document.documentElement.addEventListener('pointerleave', hideCursor, options);
        window.addEventListener('blur', hideCursor, options);
        window.addEventListener('keydown', hideCursor, options);
        window.addEventListener('scroll', releaseMagnet, options);

        return () => {
          events.abort();
          hideCursor();
        };
      },
    );

    return () => media.revert();
  }, []);

  return (
    <>
      <div className="boot-screen" data-boot aria-hidden="true">
        <div className="boot-backdrop" data-boot-backdrop />
        <div className="boot-stage">
          <div className="boot-top-row" data-boot-meta>
            <span>{siteData.profile.name} // ARCHITECTURE</span>
            <span>00 — 07</span>
          </div>
          <div className="boot-wordmark-mask">
            <div className="boot-wordmark" data-boot-wordmark>
              {letters.map((ch, idx) => (
                <span key={`${ch}-${idx}`} className="boot-char-wrap">
                  <span className="boot-char" data-boot-char>
                    {ch}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div className="boot-track" data-boot-meta>
            <div className="boot-track-fill" data-boot-fill />
          </div>
          <div className="boot-counter-row" data-boot-meta>
            <span className="boot-skip">Press any key or scroll to skip</span>
            <span className="boot-pct" data-boot-pct>
              000%
            </span>
          </div>
        </div>
      </div>

      <div ref={cursorRef} className="precision-layer" hidden aria-hidden="true">
        <span className="precision-dot" />
        <svg className="precision-ring" width="38" height="38" viewBox="0 0 38 38">
          <circle cx="19" cy="19" r="11" />
        </svg>
      </div>
      <div ref={labelLayerRef} className="precision-label-layer" hidden aria-hidden="true">
        <span className="precision-label" />
      </div>
    </>
  );
}
