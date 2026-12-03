import { useCallback, useEffect, useLayoutEffect, useState, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Minus, PenLine, Plus } from 'lucide-react';
import { siteData } from '../data/siteData';
import { withViewTransition } from '../design/motion';
import { gsap } from '../scrollMotion';
import { CapabilityBook, type CapabilityBookControls } from './CapabilityBook';
import { RollText } from './RollText';
import { jumpTo, useInspector } from './inspectorActions';
import './sections-editorial.css';

const totalModules = siteData.skills.reduce((sum, group) => sum + group.items.length, 0);

const FAQ_CATEGORIES = ['General', 'Scope', 'Delivery', 'Governance', 'Legal'] as const;
type FaqCategory = (typeof FAQ_CATEGORIES)[number];

const FAQ_DATA: Record<FaqCategory, Array<{ q: string; a: string }>> = {
  General: [
    {
      q: 'What platforms does Centillion specialize in?',
      a: 'Centillion builds production-grade architectures across Palantir Foundry & AIP, Databricks Lakehouse & Unity Catalog, modern Data Mesh, Knowledge Graphs, and Kubernetes.',
    },
    {
      q: 'Which industries do your blueprints target?',
      a: 'Our core practice areas focus on Pharma & Life Sciences (GxP/HIPAA), BFSI (fraud, AML, credit risk, claims), and Enterprise SAP S/4HANA / ERP modernization.',
    },
  ],
  Scope: [
    {
      q: 'Can we start with a focused pilot before enterprise rollout?',
      a: 'Yes. Every scope supports Pilot (isolated single-domain sandbox), Business Unit (staged department production), and Federated Enterprise deployment.',
    },
    {
      q: 'Do you integrate directly with legacy SAP ECC and S/4HANA?',
      a: 'Yes. We configure SAP SLT / ODP change-data-capture connectors into Delta Lakehouse and semantic ontologies without disrupting core transactional stability.',
    },
  ],
  Delivery: [
    {
      q: 'How does Centillion ensure internal team ownership?',
      a: 'We pair hands-on Go, Scala, Python, and Foundry/AIP engineering with structured knowledge transfer, runbooks, and Data Team / CTO-as-a-Service handover.',
    },
    {
      q: 'How are GenAI and RAG systems evaluated before production?',
      a: 'Every retrieval pipeline runs against reviewed domain evaluation sets with entitlement filtering, source citations, and human-in-the-loop approval gates.',
    },
  ],
  Governance: [
    {
      q: 'How are cloud and AI compute costs controlled?',
      a: 'Automated FinOps guardrails attribute spend to cost centers, enforce cluster worker ceilings, and trigger budget-threshold alerts before overruns.',
    },
    {
      q: 'How is Zero-Trust RBAC enforced across ontologies?',
      a: 'Object-level permissions, row/column policies in Unity Catalog or Foundry, and auditable service-principal reviews govern every downstream AIP action.',
    },
  ],
  Legal: [
    {
      q: 'Are compliance frameworks like GxP, HIPAA, and SR 11-7 supported?',
      a: 'Yes. Lineage, consent boundaries, model risk documentation, and immutable execution audit logs are designed into our reference patterns.',
    },
    {
      q: 'Are the benchmarks shown on this site guaranteed outcomes?',
      a: 'Metrics across the simulator and blueprints are illustrative reference targets; actual customer results depend on estate readiness and independent validation.',
    },
  ],
};

