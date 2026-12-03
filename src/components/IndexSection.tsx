import { useCallback, useEffect, useState, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { siteData } from '../data/siteData';
import { withViewTransition } from '../design/motion';
import { CapabilityBook, type CapabilityBookControls } from './CapabilityBook';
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

function RollingPlusMinus({ open }: { open: boolean }) {
  return (
    <span className="ds-plusminus" data-open={open} aria-hidden="true">
      <span className="ds-plusminus-bar ds-plusminus-h" />
      <span className="ds-plusminus-bar ds-plusminus-v" />
    </span>
  );
}

export function IndexSection() {
  const inspect = useInspector();
  const reduced = Boolean(useReducedMotion());
  const bookRef = useRef<CapabilityBookControls>(null);

  const [activeDomainIndex, setActiveDomainIndex] = useState<number | null>(null);
  const [openGuarantee, setOpenGuarantee] = useState<number>(0);
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('General');
  const [openFaq, setOpenFaq] = useState<number>(0);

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

        {/* Counters {04}, {07}, {33} */}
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
        </div>

        {/* Operating Guarantees: Numbered 001 / Expandable Clauses */}
        <div aria-labelledby="principles-heading">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="ds-type-micro block mb-1">OPERATING GUARANTEES</span>
              <h3 id="principles-heading" className="ds-type-h3 m-0">
                Numbered engineering standards
              </h3>
            </div>
            <span className="ds-type-micro">001 — 00{siteData.credentials.length}</span>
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
                >
                  <button
                    type="button"
                    data-ds
                    className="ds-guarantee-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGuarantee(isOpen ? -1 : idx)}
                  >
                    <span className="ds-type-micro">00{idx + 1} /</span>
                    <strong className="font-display text-lg sm:text-xl font-medium">
                      {heading}
                    </strong>
                    <RollingPlusMinus open={isOpen} />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={reduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reduced ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="ds-guarantee-panel flex flex-wrap items-center justify-between gap-4">
                          <p className="text-sm sm:text-base leading-relaxed m-0 max-w-2xl">
                            {detail}
                          </p>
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
                    <RollingPlusMinus open={isOpen} />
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
                        <div className="ds-faq-answer">
                          <p className="ds-type-body text-sm sm:text-base m-0">{item.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
