import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';
import type { PageFlip } from 'page-flip';
import { scopes, siteData } from '../data/siteData';
import { buildCapabilityInspection, jumpTo, useInspector } from './inspectorActions';
import './book.css';

/* ==========================================================================
   ANIMATION & DIMENSION TUNING CONSTANTS
   - FLIP_SPEED_MS: Duration (ms) of the page-curl transition in StPageFlip.
   - PAGE_SIZE: Logical single-page geometry. minWidth = 384 ensures StPageFlip
     automatically switches to 1-page portrait mode below 768px (384 * 2).
   - AUTO_OPEN_DELAY_MS: Pause (ms) before the closed cover opens on scroll-in.
   ========================================================================== */
const FLIP_SPEED_MS = 720;
const AUTO_OPEN_DELAY_MS = 450;
const PAGE_SIZE = {
  width: 560,
  height: 660,
  minWidth: 384,
  maxWidth: 590,
  minHeight: 460,
  maxHeight: 700,
};

const TOTAL_DOMAINS = siteData.skills.length;
const TOTAL_MODULES = siteData.skills.reduce((sum, group) => sum + group.items.length, 0);
const TOTAL_PAGES = 1 + TOTAL_DOMAINS * 2 + 1; // Cover (0) + 7x2 spreads (1..14) + Back (15)

export interface CapabilityBookControls {
  flipToDomain: (domainIndex: number) => void;
  flipToCover: () => void;
  flipToBack: () => void;
}

interface CapabilityBookProps {
  ref: Ref<CapabilityBookControls>;
  onDomainChange: (domainIndex: number | null) => void;
}

function domainIndexForPage(page: number): number | null {
  if (page >= 1 && page <= TOTAL_DOMAINS * 2) {
    return Math.floor((page - 1) / 2);
  }
  return null;
}

