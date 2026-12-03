import { useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Flip } from 'gsap/Flip';
import { siteData } from '../data/siteData';
import { DeepScroll, type DeepScrollLayer } from './DeepScroll';
import { OfferingBlueprint } from './OfferingBlueprint';
import { PuzzleAssemble, type PuzzlePiece } from './PuzzleAssemble';
import { RollText } from './RollText';
import { ScrambleText } from './ScrambleText';
import { SubOfferingDetail } from './SubOfferingDetail';
import { prefersReducedMotion, withViewTransition } from '../design/motion';
import { gsap, ScrollTrigger, scrollToPosition } from '../scrollMotion';
import './sections-core.css';

gsap.registerPlugin(Flip);

interface SystemsSectionProps {
  ref: Ref<OfferingNavigation>;
}

export interface OfferingNavigation {
  goToOffering: (id: string, after?: () => void) => void;
}

const { projects, contact, ontology, blueprintDeliverables } = siteData;

export function SystemsSection({ ref }: SystemsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [assembly, setAssembly] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const openOffering = (id: string) => {
    if (boardRef.current && !prefersReducedMotion()) {
      flipStateRef.current = Flip.getState(
        boardRef.current.querySelectorAll('[data-flip-id]'),
      );
    }
    withViewTransition(() => setExpandedId(id));
  };

  const closeOffering = () => {
    if (boardRef.current && !prefersReducedMotion()) {
      flipStateRef.current = Flip.getState(
        boardRef.current.querySelectorAll('[data-flip-id]'),
      );
    }
    withViewTransition(() => setExpandedId(null));
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.52,
      ease: 'power3.inOut',
      absolute: false,
      nested: true,
      scale: true,
      clearProps: 'width,height,top,left,transform',
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [expandedId]);

  useImperativeHandle(ref, () => ({
    goToOffering(id, after) {
      const target = document.getElementById('systems');
      if (target) {
        scrollToPosition(target, () => {
          openOffering(id);
          after?.();
        });
      } else {
        openOffering(id);
        after?.();
      }
    },
  }));

  const expandedIndex = projects.findIndex((p) => p.id === expandedId);
  const expandedProject = expandedIndex >= 0 ? projects[expandedIndex] : null;

  const puzzlePieces: PuzzlePiece[] = useMemo(
    () =>
      projects.map((project, idx) => ({
        id: project.id,
        scatterX: (idx % 2 === 0 ? -1 : 1) * (28 + idx * 10),
        scatterY: (idx < 2 ? -1 : 1) * (22 + idx * 8),
        scatterRotate: (idx % 2 === 0 ? -1 : 1) * (4 + idx * 1.5),
        content: (
          <button
            type="button"
            data-ds
            data-flip-id={`offering-${project.id}`}
            data-cursor="OPEN"
            className="ds-puzzle-tile w-full"
            onClick={() => openOffering(project.id)}
          >
            <div className="flex items-start justify-between gap-4 w-full">
              <span className="ds-offering-numeral">{project.id}</span>
              <span className="ds-offering-badge">{project.status}</span>
            </div>

            <div>
              <span className="ds-type-micro block mb-1">{project.category}</span>
              <h3 className="ds-type-h3 m-0 mb-2">{project.title}</h3>
              <p className="text-sm opacity-80 m-0 line-clamp-2">{project.description}</p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-current/15 w-full">
              <span className="ds-type-micro">
                {project.tech.slice(0, 2).join(' · ')}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs uppercase">
                Expand <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        ),
      })),
    [],
  );

  const subLayers: DeepScrollLayer[] = useMemo(() => {
    if (!expandedProject) return [];
    const deliverables =
      blueprintDeliverables[expandedProject.id as keyof typeof blueprintDeliverables] ?? [];
    return expandedProject.architectureFlow.map((stageName, i) => ({
      id: `${expandedProject.id}-sub-${i}`,
      label: stageName,
      content: (
        <SubOfferingDetail
          project={expandedProject}
          offeringIndex={expandedIndex}
          stageIndex={i}
          deliverable={deliverables[i] ?? stageName}
        />
      ),
    }));
  }, [expandedProject, expandedIndex]);

  return (
    <section id="systems" className="ds-section" aria-labelledby="systems-heading">
      <div className="ds-container" ref={boardRef}>
        <header data-section-motion className="ds-section-header">
          <div data-section-track className="ds-type-micro">
            <ScrambleText text="02 / 07 — PLATFORM OFFERINGS" />
          </div>

          <div className="ds-section-header-row">
            <h2 id="systems-heading" data-section-title className="ds-type-h2">
              Four practices built for <em className="kw-paren">(production)</em>{' '}
              <span className="kw-marker">scale.</span>
            </h2>

            <p className="ds-type-lead ds-section-sub">
              Snap the four practice tiles together, then click any piece to expand via Flip and dive
              through its sub-offerings.
            </p>
          </div>
        </header>

        {!expandedProject ? (
          <div>
            <PuzzleAssemble
              pieces={puzzlePieces}
              containerClassName="ds-offerings-puzzle-grid"
              onAssemblyChange={setAssembly}
            />
            <div className="mt-5 flex items-center justify-between font-mono text-xs">
              <span>
                PLATFORM STATE:{' '}
                <strong>
                  {assembly >= 0.9 ? 'UNIFIED PLATFORM ASSEMBLED' : 'SCATTERED MODULES'}
                </strong>
              </span>
              <span>CLICK ANY TILE TO EXPAND (FLIP)</span>
            </div>
          </div>
        ) : (
          <div
            data-flip-id={`offering-${expandedProject.id}`}
            className="ds-offering-expanded"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[var(--ds-border)]">
              <button
                type="button"
                data-ds
                data-magnetic
                className="ds-chip"
                onClick={closeOffering}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <RollText text="Re-assemble platform" />
              </button>

              <div className="flex flex-wrap gap-2">
                {projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-ds
                    className="ds-chip"
                    aria-pressed={p.id === expandedProject.id}
                    onClick={() => openOffering(p.id)}
                  >
                    {p.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="ds-offering-meta">
              <div className="flex items-center gap-4">
                <span className="ds-offering-numeral" aria-hidden="true">
                  {expandedProject.id}
                </span>
                <div>
                  <span className="ds-offering-badge mb-1">{expandedProject.status}</span>
                  <span className="ds-type-micro block">{expandedProject.category}</span>
                </div>
              </div>
              <span className="ds-type-micro">{expandedProject.code}</span>
            </div>

            <div className="ds-offering-body">
              <div>
                <h3 className="ds-offering-title">{expandedProject.title}</h3>
                <p className="ds-offering-desc">{expandedProject.description}</p>
                <ul className="ds-offering-tech" aria-label="Core capabilities">
                  {expandedProject.tech.map((capability) => (
                    <li key={capability}>{capability}</li>
                  ))}
                </ul>

                <div className="ds-offering-result">
                  <div>
                    <span className="ds-type-micro block mb-1">The result</span>
                    <strong className="font-display text-base font-medium">
                      {ontology[expandedIndex]?.action ?? expandedProject.status}
                    </strong>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(ontology[expandedIndex]?.metrics ?? []).map((m) => (
                      <span key={m} className="ds-sticker">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <a
                    href="#contact"
                    className="ds-btn-primary"
                    data-ds
                    data-magnetic
                    data-cursor="OPEN"
                    onClick={() => {
                      document
                        .getElementById('contact')
                        ?.dispatchEvent(
                          new CustomEvent('scope:add', { detail: expandedProject.id }),
                        );
                    }}
                  >
                    <RollText text={contact.heading} />
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    data-ds
                    className="ds-btn-ghost"
                    onClick={closeOffering}
                  >
                    Back to unified platform
                  </button>
                </div>
              </div>

              <OfferingBlueprint project={expandedProject} />
            </div>

            {/* Sub-offerings dive inside expanded detail via <DeepScroll> */}
            <div className="mt-10 pt-8 border-t border-[var(--ds-border)]">
              <span className="ds-type-micro block mb-4">
                SUB-OFFERINGS DIVE // SCROLL THROUGH STAGES 01–0{subLayers.length}
              </span>
              <DeepScroll
                key={expandedProject.id}
                layers={subLayers}
                scrollDistanceVh={180}
                closingContent={
                  <div className="flex flex-col items-start gap-4">
                    <span className="ds-sticker ds-sticker--inverted">
                      READY TO RE-ASSEMBLE
                    </span>
                    <h4 className="ds-type-h3 m-0">
                      All {subLayers.length} sub-stages integrate back into the core platform.
                    </h4>
                    <button
                      type="button"
                      data-ds
                      data-magnetic
                      className="ds-btn-primary"
                      onClick={closeOffering}
                    >
                      <RollText text="Collapse back to platform puzzle" />
                    </button>
                  </div>
                }
                ariaLabel="Sub-offerings depth dive"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
