import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Check, Stamp } from 'lucide-react';
import { siteData } from '../data/siteData';
import { withViewTransition } from '../design/motion';
import { gsap, ScrollTrigger, scrollToPosition } from '../scrollMotion';
import { RollText } from './RollText';
import { jumpTo } from './inspectorActions';

const { blueprintDeliverables } = siteData;

const ENGAGEMENT_PHASES = [
  {
    day: 'Phase 01',
    title: 'Discover',
    focus: 'Ambition audit, source inventory & acceptance criteria',
    summary:
      'Audit source estates across SAP, clinical, and core banking systems; prioritize measurable decisions with accountable owners and compliance boundaries.',
    deliverables: [
      blueprintDeliverables['01'][0],
      blueprintDeliverables['03'][0],
      blueprintDeliverables['04'][0],
    ],
    gate: 'Signed domain intake scope & feasibility baseline',
  },
  {
    day: 'Phase 02',
    title: 'Architect',
    focus: 'Ontology modeling, Lakehouse topology & model risk review',
    summary:
      'Design semantic object types, Unity Catalog / Foundry permissions, CDC pipelines, and responsible AI evaluation sets before writing production code.',
    deliverables: [
      blueprintDeliverables['02'][0],
      blueprintDeliverables['02'][1],
      blueprintDeliverables['03'][1],
    ],
    gate: 'Architecture review board & zero-trust RBAC approval',
  },
  {
    day: 'Phase 03',
    title: 'Build',
    focus: 'Replayable pipelines, entity graphs & governed AI actions',
    summary:
      'Ship high-throughput Go, Scala, PySpark, and Foundry/AIP pipelines with deterministic quality checks, retrieval citations, and human approval gates.',
    deliverables: [
      blueprintDeliverables['01'][1],
      blueprintDeliverables['01'][2],
      blueprintDeliverables['02'][2],
      blueprintDeliverables['03'][2],
    ],
    gate: 'Canary partition pass & evaluated operator acceptance suite',
  },
  {
    day: 'Phase 04',
    title: 'Govern',
    focus: 'FinOps guardrails, access reviews & production observability',
    summary:
      'Enforce budget thresholds, spend attribution, automated CI/CD rollback rehearsals, and continuous model/data drift monitoring across environments.',
    deliverables: [
      blueprintDeliverables['02'][3],
      blueprintDeliverables['04'][1],
      blueprintDeliverables['04'][2],
    ],
    gate: 'Production readiness & FinOps budget threshold sign-off',
  },
  {
    day: 'Phase 05',
    title: 'Handover',
    focus: 'Runbooks, value scorecard & internal team enablement',
    summary:
      'Pair hands-on Centillion architects with your engineering teams to transfer runbooks, operating ownership, and measurable ROI scorecards.',
    deliverables: [
      blueprintDeliverables['01'][3],
      blueprintDeliverables['03'][3],
      blueprintDeliverables['04'][3],
    ],
    gate: 'Full internal team ownership & production SLA transition',
  },
] as const;