export function IndexSection() {
  const inspect = useInspector();
  const reduced = Boolean(useReducedMotion());
  const bookRef = useRef<CapabilityBookControls>(null);
  const guaranteeWrapRef = useRef<HTMLDivElement>(null);
  const signaturePathRef = useRef<SVGPathElement>(null);

  const [activeDomainIndex, setActiveDomainIndex] = useState<number | null>(null);
  const [openGuarantee, setOpenGuarantee] = useState<number>(0);
  const [contractSigned, setContractSigned] = useState(false);
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('General');
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Page 9: Ink-press arrival on 001 / contract rows + scroll-drawn signature ending
  useLayoutEffect(() => {
    const wrap = guaranteeWrapRef.current;
    const sig = signaturePathRef.current;
    if (!wrap || reduced) return;

    const ctx = gsap.context(() => {
      const rows = wrap.querySelectorAll<HTMLElement>('.ds-guarantee-row');
      if (rows.length) {
        gsap.from(rows, {
          scale: 1.028,
          y: 10,
          opacity: 0.72,
          stagger: 0.08,
          duration: 0.45,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 82%',
            once: true,
          },
        });
      }

      if (sig) {
        const len = sig.getTotalLength ? Math.ceil(sig.getTotalLength()) : 520;
        gsap.set(sig, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(sig, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sig.closest('.ds-contract-signature'),
            start: 'top 88%',
            end: 'top 52%',
            scrub: 0.4,
            onEnter: () => setContractSigned(true),
          },
        });
      }
    }, wrap);

    return () => ctx.revert();
  }, [reduced]);

  const handleDomainChange = useCallback((idx: number | null) => {
    setActiveDomainIndex(idx);
  }, []);

  useEffect(() => {
    const section = document.getElementById('index');
    const onOpenDomain = (event: Event) => {
      const { domainIndex } = (event as CustomEvent<{ domainIndex: number }>).detail;
      bookRef.current?.flipToDomain(domainIndex);
    };
    section?.addEventListener('book:open-domain', onOpenDomain);
    return () => section?.removeEventListener('book:open-domain', onOpenDomain);
  }, []);

  const activeFaqs = FAQ_DATA[faqCategory];

  return (
    <section
      id="index"
      className="ds-section ds-book-stage-section"
      aria-labelledby="capabilities-title"
    >
      <div className="ds-container">
        <header data-section-motion className="ds-section-header">
          <div data-section-track className="ds-type-micro">
            <span>
              06 / 07 — CAPABILITY BOOK · &#123;01—0{siteData.skills.length}&#125; · {totalModules}{' '}
              CAPABILITIES
            </span>
          </div>

          <div className="ds-section-header-row">
            <h2 id="capabilities-title" data-section-title className="ds-type-h2">
              All seven <em className="kw-paren">(production)</em>{' '}
              <span className="kw-marker">domains.</span>
            </h2>

            <p className="ds-type-lead ds-section-sub">
              Flip through the interactive capability edition or select a domain below to jump
              directly to its specifications.
            </p>
          </div>
        </header>

        <div className="ds-book-filters" role="group" aria-label="Filter capability domains">
          <button
            id="capability-filter-all"
            type="button"
            data-ds
            className="ds-chip"
            aria-pressed={activeDomainIndex === null}
            onClick={() => bookRef.current?.flipToCover()}
          >
            All domains ({totalModules})
          </button>
          {siteData.skills.map((group, idx) => (
            <button
              key={group.domain}
              type="button"
              data-ds
              className="ds-chip"
              aria-pressed={activeDomainIndex === idx}
              onClick={() => bookRef.current?.flipToDomain(idx)}
            >
              &#123;0{idx + 1}&#125; {group.domain.replace(/^0\d \/\/ /, '')}
            </button>
          ))}
        </div>

        <CapabilityBook ref={bookRef} onDomainChange={handleDomainChange} />

        {/* Page 9: Award-Style Counters {04}, {07}, {33} + Numbered 001 Expandable Rows */}
        <div className="ds-award-counters" aria-label="Architecture capability counters">
          <div className="ds-award-card">
            <span className="ds-type-micro">Core Guarantees</span>
            <span className="ds-award-num">&#123;0{siteData.credentials.length}&#125;</span>
          </div>
          <div className="ds-award-card">
            <span className="ds-type-micro">Capability Domains</span>
            <span className="ds-award-num">&#123;0{siteData.skills.length}&#125;</span>
          </div>
          <div className="ds-award-card">
            <span className="ds-type-micro">Production Specs</span>
            <span className="ds-award-num">&#123;{totalModules}&#125;</span>
          </div>

          {/* Page 9 Ending: Self-drawing SVG Contract Signature Line */}
          <div className="ds-contract-signature" aria-label="Contract signature execution">
            <div className="flex flex-col gap-1">
              <span className="ds-type-micro">
                CONTRACT EXECUTION · SLA &amp; IP OWNERSHIP COVENANT
              </span>
              <strong className="font-display text-base font-medium">
                {contractSigned || reduced
                  ? 'Signed: Centillion Principal Engineering Standards'
                  : 'Scroll or countersign to execute operating covenant'}
              </strong>
            </div>

            <div className="ds-signature-pad">
              <svg
                viewBox="0 0 340 68"
                className="ds-signature-svg"
                role="img"
                aria-label="Hand-drawn Centillion principal signature stroke"
              >
                <line
                  x1="8"
                  y1="56"
                  x2="332"
                  y2="56"
                  stroke="var(--ds-border-mid)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <path
                  ref={signaturePathRef}
                  d="M16 44 C26 14, 46 12, 42 46 C39 58, 62 18, 76 34 C82 40, 74 52, 92 38 C110 24, 118 48, 134 32 C148 18, 152 46, 168 38 C184 30, 194 42, 212 36 C236 28, 258 44, 318 34"
                  fill="none"
                  stroke="var(--ds-ink)"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <button
                type="button"
                data-ds
                className="ds-chip"
                onClick={() => {
                  setContractSigned(true);
                  const sig = signaturePathRef.current;
                  if (sig && !reduced) {
                    gsap.to(sig, { strokeDashoffset: 0, duration: 0.75, ease: 'power2.out' });
                  }
                }}
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <RollText text={contractSigned ? 'Executed ✓' : 'Countersign'} />
              </button>
            </div>
          </div>
        </div>

        <div ref={guaranteeWrapRef} aria-labelledby="principles-heading">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="ds-type-micro block mb-1">OPERATING CONTRACT // GUARANTEES</span>
              <h3 id="principles-heading" className="ds-type-h3 m-0">
                Numbered clauses — hover or click to reveal terms
              </h3>
            </div>
            <span className="ds-type-micro">CLAUSES 001 — 00{siteData.credentials.length}</span>
          </div>

          <div className="ds-guarantee-list">
            {siteData.credentials.map((entry, idx) => {
              const [heading, detail] = entry.split(' // ');
              const isOpen = openGuarantee === idx;
              return (
                <div
                  key={entry}
                  id={`principle-${idx}`}
                  className="ds-guarantee-row"
                  data-open={isOpen}
                  onMouseEnter={() => setOpenGuarantee(idx)}
                >
                  <button
                    type="button"
                    data-ds
                    className="ds-guarantee-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGuarantee(idx)}
                  >
                    <span className="ds-type-micro">00{idx + 1} /</span>
                    <strong className="font-display text-lg sm:text-xl font-medium">
                      {heading}
                    </strong>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={reduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reduced ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="ds-guarantee-panel flex flex-wrap items-center justify-between gap-4">
                          <p className="text-sm leading-relaxed m-0 max-w-2xl">{detail}</p>
                          <button
                            type="button"
                            data-ds
                            data-cursor="OPEN"
                            className="ds-btn-ghost"
                            aria-haspopup="dialog"
                            onClick={() =>
                              inspect({
                                title: heading,
                                fields: {
                                  principle_index: `00${idx + 1}`,
                                  guarantee: detail,
                                  organization: siteData.profile.name,
                                },
                                action: {
                                  label: '[ Initiate engagement ↗ ]',
                                  run: () => jumpTo('contact'),
                                },
                              })
                            }
                          >
                            <span>Inspect standard</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Page 9 Ending: Self-drawing SVG Contract Signature Line */}
          <div className="ds-contract-signature" aria-label="Contract signature execution">
            <div className="flex flex-col gap-1">
              <span className="ds-type-micro">
                CONTRACT EXECUTION · SLA &amp; IP OWNERSHIP COVENANT
              </span>
              <strong className="font-display text-base font-medium">
                {contractSigned || reduced
                  ? 'Signed: Centillion Principal Engineering Standards'
                  : 'Scroll or countersign to execute operating covenant'}
              </strong>
            </div>

            <div className="ds-signature-pad">
              <svg
                viewBox="0 0 340 68"
                className="ds-signature-svg"
                role="img"
                aria-label="Hand-drawn Centillion principal signature stroke"
              >
                <line
                  x1="8"
                  y1="56"
                  x2="332"
                  y2="56"
                  stroke="var(--ds-border-mid)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <path
                  ref={signaturePathRef}
                  d="M16 44 C26 14, 46 12, 42 46 C39 58, 62 18, 76 34 C82 40, 74 52, 92 38 C110 24, 118 48, 134 32 C148 18, 152 46, 168 38 C184 30, 194 42, 212 36 C236 28, 258 44, 318 34"
                  fill="none"
                  stroke="var(--ds-ink)"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <button
                type="button"
                data-ds
                className="ds-chip"
                onClick={() => {
                  setContractSigned(true);
                  const sig = signaturePathRef.current;
                  if (sig && !reduced) {
                    gsap.to(sig, { strokeDashoffset: 0, duration: 0.75, ease: 'power2.out' });
                  }
                }}
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <RollText text={contractSigned ? 'Executed ✓' : 'Countersign'} />
              </button>
            </div>
          </div>
        </div>

        {/* Categorized FAQ with Q.001 Numbering */}
        <div className="ds-faq-wrap" aria-labelledby="faq-heading">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="ds-type-micro block mb-1">FREQUENT QUESTIONS</span>
              <h3 id="faq-heading" className="ds-type-h3 m-0">
                Architecture, scope &amp; governance index
              </h3>
            </div>
            <span className="ds-type-micro">Q.001 — Q.00{activeFaqs.length}</span>
          </div>

          <div className="ds-faq-tabs" role="tablist" aria-label="FAQ categories">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                data-ds
                className="ds-chip"
                aria-selected={faqCategory === cat}
                onClick={() =>
                  withViewTransition(() => {
                    setFaqCategory(cat);
                    setOpenFaq(0);
                  })
                }
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="ds-faq-list">
            {activeFaqs.map((item, qIdx) => {
              const isOpen = openFaq === qIdx;
              return (
                <div key={item.q} className="ds-faq-item">
                  <button
                    type="button"
                    data-ds
                    className="ds-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : qIdx)}
                  >
                    <span className="ds-type-micro">Q.00{qIdx + 1}</span>
                    <strong className="font-display text-base sm:text-lg font-medium">
                      {item.q}
                    </strong>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={reduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reduced ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="ds-faq-answer">
                          <p className="ds-type-body text-sm m-0">{item.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Page 9 Ending: Self-drawing SVG Contract Signature Line */}
          <div className="ds-contract-signature" aria-label="Contract signature execution">
            <div className="flex flex-col gap-1">
              <span className="ds-type-micro">
                CONTRACT EXECUTION · SLA &amp; IP OWNERSHIP COVENANT
              </span>
              <strong className="font-display text-base font-medium">
                {contractSigned || reduced
                  ? 'Signed: Centillion Principal Engineering Standards'
                  : 'Scroll or countersign to execute operating covenant'}
              </strong>
            </div>

            <div className="ds-signature-pad">
              <svg
                viewBox="0 0 340 68"
                className="ds-signature-svg"
                role="img"
                aria-label="Hand-drawn Centillion principal signature stroke"
              >
                <line
                  x1="8"
                  y1="56"
                  x2="332"
                  y2="56"
                  stroke="var(--ds-border-mid)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <path
                  ref={signaturePathRef}
                  d="M16 44 C26 14, 46 12, 42 46 C39 58, 62 18, 76 34 C82 40, 74 52, 92 38 C110 24, 118 48, 134 32 C148 18, 152 46, 168 38 C184 30, 194 42, 212 36 C236 28, 258 44, 318 34"
                  fill="none"
                  stroke="var(--ds-ink)"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <button
                type="button"
                data-ds
                className="ds-chip"
                onClick={() => {
                  setContractSigned(true);
                  const sig = signaturePathRef.current;
                  if (sig && !reduced) {
                    gsap.to(sig, { strokeDashoffset: 0, duration: 0.75, ease: 'power2.out' });
                  }
                }}
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <RollText text={contractSigned ? 'Executed ✓' : 'Countersign'} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
