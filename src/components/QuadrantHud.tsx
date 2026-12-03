import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, Menu } from 'lucide-react';
import { SECTION_WAYPOINTS } from '../design/tokens';
import { withViewTransition } from '../design/motion';
import { siteData } from '../data/siteData';
import { scrollToPosition } from '../scrollMotion';
import { CommandPalette } from './CommandPalette';
import { SplitMenuOverlay } from './SplitMenuOverlay';

interface QuadrantHudProps {
  runPreset: (index: number) => void;
  revealWorkbench: (tab: 'ontology' | 'governance', after: () => void) => void;
  onSelectOffering: (offeringId: string, after?: () => void) => void;
}

const RING_RADIUS = 11;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const QuadrantHud: React.FC<QuadrantHudProps> = ({
  runPreset,
  revealWorkbench,
  onSelectOffering,
}) => {
  const progressRef = useRef<HTMLDivElement>(null);
  const ringFgRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const closeMenu = useCallback(() => {
    withViewTransition(() => setMenuOpen(false));
  }, []);

  const openMenu = useCallback(() => {
    withViewTransition(() => setMenuOpen(true));
  }, []);

  useEffect(() => {
    let lastPct = -1;

    const updateScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      if (ringFgRef.current) {
        ringFgRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));
      }

      const pct = Math.round(progress * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        if (pctRef.current) pctRef.current.textContent = String(pct);
      }

      // Compute active waypoint based on scroll position
      const probeY = scrollTop + window.innerHeight * 0.32;
      let current = 0;
      for (let i = 0; i < SECTION_WAYPOINTS.length; i++) {
        const el = document.getElementById(SECTION_WAYPOINTS[i].id);
        if (el && el.offsetTop <= probeY) {
          current = i;
        }
      }
      setActiveIndex(current);
    };

    const observer = new ResizeObserver(updateScroll);
    observer.observe(document.body);
    updateScroll();

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const activeWaypoint = SECTION_WAYPOINTS[activeIndex] ?? SECTION_WAYPOINTS[0];
  const nextWaypoint = SECTION_WAYPOINTS[(activeIndex + 1) % SECTION_WAYPOINTS.length];

  const handleWaypointJump = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      scrollToPosition(target);
    }
  };

  return (
    <>
      <div ref={progressRef} className="page-progress" aria-hidden="true" />

      <header className="ds-header">
        <div className="ds-container ds-header-inner">
          <a href="#ontology" className="ds-brand" data-magnetic data-cursor="VIEW">
            <span className="ds-brand-dot" aria-hidden="true" />
            <span data-nav-wordmark>{siteData.profile.name}</span>
            <span className="ds-brand-index">
              {activeWaypoint.index} / {activeWaypoint.total}
            </span>
          </a>

          <nav aria-label="Primary Sections" className="ds-nav-list">
            {SECTION_WAYPOINTS.map((wp, idx) => (
              <a
                key={wp.id}
                href={`#${wp.id}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                className="ds-nav-link"
                onClick={(e) => {
                  const target = document.getElementById(wp.id);
                  if (target) {
                    e.preventDefault();
                    scrollToPosition(target);
                  }
                }}
              >
                <span>{wp.short}</span>
              </a>
            ))}
          </nav>

          <div className="ds-header-actions">
            <CommandPalette
              closeMenu={closeMenu}
              selectOffering={onSelectOffering}
              runPreset={runPreset}
              revealWorkbench={revealWorkbench}
            />
            <button
              type="button"
              onClick={openMenu}
              aria-label="Open full-screen navigation overlay"
              className="ds-menu-pill"
              data-magnetic
              data-cursor="OPEN"
            >
              <Menu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      <SplitMenuOverlay
        isOpen={menuOpen}
        onClose={closeMenu}
        onSelectOffering={onSelectOffering}
      />

      {/* Sticky Mini Wayfinding & Scroll Progress Pill */}
      <aside className="ds-wayfinder" aria-label="Section progress and quick jump">
        <div className="ds-wayfinder-ring" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 28 28">
            <circle className="ds-wayfinder-ring-bg" cx="14" cy="14" r={RING_RADIUS} />
            <circle
              ref={ringFgRef}
              className="ds-wayfinder-ring-fg"
              cx="14"
              cy="14"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE}
            />
          </svg>
          <span ref={pctRef} className="ds-wayfinder-pct">
            0
          </span>
        </div>

        <div className="ds-wayfinder-meta">
          <span className="ds-wayfinder-step">
            {activeWaypoint.index} / {activeWaypoint.total}
          </span>
          <span className="ds-wayfinder-name">{activeWaypoint.short}</span>
        </div>

        <button
          type="button"
          className="ds-wayfinder-btn"
          aria-label={`Jump to ${nextWaypoint.short}`}
          title={`Next: ${nextWaypoint.short}`}
          data-magnetic
          data-cursor="VIEW"
          onClick={() => handleWaypointJump(nextWaypoint.id)}
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </aside>
    </>
  );
};