export function ProcessTimeline() {
  const [active, setActive] = useState(0);
  const [progressPct, setProgressPct] = useState(20);
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const markerGroupRef = useRef<SVGGElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const activeIdxRef = useRef(0);
  const stRef = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    const lineEl = lineRef.current;
    const markerEl = markerGroupRef.current;
    if (!section || !pinEl) return;

    const media = gsap.matchMedia();
    media.add(
      '(min-width: 900px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)',
      () => {
        const trigger = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${ENGAGEMENT_PHASES.length * window.innerHeight}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const nextIdx = Math.min(
              ENGAGEMENT_PHASES.length - 1,
              Math.floor(p * ENGAGEMENT_PHASES.length),
            );
            if (nextIdx !== activeIdxRef.current) {
              activeIdxRef.current = nextIdx;
              setActive(nextIdx);
            }
            const pct = Math.min(100, Math.max(0, Math.round(p * 100)));
            if (pctRef.current) {
              pctRef.current.textContent = `JOURNEY PROGRESS · ${pct}%`;
            }
            if (lineEl) {
              lineEl.style.strokeDashoffset = String(1000 * (1 - p));
            }
            if (markerEl) {
              markerEl.setAttribute('transform', `translate(${(p * 1000).toFixed(1)}, 0)`);
            }
          },
        });
        stRef.current = trigger;

        const refreshLayout = () => ScrollTrigger.refresh();
        if (document.fonts?.ready) {
          void document.fonts.ready.then(refreshLayout);
        }
        window.addEventListener('resize', refreshLayout, { passive: true });

        return () => {
          window.removeEventListener('resize', refreshLayout);
          stRef.current = null;
          trigger.kill();
        };
      },
    );

    return () => media.revert();
  }, []);

  const phase = ENGAGEMENT_PHASES[active];
  const isFinal = active === ENGAGEMENT_PHASES.length - 1;

  const jumpToPhase = (idx: number) => {
    const trigger = stRef.current;
    if (trigger) {
      const targetProgress = (idx + 0.12) / ENGAGEMENT_PHASES.length;
      const y = trigger.start + (trigger.end - trigger.start) * targetProgress;
      scrollToPosition(y);
    } else {
      activeIdxRef.current = idx;
      withViewTransition(() => {
        setActive(idx);
        setProgressPct(Math.round(((idx + 1) / ENGAGEMENT_PHASES.length) * 100));
      });
    }
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      className="ds-section ds-agenda-section"
      aria-labelledby="process-title"
    >
      {/* ONE full-viewport pinned wrapper holding heading, route line, tabs, and phase card */}
      <div ref={pinRef} className="ds-agenda-pin-wrap">
        <div className="ds-container ds-agenda-inner">
          <header data-section-motion className="ds-agenda-header">
            <div data-section-track className="ds-type-micro">
              <span>PROCESS // ENGAGEMENT JOURNEY</span>
            </div>

            <div className="ds-section-header-row">
              <h2 id="process-title" data-section-title className="ds-type-h2 ds-agenda-title">
                Five phases from intake to <em className="kw-paren">(ownership)</em>.
              </h2>

              <p className="ds-type-lead ds-section-sub">
                A scroll-pinned agenda moving enterprises from discovery through architecture,
                build, governance, and full internal handover.
              </p>
            </div>
          </header>

          <div>
            <div className="flex items-center justify-between gap-4 mb-3">
              <span className="ds-type-micro">
                PHASE 0{active + 1} / 0{ENGAGEMENT_PHASES.length} — {phase.title}
              </span>
              <span ref={pctRef} className="ds-type-micro">
                JOURNEY PROGRESS · {progressPct}%
              </span>
            </div>

            <div className="ds-agenda-line-track">
              <svg
                className="ds-agenda-svg"
                viewBox="0 0 1000 16"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line x1="0" y1="8" x2="1000" y2="8" stroke="#E5E5E5" strokeWidth="2" />
                <line
                  ref={lineRef}
                  x1="0"
                  y1="8"
                  x2="1000"
                  y2="8"
                  stroke="#000000"
                  strokeWidth="2.5"
                  strokeDasharray="1000"
                  strokeDashoffset={String(1000 * (1 - progressPct / 100))}
                />
                <g
                  ref={markerGroupRef}
                  transform={`translate(${Math.min(992, Math.max(8, progressPct * 10))}, 0)`}
                >
                  <circle cx="0" cy="8" r="6" fill="#000000" />
                  <circle cx="0" cy="8" r="2.2" fill="#FFFFFF" />
                </g>
              </svg>

              <div className="ds-agenda-tabs" role="tablist" aria-label="Engagement journey phases">
                {ENGAGEMENT_PHASES.map((item, idx) => (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    data-ds
                    data-cursor="VIEW"
                    aria-selected={active === idx}
                    aria-controls={`phase-panel-${idx}`}
                    className="ds-agenda-tab"
                    onClick={() => jumpToPhase(idx)}
                  >
                    <span className="ds-type-micro">{item.day}</span>
                    <strong className="font-display text-base sm:text-lg font-medium">
                      {item.title}
                    </strong>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div id={`phase-panel-${active}`} role="tabpanel" className="ds-agenda-card">
            <div className="ds-grid items-center h-full">
              <div className="ds-col-6 flex flex-col items-start justify-between">
                <div className="overflow-hidden mb-2">
                  <motion.div
                    key={active}
                    className="ds-agenda-numeral"
                    aria-hidden="true"
                    initial={reduced ? false : { clipPath: 'inset(100% 0 0% 0)', y: 12 }}
                    animate={{ clipPath: 'inset(0% 0 0% 0)', y: 0 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  >
                    0{active + 1}
                  </motion.div>
                </div>

                <span className="ds-sticker mb-3">
                  {phase.day} // {phase.title}
                </span>
                <h3 className="ds-type-h3 mb-2">{phase.focus}</h3>
                <p className="ds-type-body mb-3">{phase.summary}</p>

                <motion.div
                  key={`${phase.title}-stamp`}
                  className={`ds-gate-stamp ${isFinal ? 'ds-gate-stamp--final' : ''}`}
                  initial={
                    reduced
                      ? false
                      : { scale: isFinal ? 1.52 : 1.32, opacity: 0, rotate: isFinal ? -12 : -8 }
                  }
                  animate={{ scale: 1, opacity: 1, rotate: -1.5 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                >
                  <span className="ds-type-micro inline-flex items-center gap-1.5">
                    <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                    {isFinal ? 'HANDOVER VERIFIED // FINAL GATE' : 'Readiness Gate Stamp'}
                  </span>
                  <strong className="text-xs font-mono">{phase.gate}</strong>
                </motion.div>

                <div className="ds-agenda-cta-slot">
                  {isFinal ? (
                    <button
                      type="button"
                      data-ds
                      data-magnetic
                      data-cursor="OPEN"
                      className="ds-btn-primary"
                      onClick={() => jumpTo('contact')}
                    >
                      <RollText text="Configure engagement scope" />
                      <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="ds-type-micro opacity-60">
                      NEXT CHECKPOINT · {ENGAGEMENT_PHASES[active + 1].title.toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <div className="ds-col-6">
                <span className="ds-type-micro block mb-3">Phase Deliverables</span>
                <ul className="ds-agenda-deliverables">
                  {phase.deliverables.map((item, dIdx) => (
                    <motion.li
                      key={item}
                      initial={reduced ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: reduced ? 0 : dIdx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <Check className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-sm leading-relaxed">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
