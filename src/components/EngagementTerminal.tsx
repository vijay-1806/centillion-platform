import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Flip } from 'gsap/Flip';
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, Check, Copy, Download, Mail, X } from 'lucide-react';
import { scopes, siteData } from '../data/siteData';
import { gsap } from '../scrollMotion';
import { RollText } from './RollText';

gsap.registerPlugin(Flip);

const {
  projects,
  contact,
  verticals,
  skills,
  workbench: { scales },
} = siteData;

type UseCase = (typeof verticals)[number]['useCases'][number];

const EDITIONS = ['Advisory & Strategy', 'Full Production Delivery'] as const;

const PRIORITY_OPTIONS = [
  {
    id: 'lineage',
    title: 'Zero-trust RBAC & auditable lineage',
    desc: 'Enforce object-level governance, row/column policies, and signed execution audit trails.',
  },
  {
    id: 'latency',
    title: 'Sub-50ms event & decision latency',
    desc: 'Stabilize high-concurrency pipelines with bounded queues and deterministic throughput.',
  },
  {
    id: 'finops',
    title: 'Cloud & AI compute cost guardrails',
    desc: 'Attribute cluster spend by cost center with automated worker ceilings and budget alerts.',
  },
  {
    id: 'rag',
    title: 'Evaluated & citation-grounded AI',
    desc: 'Deploy retrieval and agent workflows gated by entitlement checks and review benchmarks.',
  },
  {
    id: 'erp',
    title: 'Non-disruptive SAP & ERP integration',
    desc: 'Stream SLT and ODP change feeds into Lakehouse and Ontology without ledger locks.',
  },
  {
    id: 'handover',
    title: 'Structured internal team ownership',
    desc: 'Pair principal delivery with runbooks and enablement so internal engineers own operations.',
  },
] as const;

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

