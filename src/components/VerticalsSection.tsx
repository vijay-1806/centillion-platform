import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Flip } from 'gsap/Flip';
import { ArrowUpRight, Maximize2, X } from 'lucide-react';
import { DeepScroll } from './DeepScroll';
import { IndustryDeck } from './IndustryDeck';
import { RollText } from './RollText';
import { layers, siteData } from '../data/siteData';
import { MOTION_RULES, withViewTransition } from '../design/motion';
import { gsap, ScrollTrigger } from '../scrollMotion';
import { jumpTo, useInspector } from './inspectorActions';
import './sections-editorial.css';

gsap.registerPlugin(Flip);

const { verticals } = siteData;
const ids = verticals.map((v) => v.id);

const PRACTICE_QUOTES = [
  {
    code: 'PH',
    role: 'Pharma & Clinical Architecture',
    quote:
      'Unifying EDC logs and SAP batch records under GxP lineage turns cohort discovery from multi-week reconciliation into auditable operations.',
    outcome: '38% faster patient cohort stratification (illustrative target)',
  },
  {
    code: 'BF',
    role: 'BFSI Fraud & Risk Engineering',
    quote:
      'High-concurrency Go/Kafka payment pipelines bound directly to a semantic entity graph give investigators sub-50ms risk scoring with deterministic trails.',
    outcome: '44% reduction in false positives (illustrative target)',
  },
  {
    code: 'ER',
    role: 'SAP S/4HANA & ERP Modernization',
    quote:
      'Real-time SLT/ODP change feeds into Delta Lakehouse and semantic ontologies unlock ERP state without ever disrupting core transactional ledgers.',
    outcome: 'Zero-downtime ERP integration across global finance',
  },
] as const;

