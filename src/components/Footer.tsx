import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Gamepad2 } from 'lucide-react';
import { SECTION_WAYPOINTS } from '../design/tokens';
import { siteData } from '../data/siteData';
import { withViewTransition } from '../design/motion';
import { gsap, scrollToPosition } from '../scrollMotion';
import { RollText } from './RollText';

const PipelineTetris = lazy(() => import('./PipelineTetris'));
const wordmarkChars = siteData.profile.name.split('');

function formatLocalTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

export function Footer() {
  const { profile, contact } = siteData;
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [localTime, setLocalTime] = useState(() => formatLocalTime(new Date()));
  const [tetrisOpen, setTetrisOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setLocalTime(formatLocalTime(new Date())), 1000);
    const onOpenTetris = () => withViewTransition(() => setTetrisOpen(true));
    window.addEventListener('centillion:tetris', onOpenTetris);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('centillion:tetris', onOpenTetris);
    };
  }, []);

  useLayoutEffect(() => {
    const wordmark = wordmarkRef.current;
    if (!wordmark) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const charEls = Array.from(wordmark.querySelectorAll<HTMLElement>('.ds-footer-char'));
      if (!charEls.length) return undefined;

      interface CharBody {
        el: HTMLElement;
        x: number;
        y: number;
        vx: number;
        vy: number;
        rot: number;
        vRot: number;
      }

      const bodies: CharBody[] = charEls.map((el) => ({
        el,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        vRot: 0,
      }));

      let raf = 0;
      let running = false;
      let prevX = 0;
      let prevY = 0;

      const step = () => {
        let moving = false;
        for (const b of bodies) {
          // Spring back to origin (0, 0, 0)
          b.vx = (b.vx - b.x * 0.14) * 0.84;
          b.vy = (b.vy - b.y * 0.14) * 0.84;
          b.vRot = (b.vRot - b.rot * 0.16) * 0.82;
          b.x = Math.max(-44, Math.min(44, b.x + b.vx));
          b.y = Math.max(-48, Math.min(48, b.y + b.vy));
          b.rot = Math.max(-18, Math.min(18, b.rot + b.vRot));

          b.el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) rotate(${b.rot.toFixed(2)}deg)`;

          if (
            Math.abs(b.x) > 0.08 ||
            Math.abs(b.y) > 0.08 ||
            Math.abs(b.vx) > 0.05 ||
            Math.abs(b.vy) > 0.05
          ) {
            moving = true;
          } else {
            b.x = 0;
            b.y = 0;
            b.rot = 0;
            b.el.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg)';
          }
        }
        if (moving) {
          raf = requestAnimationFrame(step);
        } else {
          running = false;
        }
      };

      const wake = () => {
        if (!running) {
          running = true;
          raf = requestAnimationFrame(step);
        }
      };

      const applyImpulse = (clientX: number, clientY: number, strength = 1, dxMove = 0, dyMove = 0) => {
        for (const b of bodies) {
          const rect = b.el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2 - b.x;
          const cy = rect.top + rect.height / 2 - b.y;
          const dx = cx - clientX;
          const dy = cy - clientY;
          const dist = Math.hypot(dx, dy);
          const radius = 165;
          if (dist < radius) {
            const falloff = (1 - dist / radius) * strength;
            const nx = dx / Math.max(12, dist);
            const ny = dy / Math.max(12, dist);
            b.vx += nx * falloff * 5.2 + dxMove * falloff * 0.16;
            b.vy += ny * falloff * 5.8 + dyMove * falloff * 0.16 - 1.5 * falloff;
            b.vRot += nx * falloff * 2.2;
          }
        }
        wake();
      };

      const onMove = (e: PointerEvent) => {
        const dxMove = prevX ? e.clientX - prevX : 0;
        const dyMove = prevY ? e.clientY - prevY : 0;
        prevX = e.clientX;
        prevY = e.clientY;
        applyImpulse(e.clientX, e.clientY, 1, dxMove, dyMove);
      };

      const onPointerDown = (e: PointerEvent) => {
        applyImpulse(e.clientX, e.clientY, 2.4, 0, -4);
      };

      wordmark.addEventListener('pointermove', onMove);
      wordmark.addEventListener('pointerdown', onPointerDown);
      return () => {
        cancelAnimationFrame(raf);
        wordmark.removeEventListener('pointermove', onMove);
        wordmark.removeEventListener('pointerdown', onPointerDown);
      };
    });

    return () => media.revert();
  }, []);

  return (
    <footer className="ds-footer ds-footer--dark" aria-label="Centillion Footer">
      <div className="ds-container">
        <div className="ds-grid items-end pb-10 border-b border-white/15">
          <div className="ds-col-7">
            <span className="font-mono text-xs tracking-[0.14em] uppercase opacity-75 block mb-3">
              {profile.roleTag}
            </span>
            <h2 data-section-title className="ds-type-h2 text-white m-0">
              Ready for <em className="kw-paren">(production)</em>{' '}
              <span className="kw-marker">ownership?</span>
            </h2>
            <p className="text-sm sm:text-base text-white/75 max-w-xl mt-4 mb-0 leading-relaxed">
              We build systems that survive real traffic, strict audits, and internal handover —
              uniting Palantir Foundry/AIP, Databricks, and FinOps under one engineering standard.
            </p>
          </div>

          <div className="ds-col-5 flex flex-wrap items-center sm:justify-end gap-4">
            <a
              href={`mailto:${contact.email}`}
              data-ds
              data-magnetic
              data-cursor="OPEN"
              className="ds-btn-footer-primary"
            >
              <RollText text={contact.heading} />
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              data-ds
              data-magnetic
              data-cursor="VIEW"
              className="ds-btn-footer-secondary"
              aria-label="Back to top"
              onClick={() => scrollToPosition(0)}
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <RollText text="Back to top" />
            </button>
          </div>
        </div>

        {/* 4 Structured Columns: Navigation / Socials / Address / Contact */}
        <div className="ds-footer-cols">
          <div>
            <span className="ds-footer-col-title">Navigation</span>
            <ul className="ds-footer-col-list">
              {SECTION_WAYPOINTS.map((wp) => (
                <li key={wp.id}>
                  <a
                    href={`#${wp.id}`}
                    data-ds
                    className="ds-footer-link"
                    onClick={(e) => {
                      const target = document.getElementById(wp.id);
                      if (target) {
                        e.preventDefault();
                        scrollToPosition(target);
                      }
                    }}
                  >
                    <RollText text={`${wp.index} // ${wp.short}`} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="ds-footer-col-title">Channels &amp; Artifacts</span>
            <ul className="ds-footer-col-list">
              <li>
                <a
                  href={`https://${contact.github}`}
                  target="_blank"
                  rel="noreferrer"
                  data-ds
                  className="ds-footer-link"
                >
                  <RollText text="GitHub" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  data-ds
                  className="ds-footer-link"
                  onClick={() => document.getElementById('wrapped-launch')?.click()}
                >
                  <RollText text="Centillion Wrapped" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-ds
                  className="ds-footer-link inline-flex items-center gap-1.5"
                  onClick={() => withViewTransition(() => setTetrisOpen(true))}
                >
                  <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <RollText text="Pipeline Tetris" />
                </button>
              </li>
            </ul>
          </div>

          <div>
            <span className="ds-footer-col-title">Delivery Hubs</span>
            <p className="text-sm text-white/80 m-0 leading-relaxed">
              North America · Europe · India
              <br />
              Remote-first architecture pods
              <br />
              On-site enterprise workshops
            </p>
          </div>

          <div>
            <span className="ds-footer-col-title">Direct Contact</span>
            <p className="text-sm text-white/80 m-0 leading-relaxed mb-3">
              <a href={`mailto:${contact.email}`} data-ds className="ds-footer-link underline">
                {contact.email}
              </a>
            </p>
            <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/60">
              Booking Q1&apos;27 engagements
            </span>
          </div>
        </div>

        {/* Live Local-Time & Coordinates Line */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-t border-white/15 font-mono text-[11px] tracking-[0.12em] uppercase text-white/70">
          <span>
            LOCAL TIME: <strong className="text-white">{localTime}</strong> · COORD: 37.7749° N,
            122.4194° W
          </span>
          <span>CENTILLION // WHITE · BLACK · GRAYS</span>
        </div>

        <div ref={wordmarkRef} className="ds-footer-wordmark text-white" aria-hidden="true" data-cursor="VIEW">
          {wordmarkChars.map((ch, idx) => (
            <span key={`${ch}-${idx}`} className="ds-footer-char">
              {ch}
            </span>
          ))}
        </div>
      </div>

      {tetrisOpen && (
        <Suspense fallback={null}>
          <PipelineTetris onClose={() => withViewTransition(() => setTetrisOpen(false))} />
        </Suspense>
      )}
    </footer>
  );
}
