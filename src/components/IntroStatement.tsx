import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { gsap } from '../scrollMotion';
import { siteData } from '../data/siteData';
import { PuzzleAssemble, type PuzzlePiece } from './PuzzleAssemble';

const MANIFESTO_TOKENS = [
  { text: 'Centillion', paren: false },
  { text: 'designs,', paren: false },
  { text: 'builds,', paren: false },
  { text: 'and', paren: false },
  { text: 'deploys', paren: false },
  { text: 'mission-critical', paren: false },
  { text: 'Data,', paren: false },
  { text: 'Cloud,', paren: false },
  { text: 'and', paren: false },
  { text: 'AI', paren: false },
  { text: 'architectures', paren: false },
  { text: '(in production)', paren: true },
  { text: 'across', paren: false },
  { text: 'Pharma,', paren: false },
  { text: 'BFSI,', paren: false },
  { text: 'and', paren: false },
  { text: 'SAP', paren: false },
  { text: 'ecosystems', paren: false },
  { text: '—', paren: false },
  { text: 'combining', paren: false },
  { text: 'deep engineering', paren: false, circle: true },
  { text: 'rigor', paren: false },
  { text: 'with', paren: false },
  { text: 'measurable', paren: false },
  { text: 'impact', paren: false },
  { text: 'and', paren: false },
  { text: '(long-term ownership).', paren: true },
] as const;

const STALL_LEDGER = [
  {
    day: 'Day 01',
    stage: 'Fragmented SAP & clinical data silos',
    hours: 14,
    cost: 8400,
    status: 'Manual extracts',
  },
  {
    day: 'Day 02',
    stage: 'Unresolved lineage & duplicate ontology joins',
    hours: 29,
    cost: 19600,
    status: 'Schema drift',
  },
  {
    day: 'Day 03',
    stage: 'Ungoverned RAG retrieval without RBAC trace',
    hours: 46,
    cost: 34200,
    status: 'Compliance hold',
  },
  {
    day: 'Day 04',
    stage: 'Unbounded Spark & GPU cluster compute spike',
    hours: 68,
    cost: 52800,
    status: 'FinOps overrun',
  },
  {
    day: 'Day 05',
    stage: 'Pilot stalls between lab and production gate',
    hours: 92,
    cost: 74500,
    status: 'Zero ownership',
  },
] as const;