export function VerticalsSection() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [chosen, setChosen] = useState(0);
  const [hoveredCase, setHoveredCase] = useState<number>(0);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const modalScrollRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const inspect = useInspector();

  const change = (i: number) => {
    if (i === active) return;
    setDirection(i - active);
    setActive(i);
    setChosen(0);
    setHoveredCase(0);
  };

  const openCaseStudy = (idx: number) => {
    const v = verticals[idx];
    if (!v) return;
    if (!reduced) {
      flipStateRef.current = Flip.getState(`[data-flip-id="blueprint-${v.id}"]`);
    }
    setActive(idx);
    setExpandedIdx(idx);
  };

  const closeCaseStudy = () => {
    if (expandedIdx === null) return;
    const v = verticals[expandedIdx];
    if (!reduced && v) {
      flipStateRef.current = Flip.getState(`[data-flip-id="blueprint-${v.id}"]`);
    }
    setExpandedIdx(null);
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state || reduced) return;
    const id = expandedIdx !== null ? verticals[expandedIdx]?.id : verticals[active]?.id;
    const target = id ? document.querySelector(`[data-flip-id="blueprint-${id}"]`) : null;
    if (!target) {
      flipStateRef.current = null;
      return;
    }
    Flip.from(state, {
      targets: target,
      duration: 0.54,
      ease: 'power3.inOut',
      absolute: true,
      nested: true,
      prune: true,
      onComplete: () => {
        flipStateRef.current = null;
        ScrollTrigger.refresh();
      },
    });
  }, [expandedIdx, active, reduced]);

  useEffect(() => {
    if (expandedIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCaseStudy();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  });

  const activeQuote = PRACTICE_QUOTES[quoteIdx];
  const expandedV = expandedIdx !== null ? verticals[expandedIdx] : null;

  return (
    <section id="verticals" className="ds-section" aria-labelledby="industry-title">
      <div className="ds-container">
        <header data-section-motion className="ds-section-header">
          <div data-section-track className="ds-type-micro">
            <span>05 / 07 — INDUSTRY BLUEPRINTS</span>
          </div>

          <div className="ds-section-header-row">
            <h2 id="industry-title" data-section-title className="ds-type-h2">
              Architected for <em className="kw-paren">(regulated)</em>{' '}
              <span className="kw-circle">industries.</span>
            </h2>

            <p className="ds-type-lead ds-section-sub">
              Case-study reference blueprints tailored for GxP Pharma, Real-Time BFSI Risk, and SAP
              S/4HANA Enterprise ERP.
            </p>
          </div>
        </header>

        <div
          className="ds-vertical-tabs"
          role="tablist"
          aria-label="Industry blueprints"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              change((active + 1) % verticals.length);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              change((active - 1 + verticals.length) % verticals.length);
            }
          }}
        >
          {verticals.map((v, i) => (
            <button
              key={v.id}
              id={`tab-${v.id}`}
              type="button"
              role="tab"
              data-ds
              className="ds-chip"
              aria-selected={active === i}
              aria-controls={`panel-${v.id}`}
              onClick={() => change(i)}
            >
              <span>0{i + 1}</span>
              <span>{v.tab}</span>
            </button>
          ))}
        </div>

        <IndustryDeck
          ids={ids}
          active={active}
          direction={direction}
          expandedId={expandedV?.id ?? null}
          select={change}
          onExpand={openCaseStudy}
          render={(i) => {
            const v = verticals[i];
            const previewItem = v.useCases[hoveredCase] ?? v.useCases[0];
            const flowNodes = previewItem.architecture.split('→').map((s) => s.trim());

            return (
              <div>
                {/* Case-study large top visual + tag chips */}
                <div className="ds-blueprint-visual">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <span className="ds-type-micro">{v.code}</span>
                      <button
                        type="button"
                        data-ds
                        data-cursor="OPEN"
                        className="ds-chip py-1 px-2.5 text-[10px]"
                        onClick={() => openCaseStudy(i)}
                      >
                        <Maximize2 className="h-3 w-3" aria-hidden="true" />
                        <RollText text="Open fullscreen blueprint" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {v.metrics.map((metric) => (
                        <span key={metric} className="ds-sticker">
                          {metric}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="ds-case-preview-flow">
                    {flowNodes.map((node, idx) => (
                      <span key={node} className="inline-flex items-center gap-2">
                        <span className="ds-case-preview-node">{node}</span>
                        {idx < flowNodes.length - 1 && <span aria-hidden="true">→</span>}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="ds-blueprint-card-inner">
                  <div>
                    <h3 className="ds-type-h3 mb-3">{v.headline}</h3>
                    <p className="ds-type-body mb-4">{v.summary}</p>

                    {/* "The result" metrics block */}
                    <span className="ds-type-micro block mb-2">The result (illustrative targets)</span>
                    <div className="ds-blueprint-results">
                      {v.metrics.map((m) => {
                        const [k, val] = m.split(':');
                        return (
                          <div key={m} className="ds-result-tile">
                            <span className="ds-type-micro block mb-1">{k}</span>
                            <strong className="font-display text-sm font-semibold">{val}</strong>
                          </div>
                        );
                      })}
                    </div>

                    <span className="ds-type-micro block mb-2">
                      Hover to preview · Click to inspect use case
                    </span>

                    <div className="ds-case-list">
                      {v.useCases.map((item, j) => (
                        <div key={item.name} className="ds-case-item">
                          <button
                            type="button"
                            data-ds
                            data-cursor="OPEN"
                            id={`case-${v.id}${j}`}
                            className="ds-case-btn"
                            aria-haspopup="dialog"
                            aria-pressed={chosen === j}
                            onMouseEnter={() => setHoveredCase(j)}
                            onFocus={() => setHoveredCase(j)}
                            onClick={() => {
                              setChosen(j);
                              setHoveredCase(j);
                              inspect({
                                title: item.name,
                                fields: {
                                  industry: v.title,
                                  architecture: item.architecture,
                                  illustrative_impact: item.impact,
                                },
                                description: item,
                                action: {
                                  label: '[ Scope this use case ↗ ]',
                                  run: () => {
                                    document.getElementById('contact')?.dispatchEvent(
                                      new CustomEvent('scope:industry', {
                                        detail: { industry: i, useCase: item },
                                      }),
                                    );
                                    jumpTo('contact');
                                  },
                                },
                              });
                            }}
                          >
                            <span>
                              0{j + 1} / {item.name}
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="ds-layers-panel">
                    <div>
                      <span className="ds-type-micro block mb-3">
                        5-Layer Reference Architecture
                      </span>
                      <ol className="ds-layers-stack">
                        {layers.map((layer, n) => (
                          <li key={layer}>
                            <span className="ds-type-micro">
                              Layer 0{n + 1} / {layer}
                            </span>
                            <strong className="text-sm font-medium">{v.layers[n]}</strong>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <p className="text-xs leading-relaxed m-0">
                      Illustrative impact: {previewItem.impact}
                    </p>
                  </div>
                </div>
              </div>
            );
          }}
        />

        {/* Testimonial / Architectural Perspective Strip with Avatar Selector */}
        <div className="ds-testimonial-strip" aria-label="Architecture perspectives by vertical">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <span className="ds-type-micro">ARCHITECTURAL PERSPECTIVE // VERTICAL NOTES</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Select practice lead">
              {PRACTICE_QUOTES.map((q, idx) => (
                <button
                  key={q.code}
                  type="button"
                  data-ds
                  aria-pressed={quoteIdx === idx}
                  className="ds-avatar-btn"
                  onClick={() => withViewTransition(() => setQuoteIdx(idx))}
                >
                  <span className="ds-avatar-circle" aria-hidden="true">
                    {q.code}
                  </span>
                  <span>{q.role}</span>
                </button>
              ))}
            </div>
          </div>

          <motion.blockquote
            key={activeQuote.code}
            initial={reduced ? false : { opacity: 0.45, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={MOTION_RULES.spring.gentle}
            className="m-0"
          >
            <p className="font-display text-xl sm:text-3xl font-medium tracking-[-0.025em] leading-[1.2] m-0">
              “{activeQuote.quote}”
            </p>
            <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--ds-border)]">
              <span className="ds-type-micro">{activeQuote.role}</span>
              <span className="ds-type-micro">{activeQuote.outcome}</span>
            </footer>
          </motion.blockquote>
        </div>
      </div>

      {/* Fullscreen GSAP Flip Case-Study Reader + Nested DeepScroll Dive */}
      {expandedV && expandedIdx !== null && (
        <div
          ref={modalScrollRef}
          className="ds-blueprint-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${expandedV.title} full case study`}
          data-lenis-prevent
        >
          <div className="ds-blueprint-modal-bar">
            <div className="flex items-center gap-3">
              <span className="ds-type-micro">{expandedV.code}</span>
              <span className="ds-sticker">CASE STUDY // 0{expandedIdx + 1}</span>
            </div>
            <button
              type="button"
              data-ds
              data-magnetic
              data-cursor="OPEN"
              className="ds-chip"
              onClick={closeCaseStudy}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <RollText text="Return to deck" />
            </button>
          </div>

          <div
            data-flip-id={`blueprint-${expandedV.id}`}
            className="ds-blueprint-modal-card ds-container"
          >
            <div className="ds-blueprint-visual mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="ds-type-micro">{expandedV.title}</span>
                <div className="flex flex-wrap gap-1.5">
                  {expandedV.metrics.map((m) => (
                    <span key={m} className="ds-sticker">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
              <h3 className="ds-type-h2 mb-3">{expandedV.headline}</h3>
              <p className="ds-type-lead max-w-3xl mb-4">{expandedV.summary}</p>
              <div className="ds-blueprint-results">
                {expandedV.metrics.map((m) => {
                  const [k, val] = m.split(':');
                  return (
                    <div key={m} className="ds-result-tile">
                      <span className="ds-type-micro block mb-1">{k}</span>
                      <strong className="font-display text-base font-semibold">{val}</strong>
                    </div>
                  );
                })}
              </div>
            </div>

            <DeepScroll
              scrollerRef={modalScrollRef}
              scrollDistanceVh={180}
              ariaLabel={`${expandedV.title} architectural depth layers`}
              layers={[
                {
                  id: `${expandedV.id}-flow`,
                  label: '01 · Live Flow',
                  content: (
                    <div className="ds-deep-panel">
                      <span className="ds-type-micro block mb-2">
                        LAYER 01 / PRODUCTION TOPOLOGY · SCROLL TO DIVE DEEPER
                      </span>
                      <h4 className="ds-type-h3 mb-4">{expandedV.useCases[0].name}</h4>
                      <div className="ds-case-preview-flow mb-5">
                        {expandedV.useCases[0].architecture.split('→').map((node, idx, arr) => (
                          <span key={node} className="inline-flex items-center gap-2">
                            <span className="ds-case-preview-node">{node.trim()}</span>
                            {idx < arr.length - 1 && <span aria-hidden="true">→</span>}
                          </span>
                        ))}
                      </div>
                      <p className="ds-type-body m-0">{expandedV.useCases[0].impact}</p>
                    </div>
                  ),
                },
                {
                  id: `${expandedV.id}-stack`,
                  label: '02 · 5-Layer Stack',
                  content: (
                    <div className="ds-deep-panel">
                      <span className="ds-type-micro block mb-2">
                        LAYER 02 / 5-LAYER REFERENCE ARCHITECTURE
                      </span>
                      <ol className="ds-layers-stack">
                        {layers.map((layerName, n) => (
                          <li key={layerName}>
                            <span className="ds-type-micro">
                              Layer 0{n + 1} / {layerName}
                            </span>
                            <strong className="text-sm font-medium">{expandedV.layers[n]}</strong>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ),
                },
                {
                  id: `${expandedV.id}-cases`,
                  label: '03 · Use Cases',
                  content: (
                    <div className="ds-deep-panel">
                      <span className="ds-type-micro block mb-2">
                        LAYER 03 / REGULATED WORKLOADS & IMPACT
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                        {expandedV.useCases.map((uc, idx) => (
                          <div
                            key={uc.name}
                            className="p-4 border border-[var(--ds-border-strong)] rounded-lg bg-[var(--ds-bg)] flex flex-col justify-between gap-3"
                          >
                            <div>
                              <span className="ds-type-micro block mb-1">0{idx + 1} / WORKLOAD</span>
                              <strong className="font-display text-base block mb-2">{uc.name}</strong>
                              <p className="text-xs leading-relaxed text-[var(--ds-ink-muted)] m-0">
                                {uc.architecture}
                              </p>
                            </div>
                            <div className="pt-2 border-t border-[var(--ds-border)] text-xs font-mono">
                              {uc.impact}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ),
                },
              ]}
              closingContent={
                <div className="ds-deep-panel text-center py-8">
                  <span className="ds-type-micro block mb-2">BLUEPRINT COMPLETE</span>
                  <h4 className="ds-type-h3 mb-3">{expandedV.headline}</h4>
                  <p className="ds-type-body max-w-xl mx-auto mb-6">
                    Ready to deploy this regulated blueprint inside your enterprise tenant?
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      data-ds
                      data-magnetic
                      className="ds-btn-primary"
                      onClick={() => {
                        const targetIdx = expandedIdx;
                        const firstCase = expandedV.useCases[0];
                        closeCaseStudy();
                        document.getElementById('contact')?.dispatchEvent(
                          new CustomEvent('scope:industry', {
                            detail: { industry: targetIdx, useCase: firstCase },
                          }),
                        );
                        jumpTo('contact');
                      }}
                    >
                      <RollText text="Scope this blueprint ↗" />
                    </button>
                    <button
                      type="button"
                      data-ds
                      className="ds-btn-ghost"
                      onClick={closeCaseStudy}
                    >
                      <RollText text="Return to deck" />
                    </button>
                  </div>
                </div>
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}
