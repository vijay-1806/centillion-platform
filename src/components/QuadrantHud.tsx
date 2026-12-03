import React, { useCallback, useEffect, useRef, useState } from 'react';
import { siteData } from '../data/siteData';
import { CommandPalette } from './CommandPalette';
import { Crosshair } from './Crosshair';
import { ScrambleText } from './ScrambleText';
import { SplitMenuOverlay } from './SplitMenuOverlay';

interface QuadrantHudProps {
  runPreset: (index: number) => void;
  revealWorkbench: (tab: 'ontology' | 'governance', after: () => void) => void;
  onSelectOffering: (offeringId: string, after?: () => void) => void;
}

/**
 * Persistent 4-Quadrant Tactical HUD Frame:
 * - Top-Left: Organization Name & Operational Status from siteData.profile
 * - Top-Right: siteData.nav + [ MENU ] Overlay Trigger
 * - Bottom-Left: Live UTC Clock & Cursor Coordinates
 * - Bottom-Right: Vertical Scroll Ruler (000 — 100)
 */
export const QuadrantHud: React.FC<QuadrantHudProps> = ({
  runPreset,
  revealWorkbench,
  onSelectOffering,
}) => {
  const [utcTime, setUtcTime] = useState<string>(() => formatUtc(new Date()));
  const coordsRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUtcTime(formatUtc(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    let lastPercent = -1;
    const handleMouseMove = (e: MouseEvent) => {
      if (coordsRef.current && window.innerWidth >= 1280) {
        const x = String(e.clientX).padStart(4, '0');
        const y = String(e.clientY).padStart(4, '0');
        coordsRef.current.textContent = `X:${x} Y:${y}`;
      }
    };

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      // Keep fractional progress for the top bar, even between integer ruler updates.
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
      const pct = Math.round(progress * 100);
      if (pct === lastPercent) return;
      lastPercent = pct;
      rulerRef.current?.style.setProperty('--scroll-progress', String(pct));
      if (percentRef.current) percentRef.current.textContent = String(pct).padStart(3, '0');
    };

    const layout = new ResizeObserver(handleScroll);
    layout.observe(document.body);
    handleScroll();
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      layout.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const { profile, nav } = siteData;

  return (
    <>
      <div ref={progressRef} className="page-progress" aria-hidden="true" />
      {/* TOP HUD BAR */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[var(--mono-border)] bg-[var(--mono-bg)]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
          {/* TOP-LEFT: Organization & Status */}
          <a
            href="#ontology"
            className="group flex items-center gap-3 font-mono text-xs tracking-[0.14em] text-[var(--mono-text)]"
          >
            <span className="inline-flex h-2 w-2 bg-[var(--mono-text)]" />
            <span className="font-semibold"><ScrambleText text={profile.name} /></span>
            <span className="hidden text-[var(--mono-text-muted)] sm:inline">
              // ARCHITECTURE
            </span>
          </a>

          {/* TOP-RIGHT: Nav, search, and menu */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <nav aria-label="Primary Sections" className="hidden items-center gap-4 lg:flex">
              {nav.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="font-mono text-[11px] tracking-[0.14em] text-[var(--mono-text-muted)] transition-colors hover:text-[var(--mono-text)]"
                  >
                    <ScrambleText text={item.short} />
                  </a>
                  {idx < nav.length - 1 && (
                    <span className="text-[10px] text-[var(--mono-border-strong)]" aria-hidden="true">
                      •
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>

            <CommandPalette closeMenu={closeMenu} selectOffering={onSelectOffering} runPreset={runPreset} revealWorkbench={revealWorkbench} />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open full-screen offerings menu"
              className="cursor-pointer border border-[var(--mono-text)] bg-[var(--mono-invert-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--mono-invert-text)] transition-colors"
            >
              [ <ScrambleText text="MENU" /> ]
            </button>
          </div>
        </div>

        {/* Mobile/Tablet compact nav strip */}
        <div className="compact-nav flex items-center justify-center gap-2 border-t border-[var(--mono-border)] px-2 py-1.5 sm:gap-4 sm:px-4 lg:hidden">
          {nav.map((item, idx) => (
            <React.Fragment key={item.id}>
              <a
                href={`#${item.id}`}
                className="font-mono text-[10px] tracking-[0.12em] text-[var(--mono-text-secondary)]"
              >
                <ScrambleText text={item.short} />
              </a>
              {idx < nav.length - 1 && (
                <span className="text-[10px] text-[var(--mono-border-strong)]" aria-hidden="true">
                  •
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        <Crosshair className="absolute -bottom-[6px] left-3 hidden sm:inline" />
        <Crosshair className="absolute -bottom-[6px] right-3 hidden sm:inline" />
      </header>

      {/* FULL-SCREEN SPLIT OVERLAY MENU */}
      <SplitMenuOverlay
        isOpen={menuOpen}
        onClose={closeMenu}
        onSelectOffering={onSelectOffering}
      />

      {/* BOTTOM-LEFT HUD: Live UTC Clock & Cursor Coordinates */}
      <aside
        aria-label="Live Telemetry Coordinates"
        className="pointer-events-none fixed bottom-2.5 left-4 z-30 hidden border border-[var(--mono-border)] bg-[var(--mono-bg)] px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[var(--mono-text-muted)] xl:block"
      >
        <Crosshair className="absolute -top-[6px] -left-[4px] bg-[var(--mono-bg)]" />
        <Crosshair className="absolute -bottom-[6px] -right-[4px] bg-[var(--mono-bg)]" />
        <div className="flex items-center gap-2.5">
          <span>
            UTC: <strong className="font-medium text-[var(--mono-text)]">{utcTime}</strong>
          </span>
          <span className="text-[var(--mono-border-strong)]">|</span>
          <span>
            POS:{' '}
            <strong ref={coordsRef} className="font-medium text-[var(--mono-text)]">
              X:0000 Y:0000
            </strong>
          </span>
        </div>
      </aside>

      {/* BOTTOM-RIGHT HUD: Vertical Scroll Ruler (000 — 100) */}
      <aside
        aria-label="Vertical Scroll Ruler"
        className="pointer-events-none fixed bottom-2.5 right-3 z-30 hidden flex-col items-center gap-1 border border-[var(--mono-border)] bg-[var(--mono-bg)] px-2 py-2 font-mono text-[9px] tracking-[0.12em] text-[var(--mono-text-muted)] sm:flex"
      >
        <Crosshair className="absolute -top-[6px] -right-[4px] bg-[var(--mono-bg)]" />
        <span>000</span>
        <div className="relative flex h-24 w-4 flex-col items-center justify-between py-0.5">
          <div className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-[var(--mono-border)]" />
          {[0, 25, 50, 75, 100].map((tick) => (
            <span
              key={tick}
              className="z-10 h-px w-2 bg-[var(--mono-border-strong)]"
            />
          ))}
          <div
            ref={rulerRef}
            className="scroll-ruler-marker absolute top-0 left-0 right-0 z-20 h-[2px] bg-[var(--mono-text)]"
          />
        </div>
        <span ref={percentRef} className="font-medium text-[var(--mono-text)]">
          000
        </span>
        <span className="text-[8px] text-[var(--mono-text-muted)]">100</span>
      </aside>
    </>
  );
};

function formatUtc(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}