function ScopeOdometer({ value }: { value: number }) {
  const chars = String(Math.max(0, Math.round(value))).split('');
  return (
    <span className="ds-odometer" aria-label={String(value)}>
      {chars.map((ch, idx) => {
        const digit = Number(ch);
        if (Number.isNaN(digit)) return <span key={idx}>{ch}</span>;
        return (
          <span key={`${chars.length}-${idx}`} className="ds-odometer-digit" aria-hidden="true">
            <span
              className="ds-odometer-reel"
              style={{ transform: `translateY(-${digit * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function DrawnCheck({ checked, reduced }: { checked: boolean; reduced: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="ds-option-check"
      aria-hidden="true"
    >
      {checked && (
        <motion.path
          d="M4.5 10.5 L8.5 14.5 L15.5 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
    </svg>
  );
}

export function EngagementTerminal() {
  const reduced = Boolean(useReducedMotion());

  const [edition, setEdition] = useState<(typeof EDITIONS)[number]>('Full Production Delivery');
  const [letsTalkOpen, setLetsTalkOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [industry, setIndustry] = useState(0);
  const [useCase, setUseCase] = useState<UseCase>();
  const [ids, setIds] = useState<string[]>(scopes[0].projects);
  const [scaleIndex, setScale] = useState(0);
  const [priorityIds, setPriorityIds] = useState<string[]>(['lineage', 'handover']);
  const [organization, setOrganization] = useState('');
  const [copiedBrief, setCopiedBrief] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const letsTalkRef = useRef<HTMLDivElement>(null);
  const letsTalkFlipRef = useRef<Flip.FlipState | null>(null);

  const chooseIndustry = useCallback((i: number, item?: UseCase) => {
    if (i < 0 || i >= scopes.length) return;
    setIndustry(i);
    setUseCase(item);
    setIds(scopes[i].projects);
    setSubmittedCode(null);
  }, []);

  const toggleOffering = useCallback((id: string) => {
    setIds((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
    setSubmittedCode(null);
  }, []);

  const togglePriority = useCallback((id: string) => {
    setPriorityIds((current) => {
      if (current.includes(id)) {
        return current.filter((x) => x !== id);
      }
      if (current.length >= 3) {
        return [...current.slice(1), id];
      }
      return [...current, id];
    });
    setSubmittedCode(null);
  }, []);

  useEffect(() => {
    const section = document.getElementById('contact');
    const add = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (projects.some((project) => project.id === id)) {
        setIds((current) => (current.includes(id) ? current : [...current, id]));
      }
      setStep(1);
    };
    const change = (event: Event) => {
      const detail = (event as CustomEvent<{ industry: number; useCase?: UseCase }>).detail;
      chooseIndustry(detail.industry, detail.useCase);
      setStep(0);
    };
    const focus = () => {
      setStep(2);
    };
    section?.addEventListener('scope:add', add);
    section?.addEventListener('scope:industry', change);
    section?.addEventListener('scope:focus', focus);
    return () => {
      section?.removeEventListener('scope:add', add);
      section?.removeEventListener('scope:industry', change);
      section?.removeEventListener('scope:focus', focus);
    };
  }, [chooseIndustry]);

  const toggleLetsTalk = () => {
    if (letsTalkRef.current && !reduced) {
      letsTalkFlipRef.current = Flip.getState(
        letsTalkRef.current.querySelectorAll('[data-flip-talk]'),
      );
    }
    setLetsTalkOpen((v) => !v);
  };

  useLayoutEffect(() => {
    const st = letsTalkFlipRef.current;
    if (!st || reduced) return;
    letsTalkFlipRef.current = null;
    Flip.from(st, {
      duration: 0.34,
      ease: 'power3.out',
      nested: true,
      clearProps: 'transform,width,height',
    });
  }, [letsTalkOpen, reduced]);

  const scope = scopes[industry];
  const scale = scales[scaleIndex];
  const selected = projects.filter((project) => ids.includes(project.id));
  const selectedPriorities = priorityIds
    .map((pid) => PRIORITY_OPTIONS.find((p) => p.id === pid))
    .filter((p): p is (typeof PRIORITY_OPTIONS)[number] => Boolean(p));

  const allCapabilities = useMemo(() => {
    const filtered = skills
      .flatMap((group) => group.items)
      .filter((item) => 'scope' in item && item.scope === industry);
    return [...new Set([...filtered.map((item) => item.name), ...selected.flatMap((p) => p.tech)])];
  }, [industry, selected]);

  // Quiet estimate metrics
  const estimateWeeks =
    (edition === 'Advisory & Strategy' ? 3 : 6) +
    selected.length * 3 +
    scaleIndex * 4 +
    (useCase ? 1 : 0);
  const estimateEffort = estimateWeeks * (1 + Math.max(1, selected.length));

  const briefRefCode = useMemo(() => {
    const hash =
      edition.length +
      industry * 43 +
      selected.length * 17 +
      scaleIndex * 29 +
      priorityIds.join('').length;
    return `CTN-${String(1000 + (hash % 8999)).padStart(4, '0')}`;
  }, [edition, industry, selected.length, scaleIndex, priorityIds]);

  const brief = useMemo(
    () =>
      [
        `CENTILLION / EXECUTION ARCHITECTURE BRIEF (${briefRefCode})`,
        `Edition: ${edition}`,
        `Organization: ${organization.trim() || 'Unspecified'}`,
        '',
        'TARGET INDUSTRY',
        scope.name,
        ...(useCase ? [`Reference use case: ${useCase.name}`, `Architecture: ${useCase.architecture}`] : []),
        '',
        'DEPLOYMENT SCALE & OFFERINGS',
        `${scale.name} — ${scale.topology}`,
        ...selected.map((p, i) => `${i + 1}. ${p.title} (${p.architectureFlow.join(' -> ')})`),
        '',
        'TOP PRIORITIES',
        ...(selectedPriorities.length
          ? selectedPriorities.map((p, i) => `${i + 1}. ${p.title}`)
          : ['1. Standard production governance']),
        '',
        `Capabilities: ${allCapabilities.join(', ')}`,
        `Indicative Estimate: ${estimateWeeks} weeks (${estimateEffort} engineer-weeks)`,
        `Readiness Gate: ${scale.gate}`,
      ].join('\n'),
    [
      briefRefCode,
      edition,
      organization,
      scope.name,
      useCase,
      scale,
      selected,
      selectedPriorities,
      allCapabilities,
      estimateWeeks,
      estimateEffort,
    ],
  );

  const mailto =
    `mailto:${contact.email}` +
    `?subject=${encodeURIComponent(`Centillion Brief [${briefRefCode}] — ${scope.name}`)}` +
    `&body=${encodeURIComponent(brief)}`;

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopiedBrief(brief);
    } catch {
      // Clipboard fallback ignored quietly
    }
  };

  const exportBrief = () => {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `centillion-${briefRefCode.toLowerCase()}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSendBrief = () => {
    setSubmittedCode(briefRefCode);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const isField = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
    if (isField) return;

    if (e.key === 'Enter' && target.tagName !== 'BUTTON' && target.tagName !== 'A') {
      e.preventDefault();
      if (step < 3) setStep(step + 1);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      if (step > 0) {
        setSubmittedCode(null);
        setStep(step - 1);
      }
    } else if (/^[1-6]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (step === 0 && idx < scopes.length) {
        e.preventDefault();
        chooseIndustry(idx);
      } else if (step === 1) {
        if (idx < projects.length) {
          e.preventDefault();
          toggleOffering(projects[idx].id);
        } else if (idx - projects.length < scales.length) {
          e.preventDefault();
          setScale(idx - projects.length);
        }
      } else if (step === 2 && idx < PRIORITY_OPTIONS.length) {
        e.preventDefault();
        togglePriority(PRIORITY_OPTIONS[idx].id);
      }
    }
  };

  const progressPct = ((step + 1) / 4) * 100;

  return (
    <section
      id="contact"
      className="ds-section ds-scope-spacious"
      aria-labelledby="scope-builder-title"
      onKeyDown={handleKeyDown}
    >
      <div className="ds-scope-column">
        {/* Top Controls Row: Edition Segmented Pill + Flip Let's Talk + Quiet Estimate Corner */}
        <div className="ds-scope-topbar">
          <div className="flex flex-wrap items-center gap-3">
            <LayoutGroup id="scope-edition">
              <div className="ds-edition-control" role="group" aria-label="Engagement edition">
                {EDITIONS.map((ed) => {
                  const active = edition === ed;
                  return (
                    <button
                      key={ed}
                      type="button"
                      data-ds
                      aria-pressed={active}
                      className="ds-edition-option"
                      onClick={() => {
                        setEdition(ed);
                        setSubmittedCode(null);
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId={reduced ? undefined : 'edition-pill'}
                          className="ds-edition-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span className="ds-edition-text">{ed}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <div ref={letsTalkRef}>
              {!letsTalkOpen ? (
                <button
                  type="button"
                  data-ds
                  data-flip-talk="box"
                  data-cursor="OPEN"
                  className="ds-btn-secondary py-2 px-4 text-sm"
                  aria-expanded={false}
                  onClick={toggleLetsTalk}
                >
                  <RollText text="Let's talk" />
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <div
                  data-flip-talk="box"
                  className="ds-talk-flip-group"
                  role="group"
                  aria-label="Contact options"
                >
                  <a href={mailto} data-ds className="ds-talk-flip-link">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <RollText text="Email" />
                  </a>
                  <button
                    type="button"
                    data-ds
                    className="ds-talk-flip-link"
                    onClick={() => {
                      setStep(3);
                      toggleLetsTalk();
                    }}
                  >
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    <RollText text="Book a call" />
                  </button>
                  <button
                    type="button"
                    data-ds
                    aria-label="Close contact options"
                    className="ds-talk-flip-close"
                    onClick={toggleLetsTalk}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quiet Estimate Corner Card (only 2 odometer numbers) */}
          <aside className="ds-quiet-estimate" aria-label="Indicative scope estimate">
            <div className="ds-quiet-metric">
              <strong className="ds-quiet-val">
                <ScopeOdometer value={estimateWeeks} />
              </strong>
              <span className="ds-quiet-label">weeks</span>
            </div>
            <div className="ds-quiet-divider" aria-hidden="true" />
            <div className="ds-quiet-metric">
              <strong className="ds-quiet-val">
                <ScopeOdometer value={estimateEffort} />
              </strong>
              <span className="ds-quiet-label">effort</span>
            </div>
          </aside>
        </div>

        {/* Slim 2px Progress Line + "Step X of 4" (no boxes) */}
        <div className="ds-slim-progress-block">
          <div className="flex items-center justify-between gap-4 mb-3">
            <span className="text-base font-medium text-[var(--ds-ink)]">
              Step {step + 1} of 4
            </span>
            <span className="text-sm text-[var(--ds-gray-500)]">07 — Scope Builder</span>
          </div>
          <div className="ds-slim-track" aria-hidden="true">
            <div className="ds-slim-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Single-question-per-screen Flow */}
        <AnimatePresence mode="wait">
          <motion.div
            key={submittedCode ? `confirmed-${submittedCode}` : `step-${step}`}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -18 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="ds-question-stage"
          >
            {step === 0 && (
              <div>
                <h2 id="scope-builder-title" className="ds-question-title">
                  Which regulated industry are you transforming?
                </h2>
                <p className="ds-question-helper">
                  Select your primary practice environment to tailor architectures and compliance
                  controls.
                </p>

                <div className="ds-option-list" role="radiogroup" aria-label="Target industry">
                  {scopes.map((item, i) => {
                    const selectedRow = industry === i;
                    return (
                      <button
                        key={item.name}
                        id={`scope-industry-${i}`}
                        type="button"
                        data-ds
                        role="radio"
                        aria-checked={selectedRow}
                        className="ds-option-row group"
                        data-selected={selectedRow}
                        onClick={() => chooseIndustry(i)}
                      >
                        <div className="ds-option-copy">
                          <span className="ds-option-title">
                            <RollText text={item.name} />
                          </span>
                          <span className="ds-option-desc">{item.goal}</span>
                        </div>
                        <div className="ds-option-end">
                          <DrawnCheck checked={selectedRow} reduced={reduced} />
                          <ArrowRight className="ds-option-arrow h-5 w-5" aria-hidden="true" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 id="scope-builder-title" className="ds-question-title">
                  Which offerings &amp; scale do you need?
                </h2>
                <p className="ds-question-helper">
                  Toggle one or more core practices below, then set your deployment scale.
                </p>

                <div className="ds-option-list" role="group" aria-label="Platform offerings">
                  {projects.map((project) => {
                    const active = ids.includes(project.id);
                    return (
                      <button
                        key={project.id}
                        type="button"
                        data-ds
                        aria-pressed={active}
                        className="ds-option-row group"
                        data-selected={active}
                        onClick={() => toggleOffering(project.id)}
                      >
                        <div className="ds-option-copy">
                          <span className="ds-option-title">
                            <RollText text={project.title} />
                          </span>
                          <span className="ds-option-desc">{project.description}</span>
                        </div>
                        <div className="ds-option-end">
                          <DrawnCheck checked={active} reduced={reduced} />
                          <ArrowRight className="ds-option-arrow h-5 w-5" aria-hidden="true" />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-10">
                  <p className="text-base font-medium text-[var(--ds-ink)] mb-4">
                    Deployment scale
                  </p>
                  <div className="ds-option-list" role="radiogroup" aria-label="Deployment scale">
                    {scales.map((item, i) => {
                      const activeScale = scaleIndex === i;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          data-ds
                          role="radio"
                          aria-checked={activeScale}
                          className="ds-option-row group"
                          data-selected={activeScale}
                          onClick={() => {
                            setScale(i);
                            setSubmittedCode(null);
                          }}
                        >
                          <div className="ds-option-copy">
                            <span className="ds-option-title">
                              <RollText text={item.name} />
                            </span>
                            <span className="ds-option-desc">{item.topology}</span>
                          </div>
                          <div className="ds-option-end">
                            <DrawnCheck checked={activeScale} reduced={reduced} />
                            <ArrowRight className="ds-option-arrow h-5 w-5" aria-hidden="true" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 id="scope-builder-title" className="ds-question-title">
                  Which three priorities matter most?
                </h2>
                <p className="ds-question-helper">
                  Pick up to 3 outcomes — numbered 1, 2, 3 in the order chosen.
                </p>

                <div className="ds-option-list" role="group" aria-label="Engagement priorities">
                  {PRIORITY_OPTIONS.map((item) => {
                    const orderIdx = priorityIds.indexOf(item.id);
                    const picked = orderIdx >= 0;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-ds
                        aria-pressed={picked}
                        className="ds-option-row group"
                        data-selected={picked}
                        onClick={() => togglePriority(item.id)}
                      >
                        <div className="ds-option-copy">
                          <span className="ds-option-title">
                            <RollText text={item.title} />
                          </span>
                          <span className="ds-option-desc">{item.desc}</span>
                        </div>
                        <div className="ds-option-end">
                          {picked && (
                            <span className="ds-priority-rank" aria-label={`Priority ${orderIdx + 1}`}>
                              {orderIdx + 1}
                            </span>
                          )}
                          <DrawnCheck checked={picked} reduced={reduced} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8">
                  <label className="block">
                    <span className="block text-sm text-[var(--ds-gray-700)] mb-2">
                      Organization name (optional)
                    </span>
                    <input
                      data-ds
                      className="ds-scope-clean-input"
                      maxLength={100}
                      value={organization}
                      placeholder="Your organization or program team"
                      onChange={(e) => setOrganization(e.target.value)}
                    />
                  </label>
                </div>
              </div>
            )}

            {step === 3 && !submittedCode && (
              <div>
                <h2 id="scope-builder-title" className="ds-question-title">
                  Review your scoped brief.
                </h2>
                <p className="ds-question-helper">
                  Confirm your selections below and send directly to Centillion principals.
                </p>

                <ol className="ds-clean-summary" aria-label="Scope summary">
                  <li>
                    <span className="ds-clean-summary-num">001 / Edition</span>
                    <div className="ds-clean-summary-val">
                      {edition} — {scale.name} ({scale.topology})
                    </div>
                  </li>
                  <li>
                    <span className="ds-clean-summary-num">002 / Industry</span>
                    <div className="ds-clean-summary-val">
                      {scope.name}
                      {useCase ? ` · ${useCase.name}` : ''}
                    </div>
                  </li>
                  <li>
                    <span className="ds-clean-summary-num">003 / Offerings</span>
                    <div className="ds-clean-summary-val">
                      {selected.length
                        ? selected.map((p) => p.title).join(' · ')
                        : 'No offering selected'}
                    </div>
                  </li>
                  <li>
                    <span className="ds-clean-summary-num">004 / Priorities</span>
                    <div className="ds-clean-summary-val">
                      {selectedPriorities.length
                        ? selectedPriorities.map((p, idx) => `${idx + 1}. ${p.title}`).join(' · ')
                        : 'Standard production governance'}
                    </div>
                  </li>
                </ol>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    data-ds
                    data-magnetic
                    data-cursor="OPEN"
                    className="ds-btn-primary text-base py-4 px-8"
                    disabled={!selected.length}
                    onClick={handleSendBrief}
                  >
                    <RollText text="Send brief" />
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    data-ds
                    data-cursor="OPEN"
                    className="ds-btn-secondary text-sm py-3.5 px-5"
                    disabled={!selected.length}
                    onClick={copyBrief}
                  >
                    {copiedBrief === brief ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <RollText text={copiedBrief === brief ? 'Copied brief' : 'Copy brief'} />
                  </button>

                  <button
                    type="button"
                    data-ds
                    data-cursor="OPEN"
                    className="ds-btn-secondary text-sm py-3.5 px-5"
                    disabled={!selected.length}
                    onClick={exportBrief}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <RollText text="Export .txt" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && submittedCode && (
              <div className="ds-confirmation-panel" role="status" aria-live="polite">
                <svg
                  viewBox="0 0 64 64"
                  className="ds-confirmation-check"
                  aria-hidden="true"
                >
                  <motion.circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <motion.path
                    d="M20 33 L28 41 L45 23"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.35, delay: reduced ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                  />
                </svg>

                <h2 className="ds-question-title mt-6">Brief received</h2>
                <p className="ds-question-helper">
                  Reference number <strong>{submittedCode}</strong> prepared for {contact.email}.
                  Use copy or export below for internal sharing.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={mailto}
                    data-ds
                    data-magnetic
                    data-cursor="OPEN"
                    className="ds-btn-primary text-sm py-3 px-6"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <RollText text="Dispatch via email" />
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    data-ds
                    data-magnetic
                    className="ds-btn-secondary text-sm py-3 px-5"
                    onClick={copyBrief}
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <RollText text={copiedBrief === brief ? 'Copied brief' : 'Copy brief'} />
                  </button>

                  <button
                    type="button"
                    data-ds
                    data-magnetic
                    className="ds-btn-secondary text-sm py-3 px-5"
                    onClick={exportBrief}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <RollText text="Export .txt" />
                  </button>

                  <button
                    type="button"
                    data-ds
                    className="ds-btn-ghost text-sm"
                    onClick={() => {
                      setSubmittedCode(null);
                      setStep(0);
                    }}
                  >
                    <RollText text="Edit scope" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Footer Controls + Single Clean Hint Line */}
        <div className="ds-scope-footer">
          <div className="flex items-center gap-3">
            {step > 0 && (
              <button
                type="button"
                data-ds
                className="ds-btn-secondary text-sm py-2.5 px-5"
                onClick={() => {
                  setSubmittedCode(null);
                  setStep(step - 1);
                }}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <RollText text="Back" />
              </button>
            )}
          </div>

          <p className="ds-scope-hint">
            Enter next · Backspace back · 1 to 6 select
          </p>

          <div>
            {step < 3 && (
              <button
                type="button"
                data-ds
                data-magnetic
                className="ds-btn-primary text-sm py-3 px-6"
                onClick={() => setStep(step + 1)}
              >
                <RollText text="Continue" />
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
