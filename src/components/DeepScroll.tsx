import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { prefersReducedMotion, withViewTransition } from '../design/motion';
import { gsap, ScrollTrigger, scrollToPosition } from '../scrollMotion';
import './systems-behaviour.css';

export interface DeepScrollLayer {
  id: string;
  label: string;
  content: ReactNode;
}

interface DeepScrollProps {
  layers: DeepScrollLayer[];
  closingContent?: ReactNode;
  scrollDistanceVh?: number;
  onProgress?: (progress: number, activeIndex: number) => void;
  scrollerRef?: RefObject<HTMLElement | null>;
  className?: string;
  ariaLabel?: string;
}

export function DeepScroll({
  layers,
  closingContent,
  scrollDistanceVh = 220,
  onProgress,
  scrollerRef,
  className = '',
  ariaLabel = 'Layered deep-scroll stage',
}: DeepScrollProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [depthPct, setDepthPct] = useState(0);
  const [pinned, setPinned] = useState(false);

  const totalSteps = layers.length + (closingContent ? 1 : 0);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const viewport = viewportRef.current;
    if (!wrap || !viewport || layers.length === 0) return;

    const media = gsap.matchMedia();
    media.add(
      '(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)',
      () => {
        const layerEls = Array.from(viewport.querySelectorAll<HTMLElement>('[data-deep-layer]'));
        const closingEl = viewport.querySelector<HTMLElement>('[data-deep-closing]');

        // Initial depth state: layer 0 is sharp at 1, deeper layers sit scaled down & softly blurred behind
        layerEls.forEach((el, idx) => {
          if (idx === 0) {
            gsap.set(el, { scale: 1, opacity: 1, filter: 'blur(0px)', zIndex: totalSteps - idx });
          } else {
            gsap.set(el, {
              scale: 0.74,
              opacity: 0,
              filter: 'blur(7px)',
              zIndex: totalSteps - idx,
            });
          }
        });
        if (closingEl) {
          gsap.set(closingEl, { scale: 0.82, opacity: 0, filter: 'blur(6px)', zIndex: 1 });
        }

        const tl = gsap.timeline({ paused: true });
        const segments = Math.max(1, totalSteps - 1);

        for (let i = 0; i < segments; i++) {
          const current = layerEls[i];
          const next = i + 1 < layerEls.length ? layerEls[i + 1] : closingEl;
          if (!current || !next) continue;

          tl.to(
            current,
            {
              scale: 1.12,
              opacity: 0,
              filter: 'blur(7px)',
              ease: 'power1.inOut',
              duration: 1,
            },
            i,
          ).to(
            next,
            {
              scale: 1,
              opacity: 1,
              filter: 'blur(0px)',
              ease: 'power1.out',
              duration: 1,
            },
            i,
          );
        }

        const scrollerEl = scrollerRef?.current ?? undefined;
        const st = ScrollTrigger.create({
          ...(scrollerEl ? { scroller: scrollerEl } : {}),
          animation: tl,
          trigger: wrap,
          start: 'top 10%',
          end: () => `+=${Math.round((window.innerHeight * scrollDistanceVh) / 100)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.35,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = Math.min(totalSteps - 1, Math.floor(p * totalSteps));
            setActiveIndex(idx);
            setDepthPct(Math.round(p * 100));
            onProgress?.(p, idx);
          },
        });

        triggerRef.current = st;
        setPinned(true);
        if (document.fonts?.ready) {
          void document.fonts.ready.then(() => ScrollTrigger.refresh());
        }

        const onResize = () => ScrollTrigger.refresh();
        window.addEventListener('resize', onResize, { passive: true });

        return () => {
          window.removeEventListener('resize', onResize);
          triggerRef.current = null;
          setPinned(false);
          st.kill();
          tl.kill();
        };
      },
    );

    return () => media.revert();
  }, [layers.length, closingContent, scrollDistanceVh, totalSteps, onProgress, scrollerRef]);

  const jumpToLayer = (idx: number) => {
    const dir = idx >= activeIndex ? 1 : -1;
    const targetLayer =
      idx < layers.length
        ? viewportRef.current?.querySelector<HTMLElement>(`[data-deep-layer="${idx}"]`)
        : viewportRef.current?.querySelector<HTMLElement>('[data-deep-closing]');

    withViewTransition(() => {
      const st = triggerRef.current;
      if (st) {
        const targetProgress = totalSteps > 1 ? idx / (totalSteps - 1) : 0;
        const targetY = st.start + (st.end - st.start) * targetProgress;
        const scrollerEl = scrollerRef?.current;
        if (scrollerEl) {
          scrollerEl.scrollTo({ top: targetY, behavior: 'smooth' });
        } else {
          scrollToPosition(targetY);
        }
      } else {
        setActiveIndex(idx);
        setDepthPct(totalSteps > 1 ? Math.round((idx / (totalSteps - 1)) * 100) : 100);
      }

      if (targetLayer && !prefersReducedMotion()) {
        gsap.fromTo(
          targetLayer,
          { x: dir * 32 },
          { x: 0, duration: 0.36, ease: 'power3.out', clearProps: 'x' },
        );
      }
    });
  };

  return (
    <div ref={wrapRef} className={`ds-deep-wrap ${className}`} aria-label={ariaLabel}>
      <div ref={viewportRef} className="ds-deep-viewport" data-cursor="DIVE">
        <div className="ds-deep-layers-stage">
          {layers.map((layer, idx) => (
            <div
              key={layer.id}
              data-deep-layer={idx}
              aria-hidden={pinned ? idx !== activeIndex : undefined}
              className="ds-deep-layer"
            >
              {layer.content}
            </div>
          ))}

          {closingContent && (
            <div data-deep-closing className="ds-deep-closing">
              {closingContent}
            </div>
          )}
        </div>

        <div className="ds-deep-rail">
          <span className="ds-type-micro">
            DEPTH 0{activeIndex + 1} / 0{totalSteps} · {depthPct}%
          </span>

          <div className="ds-deep-dots" role="group" aria-label="Jump to depth layer">
            {layers.map((layer, idx) => (
              <button
                key={layer.id}
                type="button"
                data-ds
                className="ds-deep-dot"
                aria-current={activeIndex === idx ? 'true' : undefined}
                onClick={() => jumpToLayer(idx)}
              >
                {layer.label.startsWith('0') ? layer.label : `0${idx + 1} · ${layer.label}`}
              </button>
            ))}
            {closingContent && (
              <button
                type="button"
                data-ds
                className="ds-deep-dot"
                aria-current={activeIndex === layers.length ? 'true' : undefined}
                onClick={() => jumpToLayer(layers.length)}
              >
                Stack
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
