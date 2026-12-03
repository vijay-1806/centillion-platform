import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { jumpTo, useInspector } from './inspectorActions';
import { siteData } from '../data/siteData';

export function OfferingBlueprint({
  project,
}: {
  project: (typeof siteData.projects)[number];
}) {
  const inspect = useInspector();
  const reduced = Boolean(useReducedMotion());
  const deliverables: Record<string, string[]> = siteData.blueprintDeliverables;
  const [stage, setStage] = useState(0);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);

  const previewIndex = hoveredStage ?? stage;

  return (
    <div className="ds-blueprint-box">
      <div className="flex items-center justify-between gap-2">
        <h4 className="ds-type-micro">Execution Pipeline Accordion</h4>
        <span className="ds-type-micro">
          0{previewIndex + 1} / 0{project.architectureFlow.length}
        </span>
      </div>

      {/* Hover preview animation indicator */}
      <div className="ds-blueprint-flow-preview" aria-hidden="true">
        {project.architectureFlow.map((step, idx) => (
          <div
            key={step}
            className="ds-blueprint-flow-pip"
            data-active={idx <= previewIndex}
          />
        ))}
      </div>

      <ol className="ds-blueprint-list" aria-label="Architecture stages accordion">
        {project.architectureFlow.map((step, index) => {
          const isOpen = stage === index;
          return (
            <li
              key={step}
              className="ds-accordion-item"
              data-open={isOpen}
              onMouseEnter={() => setHoveredStage(index)}
              onMouseLeave={() => setHoveredStage(null)}
            >
              <button
                type="button"
                data-ds
                className="ds-accordion-trigger"
                aria-expanded={isOpen}
                onClick={() => setStage(index)}
              >
                <span>
                  0{index + 1} / {step}
                </span>
                {isOpen ? (
                  <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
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
                    <div className="ds-accordion-panel">
                      <span className="ds-type-micro block mb-1">Stage Deliverable</span>
                      <p className="text-sm leading-relaxed m-0 mb-3">
                        {deliverables[project.id]?.[index] ?? step}
                      </p>
                      <div className="ds-blueprint-actions">
                        <button
                          type="button"
                          data-ds
                          data-cursor="OPEN"
                          className="ds-btn-ghost"
                          onClick={() =>
                            inspect({
                              title: step,
                              fields: {
                                offering: project.title,
                                stage: index + 1,
                                deliverable: deliverables[project.id]?.[index],
                                milestone:
                                  project.architectureFlow[index + 1] ?? 'Production handoff',
                              },
                              action: {
                                label: siteData.ui.addToScope,
                                run: () => {
                                  document
                                    .getElementById('contact')
                                    ?.dispatchEvent(
                                      new CustomEvent('scope:add', { detail: project.id }),
                                    );
                                  jumpTo('contact');
                                },
                              },
                            })
                          }
                        >
                          <span>Inspect spec</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          data-ds
                          className="ds-chip"
                          onClick={() => {
                            document
                              .getElementById('contact')
                              ?.dispatchEvent(
                                new CustomEvent('scope:add', { detail: project.id }),
                              );
                            jumpTo('contact');
                          }}
                        >
                          + Add to scope
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