export function CapabilityBook({ ref, onDomainChange }: CapabilityBookProps) {
  const inspect = useInspector();
  const reduced = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLDivElement>(null);
  const stfHostRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const userInteractedRef = useRef(false);
  const autoOpenTimerRef = useRef<number | undefined>(undefined);

  const [inProximity, setInProximity] = useState(false);
  const [slots, setSlots] = useState<HTMLElement[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [archived, setArchived] = useState(false);
  const pageIndexRef = useRef(0);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'portrait' : 'landscape',
  );

  // Sync portrait/landscape awareness for reduced-motion fallback & indicator text
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => {
      if (reduced) setOrientation(mq.matches ? 'portrait' : 'landscape');
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [reduced]);

  // Lazy-initialize StPageFlip only once the Capability Matrix approaches the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInProximity(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Dynamically import page-flip and mount 16 portal page slots when motion is enabled
  useEffect(() => {
    if (!inProximity || reduced || !stfHostRef.current) return;
    let cancelled = false;
    let instance: PageFlip | null = null;
    let blockEl: HTMLDivElement | null = null;

    (async () => {
      const { PageFlip: StPageFlip } = await import('page-flip');
      if (cancelled || !stfHostRef.current) return;

      blockEl = document.createElement('div');
      blockEl.className = 'book-stf-block';
      stfHostRef.current.appendChild(blockEl);

      const createdSlots = Array.from({ length: TOTAL_PAGES }, (_, idx) => {
        const pageEl = document.createElement('div');
        pageEl.className = 'book-page-slot';
        if (idx === 0 || idx === TOTAL_PAGES - 1) {
          pageEl.dataset.density = 'hard';
        }
        return pageEl;
      });

      // Configure StPageFlip: corner curls, realistic flip shadows, and touch swipe support
      instance = new StPageFlip(blockEl, {
        width: PAGE_SIZE.width,
        height: PAGE_SIZE.height,
        size: 'stretch',
        minWidth: PAGE_SIZE.minWidth,
        maxWidth: PAGE_SIZE.maxWidth,
        minHeight: PAGE_SIZE.minHeight,
        maxHeight: PAGE_SIZE.maxHeight,
        startPage: pageIndexRef.current,
        showCover: true,
        usePortrait: true,
        drawShadow: true,
        maxShadowOpacity: 0.35,
        flippingTime: FLIP_SPEED_MS,
        showPageCorners: true,
        disableFlipByClick: true, // Prevent accidental flips when scrolling or selecting text inside pages
        clickEventForward: true,
        mobileScrollSupport: true,
        swipeDistance: 30,
        autoSize: true,
      });

      instance.loadFromHTML(createdSlots);
      flipRef.current = instance;
      setSlots(createdSlots);

      instance.on('flip', (e) => {
        const nextPage = typeof e.data === 'number' ? e.data : 0;
        pageIndexRef.current = nextPage;
        setPageIndex(nextPage);
        onDomainChange(domainIndexForPage(nextPage));
      });

      instance.on('changeOrientation', (e) => {
        if (e.data === 'portrait' || e.data === 'landscape') {
          setOrientation(e.data);
        }
      });

      instance.on('init', (e) => {
        const payload = e.data as { page?: number; mode?: 'portrait' | 'landscape' } | undefined;
        if (payload?.mode === 'portrait' || payload?.mode === 'landscape') {
          setOrientation(payload.mode);
        }
      });
    })();

    return () => {
      cancelled = true;
      flipRef.current = null;
      setSlots([]);
      instance?.destroy();
      blockEl?.remove();
    };
  }, [inProximity, reduced, onDomainChange]);

  // Open the closed book automatically once scrolled comfortably into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (userInteractedRef.current) return;
        autoOpenTimerRef.current = window.setTimeout(() => {
          if (userInteractedRef.current) return;
          if (reduced) {
            setPageIndex(1);
            onDomainChange(0);
          } else if (flipRef.current && flipRef.current.getCurrentPageIndex() === 0) {
            flipRef.current.flip(1);
          }
        }, AUTO_OPEN_DELAY_MS);
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(autoOpenTimerRef.current);
    };
  }, [reduced, onDomainChange]);

  const goToPage = useCallback(
    (targetPage: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_PAGES - 1, targetPage));
      userInteractedRef.current = true;
      window.clearTimeout(autoOpenTimerRef.current);
      pageIndexRef.current = clamped;
      setArchived(false);
      setInProximity(true);

      if (reduced || !flipRef.current) {
        setPageIndex(clamped);
        onDomainChange(domainIndexForPage(clamped));
        return;
      }

      if (flipRef.current.getCurrentPageIndex() !== clamped) {
        flipRef.current.flip(clamped);
      }
    },
    [reduced, onDomainChange],
  );

  const closeAndSlideAway = useCallback(() => {
    userInteractedRef.current = true;
    window.clearTimeout(autoOpenTimerRef.current);
    setArchived(true);
    onDomainChange(null);
  }, [onDomainChange]);

  const flipPrev = useCallback(() => {
    userInteractedRef.current = true;
    window.clearTimeout(autoOpenTimerRef.current);
    if (reduced || !flipRef.current) {
      const step = orientation === 'landscape' && pageIndex > 1 && pageIndex < TOTAL_PAGES - 1 ? 2 : 1;
      const next = Math.max(0, pageIndex - step);
      setPageIndex(next);
      onDomainChange(domainIndexForPage(next));
      return;
    }
    flipRef.current.flipPrev();
  }, [reduced, orientation, pageIndex, onDomainChange]);

  const flipNext = useCallback(() => {
    userInteractedRef.current = true;
    window.clearTimeout(autoOpenTimerRef.current);
    if (reduced || !flipRef.current) {
      const step = orientation === 'landscape' && pageIndex >= 1 && pageIndex < TOTAL_PAGES - 2 ? 2 : 1;
      const next = Math.min(TOTAL_PAGES - 1, pageIndex + step);
      setPageIndex(next);
      onDomainChange(domainIndexForPage(next));
      return;
    }
    flipRef.current.flipNext();
  }, [reduced, orientation, pageIndex, onDomainChange]);

  useImperativeHandle(
    ref,
    () => ({
      flipToDomain(domainIdx: number) {
        goToPage(1 + domainIdx * 2);
      },
      flipToCover() {
        goToPage(0);
      },
      flipToBack() {
        goToPage(TOTAL_PAGES - 1);
      },
    }),
    [goToPage],
  );

  // Stop StPageFlip's root mousedown handler when interacting with inner buttons/links
  const stopFlipOnControl = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest('button, a')) {
      event.stopPropagation();
    }
  };

  // Keyboard navigation when focused within the book workspace
  const handleKeyDown = (event: React.KeyboardEvent) => {
    const tag = (event.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      flipPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      flipNext();
    } else if (event.key === 'Home') {
      event.preventDefault();
      goToPage(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goToPage(TOTAL_PAGES - 1);
    }
  };

  const currentDomainIdx = domainIndexForPage(pageIndex);
  const pose = archived
    ? 'archived'
    : pageIndex === 0
      ? 'cover'
      : pageIndex === TOTAL_PAGES - 1
        ? 'back'
        : 'open';
  const progress = pageIndex / (TOTAL_PAGES - 1);

  const indicatorLabel =
    pageIndex === 0
      ? `{01—0${TOTAL_DOMAINS}} // COVER`
      : pageIndex === TOTAL_PAGES - 1
        ? `{01—0${TOTAL_DOMAINS}} // SUMMARY`
        : orientation === 'portrait'
          ? `{0${currentDomainIdx! + 1}—0${TOTAL_DOMAINS}} · ${pageIndex % 2 === 1 ? 'OVERVIEW' : 'SPECS'}`
          : `{0${currentDomainIdx! + 1}—0${TOTAL_DOMAINS}} // DOMAIN 0${currentDomainIdx! + 1}`;

  // Build the 16 page contents cleanly once so both StPageFlip portals and reduced-motion fade share identical markup
  const renderPageContent = (idx: number) => {
    if (idx === 0) {
      return (
        <div className="book-page-inner book-page-cover bg-arch-grid">
          <div
            className="book-cover-frame"
            onClick={() => goToPage(1)}
            role="presentation"
          >
            <div>
              <span className="book-cover-badge">CENTILLION // REFERENCE EDITION</span>
              <h3 className="book-cover-title">CENTILLION // CAPABILITY MATRIX</h3>
              <p className="text-sm leading-relaxed">
                {siteData.profile.roleTag}. Drag page corners, click page edges, or select a domain tab above to inspect all {TOTAL_MODULES} production capabilities.
              </p>
            </div>

            <dl className="blueprint-summary-stats">
              <div>
                <dt>Capability Domains</dt>
                <dd>{String(TOTAL_DOMAINS).padStart(2, '0')}</dd>
              </div>
              <div>
                <dt>Technical Modules</dt>
                <dd>{TOTAL_MODULES}</dd>
              </div>
              <div>
                <dt>Practice Offerings</dt>
                <dd>{String(siteData.projects.length).padStart(2, '0')}</dd>
              </div>
              <div>
                <dt>Industry Blueprints</dt>
                <dd>{String(siteData.verticals.length).padStart(2, '0')}</dd>
              </div>
            </dl>

            <div className="flex items-center justify-between gap-2 border-t border-[var(--mono-border)] pt-3">
              <span className="eyebrow">CLOSED COVER · CLICK OR SCROLL</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goToPage(1);
                }}
              >
                [ Open matrix → ]
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (idx === TOTAL_PAGES - 1) {
      return (
        <div className="book-page-inner book-page-cover bg-arch-grid">
          <div className="book-cover-frame">
            <div>
              <span className="book-cover-badge">STACK // MATRIX</span>
              <h3 className="book-cover-title">CROSS-PLATFORM EXECUTION</h3>
              <p className="text-sm leading-relaxed">{siteData.profile.summary}</p>
            </div>

            <dl className="blueprint-summary-stats">
              <div>
                <dt>Capability Domains</dt>
                <dd>{String(TOTAL_DOMAINS).padStart(2, '0')}</dd>
              </div>
              <div>
                <dt>Technical Modules</dt>
                <dd>{TOTAL_MODULES}</dd>
              </div>
              <div>
                <dt>Practice Offerings</dt>
                <dd>{String(siteData.projects.length).padStart(2, '0')}</dd>
              </div>
              <div>
                <dt>Industry Blueprints</dt>
                <dd>{String(siteData.verticals.length).padStart(2, '0')}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mono-border)] pt-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  jumpTo('contact');
                }}
              >
                [ Scope builder ↗ ]
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closeAndSlideAway();
                }}
              >
                [ Close & archive book → ]
              </button>
            </div>
          </div>
        </div>
      );
    }

    const domainIdx = Math.floor((idx - 1) / 2);
    const group = siteData.skills[domainIdx];
    const [code, label] = group.domain.split(' // ');
    const isLeftPage = idx % 2 === 1;

    if (isLeftPage) {
      return (
        <div className="book-page-inner bg-arch-grid">
          <header className="book-page-head">
            <div>
              <span className="eyebrow">DOMAIN // {code}</span>
              <h3>{label ?? group.domain}</h3>
            </div>
            <span className="blueprint-count">{String(group.items.length).padStart(2, '0')} SPECS</span>
          </header>

          <div className="book-domain-body" data-book-scroll data-lenis-prevent>
            <div>
              <div className="book-domain-numeral" aria-hidden="true">
                {code}
              </div>
              <p className="book-domain-intro mt-4">
                Production specifications across {group.items.map((entry) => entry.name).join(', ')}.
              </p>
            </div>

            <div className="book-domain-highlights">
              <span className="eyebrow">Indexed specifications</span>
              {group.items.map((entry, n) => (
                <span key={entry.name}>
                  {String(n + 1).padStart(2, '0')} / {entry.name}
                </span>
              ))}
            </div>
          </div>

          <footer className="book-page-foot">
            <span className="eyebrow">CENTILLION // BLUEPRINT</span>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() =>
                inspect({
                  title: group.domain,
                  fields: {
                    domain_code: code,
                    capability_count: group.items.length,
                    modules: group.items.map((entry) => entry.name),
                    specifications: Object.fromEntries(group.items.map((entry) => [entry.name, entry.impact])),
                  },
                  action: {
                    label: '[ Scope this domain ↗ ]',
                    run: () => jumpTo('contact'),
                  },
                })
              }
            >
              [ Inspect stack ↗ ]
            </button>
          </footer>
        </div>
      );
    }

    return (
      <div className="book-page-inner">
        <header className="book-page-head">
          <div>
            <span className="eyebrow">SPECIFICATIONS // {code}</span>
            <h3>{label ?? group.domain}</h3>
          </div>
          <span className="blueprint-count">{String(group.items.length).padStart(2, '0')} SPECS</span>
        </header>

        <div className="book-page-scroll" data-book-scroll data-lenis-prevent>
          {group.items.map((item) => {
            const scopeIndex = 'scope' in item && typeof item.scope === 'number' ? item.scope : undefined;
            const scopeInfo = scopeIndex !== undefined ? scopes[scopeIndex] : undefined;
            return (
              <button
                key={item.name}
                type="button"
                id={'capability-' + item.name.replaceAll(' ', '-')}
                className="book-spec-card"
                aria-haspopup="dialog"
                onClick={() => inspect(buildCapabilityInspection(group, item))}
              >
                <div className="blueprint-spec-top">
                  <strong>{item.name}</strong>
                  <span aria-hidden="true">↗</span>
                </div>
                <p>{item.impact}</p>
                {scopeInfo && <small className="blueprint-scope-tag">SCOPE // {scopeInfo.name}</small>}
              </button>
            );
          })}
        </div>

        <footer className="book-page-foot">
          <span className="eyebrow">SCROLL OR SELECT SPEC</span>
          <span className="eyebrow">SPREAD 0{domainIdx + 1} / 0{TOTAL_DOMAINS}</span>
        </footer>
      </div>
    );
  };

  // Determine active pages for the reduced-motion fade fallback
  const reducedPages =
    orientation === 'portrait' || pageIndex === 0 || pageIndex === TOTAL_PAGES - 1
      ? [pageIndex]
      : [1 + Math.floor((pageIndex - 1) / 2) * 2, 2 + Math.floor((pageIndex - 1) / 2) * 2];

  return (
    <div
      ref={sectionRef}
      className="capability-book-section"
      role="region"
      aria-label="Centillion Capability Matrix interactive book"
      onKeyDown={handleKeyDown}
    >
      <div className="book-stage-wrap" data-cursor="DRAG">
        <div className="book-viewport">
          {archived && (
            <div className="book-archived-banner" role="status" aria-live="polite">
              <span className="ds-type-micro block mb-2">
                {`{01—0${TOTAL_DOMAINS}}`} // VOLUME CLOSED
              </span>
              <p className="text-sm text-[var(--ds-ink-muted)] m-0 mb-4">
                All {TOTAL_MODULES} enterprise capabilities indexed and archived.
              </p>
              <button
                type="button"
                data-ds
                data-magnetic
                data-cursor="OPEN"
                className="ds-btn-primary py-2 px-4"
                onClick={() => goToPage(1)}
              >
                Reopen matrix ↺
              </button>
            </div>
          )}

          {reduced ? (
            <div
              key={reducedPages.join('-')}
              className="book-reduced-spread book-shell-shadow"
              data-single={reducedPages.length === 1}
              data-archived={archived}
            >
              {reducedPages.map((pIdx) => (
                <div key={pIdx} className="book-page-slot">
                  {renderPageContent(pIdx)}
                </div>
              ))}
            </div>
          ) : (
            <div className="book-positioner" data-pose={pose}>
              <div className="book-shell book-shell-shadow">
                <div className="book-stack-edge" data-side="left" aria-hidden="true" />
                <div className="book-stack-edge" data-side="right" aria-hidden="true" />
                <div
                  className="book-spine"
                  data-visible={orientation === 'landscape' && pose === 'open'}
                  aria-hidden="true"
                />

                <div
                  className="ds-book-ribbon"
                  data-visible={currentDomainIdx !== null}
                  aria-hidden="true"
                >
                  {currentDomainIdx !== null ? `{0${currentDomainIdx + 1}}` : '{01}'}
                </div>

                {pageIndex > 0 && (
                  <button
                    type="button"
                    data-cursor="DRAG"
                    className="book-edge-hit"
                    data-dir="prev"
                    aria-label="Flip to previous page"
                    onClick={flipPrev}
                  />
                )}
                {pageIndex < TOTAL_PAGES - 1 && (
                  <button
                    type="button"
                    data-cursor="DRAG"
                    className="book-edge-hit"
                    data-dir="next"
                    aria-label="Flip to next page"
                    onClick={flipNext}
                  />
                )}

                <div
                  ref={stfHostRef}
                  className="book-stf-host"
                  onMouseDownCapture={stopFlipOnControl}
                />

                {slots.map((slot, idx) => createPortal(renderPageContent(idx), slot, idx))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="book-controls-bar">
        <span className="book-indicator" aria-live="polite">
          {indicatorLabel}
        </span>

        <div className="book-nav-group" role="group" aria-label="Book page controls">
          <button type="button" data-ds className="ds-chip" disabled={pageIndex === 0} onClick={() => goToPage(0)}>
            Cover
          </button>
          <button
            type="button"
            data-ds
            className="ds-chip"
            aria-label="Previous page"
            disabled={pageIndex === 0}
            onClick={flipPrev}
          >
            ← Prev
          </button>
          <button
            type="button"
            data-ds
            className="ds-chip"
            aria-label="Next page"
            disabled={pageIndex === TOTAL_PAGES - 1}
            onClick={flipNext}
          >
            Next →
          </button>
          <button
            type="button"
            data-ds
            className="ds-chip"
            disabled={pageIndex === TOTAL_PAGES - 1 && archived}
            onClick={() => {
              if (pageIndex === TOTAL_PAGES - 1 && !archived) {
                closeAndSlideAway();
              } else {
                goToPage(TOTAL_PAGES - 1);
              }
            }}
          >
            {pageIndex === TOTAL_PAGES - 1 && !archived ? 'Close book →' : 'Summary'}
          </button>
        </div>
      </div>

      <div
        className="book-progress-track"
        role="progressbar"
        aria-label="Capability matrix reading progress"
        aria-valuemin={0}
        aria-valuemax={TOTAL_PAGES - 1}
        aria-valuenow={pageIndex}
      >
        <div className="book-progress-fill" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}