export function IntroStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const statementWrapRef = useRef<HTMLDivElement>(null);
  const ledgerRef = useRef<HTMLDivElement>(null);
  const [ledgerProgress, setLedgerProgress] = useState(0);
  const [assembly, setAssembly] = useState(0);

  const pieces: PuzzlePiece[] = useMemo(
    () =>
      MANIFESTO_TOKENS.map((tok, idx) => ({
        id: `word-${idx}`,
        scatterX: ((idx % 2 === 0 ? -1 : 1) * (20 + ((idx * 19) % 48))),
        scatterY: ((idx % 3 === 0 ? -1 : 1) * (12 + ((idx * 13) % 34))),
        scatterRotate: ((idx % 2 === 0 ? -1 : 1) * (4 + ((idx * 5) % 12))),
        content: (
          <span
            data-intro-word
            className={`${tok.paren ? 'kw-paren' : ''} ${'circle' in tok && tok.circle ? 'kw-circle' : ''}`}
          >
            {tok.text}
          </span>
        ),
      })),
    [],
  );

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const wrap = statementWrapRef.current;
    const ledger = ledgerRef.current;
    if (!section || !wrap) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const words = Array.from(wrap.querySelectorAll<HTMLElement>('[data-intro-word]'));
      gsap.set(words, { color: '#D4D4D4' });

      const colorTween = gsap.to(words, {
        color: '#000000',
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 76%',
          end: 'bottom 46%',
          scrub: 0.35,
        },
      });

      const counterProxy = { p: 0 };
      let ledgerTween: gsap.core.Tween | undefined;
      if (ledger) {
        ledgerTween = gsap.to(counterProxy, {
          p: 1,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ledger,
            start: 'top 82%',
            once: true,
          },
          onUpdate: () => setLedgerProgress(counterProxy.p),
        });
      }

      return () => {
        colorTween.scrollTrigger?.kill();
        colorTween.kill();
        ledgerTween?.scrollTrigger?.kill();
        ledgerTween?.kill();
      };
    });

    media.add('(prefers-reduced-motion: reduce)', () => {
      setLedgerProgress(1);
      setAssembly(1);
    });

    return () => media.revert();
  }, []);

  const { projects, skills, contact } = siteData;
  const locked = assembly >= 0.9 || ledgerProgress >= 0.95;

  return (
    <section id="intro" ref={sectionRef} className="ds-intro pb-0" aria-label="Why Centillion">
      <div className="ds-container">
        <div className="ds-grid">
          <div className="ds-col-3">
            <span className="ds-type-micro block mb-2">WHY CENTILLION // MANIFESTO</span>
            <p className="text-xs font-mono opacity-75 m-0">
              Move cursor or scroll to snap scattered words into place.
            </p>
          </div>

          <div className="ds-col-9" ref={statementWrapRef}>
            <div className="ds-intro-statement">
              <PuzzleAssemble
                pieces={pieces}
                containerClassName="ds-intro-puzzle-words"
                onAssemblyChange={setAssembly}
              />
            </div>

            <div className="ds-intro-facts">
              <div>
                <span className="ds-intro-fact-label">Practice Scope</span>
                <span className="ds-intro-fact-value">
                  0{projects.length} End-to-End Practice Areas
                </span>
              </div>
              <div>
                <span className="ds-intro-fact-label">Technical Stack</span>
                <span className="ds-intro-fact-value">
                  0{skills.length} Architectural Domains
                </span>
              </div>
              <div>
                <span className="ds-intro-fact-label">Direct Channel</span>
                <a
                  href={`mailto:${contact.email}`}
                  data-ds
                  data-cursor="OPEN"
                  className="ds-intro-fact-value underline underline-offset-4"
                >
                  {contact.email}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Bleed Grid-Line Overlay + Top Fade: Where Enterprise AI Stalls */}
      <div className="ds-ledger-band" ref={ledgerRef}>
        <div className="ds-container relative z-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="ds-type-micro block mb-2">
                DIAGNOSTIC LEDGER · ILLUSTRATIVE BOTTLENECK MODEL
              </span>
              <h2 data-section-title className="ds-type-h3 m-0">
                Where enterprise AI <em className="kw-paren">(stalls)</em> before production
              </h2>
            </div>
            <span className="ds-sticker">DAY 01 → DAY 05 COST LEDGER</span>
          </div>

          <div className="ds-ledger-table" role="region" aria-label="Enterprise AI stall cost ledger">
            <div className="ds-ledger-row ds-ledger-row--head">
              <span>Timeline</span>
              <span>Architectural Friction</span>
              <span>Engineering Hours Lost</span>
              <span>Illustrative Spend</span>
            </div>

            {STALL_LEDGER.map((row) => (
              <div key={row.day} className="ds-ledger-row">
                <span className="font-mono text-xs font-semibold uppercase">{row.day}</span>
                <div>
                  <strong className="block text-sm font-medium">{row.stage}</strong>
                  <span className="font-mono text-[11px] opacity-70">{row.status}</span>
                </div>
                <span className="font-mono text-sm font-medium tabular-nums">
                  {Math.round(row.hours * ledgerProgress)} hrs
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums">
                  ${Math.round(row.cost * ledgerProgress).toLocaleString('en-US')}
                </span>
              </div>
            ))}

            <div className="ds-ledger-row ds-ledger-row--resolved">
              <span className="font-mono text-xs font-semibold uppercase">CENTILLION</span>
              <div>
                <strong className="block text-sm font-medium">
                  Governed Ontology + FinOps Guardrails in Production
                </strong>
                <span className="font-mono text-[11px] opacity-80">
                  Zero-trust RBAC · Replayable lineage · Internal handover
                </span>
              </div>
              <span className="font-mono text-sm font-medium">Auditable</span>
              <span className="font-mono text-sm font-semibold">Production ROI</span>
            </div>
          </div>

          {/* Ending: One Huge Statement Locks In */}
          <div className="ds-intro-lock-banner" data-locked={locked}>
            <div className="flex items-center gap-3">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <strong className="font-display text-xl sm:text-3xl font-medium tracking-[-0.03em]">
                One governed ontology. Zero stalled pilots. Full internal ownership.
              </strong>
            </div>
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase">
              {locked ? 'LOCKED // PRODUCTION STANDARD' : 'ASSEMBLING STANDARD'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
