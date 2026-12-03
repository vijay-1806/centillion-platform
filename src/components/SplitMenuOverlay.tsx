import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { siteData } from '../data/siteData';
import { SECTION_WAYPOINTS } from '../design/tokens';
import { MOTION_RULES } from '../design/motion';
import { scrollToPosition } from '../scrollMotion';
import { RollText } from './RollText';

interface SplitMenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOffering: (offeringId: string) => void;
}

export const SplitMenuOverlay: React.FC<SplitMenuOverlayProps> = ({
  isOpen,
  onClose,
  onSelectOffering,
}) => {
  const [hoveredId, setHoveredId] = useState<string>(siteData.projects[0]?.id ?? '01');
  const reduced = Boolean(useReducedMotion());

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const activeOffering =
    siteData.projects.find((p) => p.id === hoveredId) ?? siteData.projects[0];

  const handleChooseOffering = (id: string) => {
    onClose();
    requestAnimationFrame(() => onSelectOffering(id));
  };

  const handleJump = (id: string) => {
    onClose();
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) scrollToPosition(target);
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Centillion Navigation Menu"
          initial={reduced ? false : { clipPath: 'inset(0 0 100% 0)', opacity: 0.92 }}
          animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
          exit={reduced ? undefined : { clipPath: 'inset(100% 0 0% 0)', opacity: 0.96 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--ds-bg)] text-[var(--ds-ink)]"
        >
          {/* Top Overlay Bar */}
          <div className="flex items-center justify-between border-b border-[var(--ds-border)] px-5 py-4 sm:px-10">
            <div className="flex items-center gap-3 font-mono text-xs tracking-[0.14em] uppercase">
              <span className="ds-status-dot" aria-hidden="true" />
              <span className="font-semibold">{siteData.profile.name}</span>
              <span className="hidden opacity-60 sm:inline">// INDEX</span>
            </div>

            <button
              type="button"
              data-ds
              data-magnetic
              data-cursor="OPEN"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="ds-btn-secondary py-2 px-4"
            >
              <RollText text="Close" />
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Full-Screen Split Body */}
          <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
            {/* LEFT PANE: Staggered Offering Rows + Rolling Section Links */}
            <div className="flex flex-col justify-between border-b border-[var(--ds-border)] lg:col-span-6 lg:border-r lg:border-b-0">
              <div className="divide-y divide-[var(--ds-border)]">
                <div className="px-6 py-4 font-mono text-[11px] tracking-[0.16em] uppercase opacity-70 sm:px-10">
                  &#123;01—04&#125; // Practice Offerings
                </div>

                {siteData.projects.map((offering, idx) => {
                  const isHovered = offering.id === activeOffering.id;
                  return (
                    <motion.button
                      key={offering.id}
                      type="button"
                      data-ds
                      data-cursor="OPEN"
                      initial={reduced ? false : { opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: reduced ? 0 : idx * 0.055,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onMouseEnter={() => setHoveredId(offering.id)}
                      onFocus={() => setHoveredId(offering.id)}
                      onClick={() => handleChooseOffering(offering.id)}
                      className={`group flex w-full cursor-pointer items-center justify-between px-6 py-5 sm:px-10 text-left transition-colors ${
                        isHovered
                          ? 'bg-[var(--ds-ink)] text-[var(--ds-ink-inverted)]'
                          : 'bg-[var(--ds-bg)] text-[var(--ds-ink)]'
                      }`}
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="font-mono text-xs shrink-0">&#123;0{idx + 1}&#125;</span>
                        <div className="min-w-0">
                          <span className="block font-mono text-[10px] tracking-[0.14em] uppercase opacity-75 mb-1">
                            {offering.category}
                          </span>
                          <span className="block font-display text-lg sm:text-2xl font-medium tracking-[-0.02em]">
                            <RollText text={offering.title} />
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight className="h-5 w-5 shrink-0 ml-3" aria-hidden="true" />
                    </motion.button>
                  );
                })}
              </div>

              {/* Section Waypoints + Contact */}
              <div className="border-t border-[var(--ds-border)] px-6 py-6 sm:px-10 bg-[var(--ds-surface)]">
                <span className="block font-mono text-[10px] tracking-[0.14em] uppercase opacity-60 mb-3">
                  Jump to architecture band
                </span>
                <div className="flex flex-wrap gap-x-5 gap-y-3 mb-4">
                  {SECTION_WAYPOINTS.map((wp, idx) => (
                    <motion.a
                      key={wp.id}
                      href={`#${wp.id}`}
                      data-ds
                      data-cursor="OPEN"
                      initial={reduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: reduced ? 0 : 0.14 + idx * 0.03 }}
                      className="font-mono text-xs tracking-[0.1em] uppercase hover:underline underline-offset-4"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJump(wp.id);
                      }}
                    >
                      <RollText text={`{${wp.index}} ${wp.short}`} />
                    </motion.a>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--ds-border)] font-mono text-[11px] opacity-75">
                  <span>{siteData.contact.email}</span>
                  <span>ESC · CURTAIN CLOSE</span>
                </div>
              </div>
            </div>

            {/* RIGHT PANE: Hover Preview + Animated SVG Flow */}
            <div className="relative flex flex-col justify-between bg-[var(--ds-surface)] p-6 sm:p-10 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--ds-border)] pb-3 font-mono text-[11px] tracking-[0.14em] uppercase">
                  <span>HOVER PREVIEW // &#123;{activeOffering.id}&#125;</span>
                  <span>{activeOffering.status}</span>
                </div>

                <motion.div
                  key={activeOffering.id}
                  initial={reduced ? false : { opacity: 0.4, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={MOTION_RULES.spring.gentle}
                  className="mt-6"
                >
                  <h3 className="ds-type-h3 mb-3">{activeOffering.title}</h3>
                  <p className="ds-type-body max-w-xl mb-6">{activeOffering.description}</p>

                  <div className="border border-[var(--ds-ink)] rounded-[var(--ds-radius-md)] bg-[var(--ds-bg)] p-5">
                    <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase opacity-75">
                      <span>Execution Topology</span>
                      <span>Reference Design</span>
                    </div>

                    <svg
                      viewBox="0 0 640 160"
                      className="h-auto w-full"
                      role="img"
                      aria-label={`Architectural flow diagram for ${activeOffering.title}`}
                    >
                      {[0, 1, 2].map((idx) => {
                        const x1 = 132 + idx * 160;
                        const x2 = 172 + idx * 160;
                        return (
                          <g key={`edge-${idx}`}>
                            <line
                              x1={x1}
                              y1="80"
                              x2={x2}
                              y2="80"
                              stroke="#000000"
                              strokeWidth="1.5"
                              strokeDasharray="4 4"
                            />
                            {!reduced && (
                              <circle r="3" cy="80" fill="#000000">
                                <animate
                                  attributeName="cx"
                                  values={`${x1};${x2}`}
                                  dur="1.4s"
                                  begin={`${idx * 0.25}s`}
                                  repeatCount="indefinite"
                                />
                              </circle>
                            )}
                          </g>
                        );
                      })}

                      {activeOffering.architectureFlow.map((stageName, idx) => {
                        const boxX = 12 + idx * 160;
                        const words = stageName.split(' ');
                        return (
                          <g key={stageName}>
                            <rect
                              x={boxX}
                              y="44"
                              width="120"
                              height="72"
                              rx="6"
                              fill="#FFFFFF"
                              stroke="#000000"
                              strokeWidth="1.4"
                            />
                            <text
                              x={boxX + 60}
                              y="76"
                              textAnchor="middle"
                              fill="#000000"
                              fontSize="10"
                              fontFamily="JetBrains Mono, monospace"
                              fontWeight="600"
                            >
                              {words[0]}
                            </text>
                            <text
                              x={boxX + 60}
                              y="94"
                              textAnchor="middle"
                              fill="#525252"
                              fontSize="9"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {words.slice(1).join(' ')}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </motion.div>
              </div>

              <div className="mt-6 border-t border-[var(--ds-border)] pt-4">
                <span className="ds-type-micro block mb-2">Core Deliverables</span>
                <div className="flex flex-wrap gap-2">
                  {activeOffering.tech.map((item) => (
                    <span key={item} className="ds-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
