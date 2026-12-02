import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { siteData } from '../data/siteData';
import { Crosshair } from './Crosshair';
import { ScrambleText } from './ScrambleText';

interface SplitMenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOffering: (offeringId: string) => void;
}

const MENU_TITLES: Record<string, string> = {
  '01': '01 // FOUNDRY & AIP DEPLOYMENT',
  '02': '02 // DATA & AI STRATEGY',
  '03': '03 // PLATFORM ENABLEMENT',
  '04': '04 // PLATFORM GOVERNANCE',
};

/**
 * Full-screen monochrome split overlay menu.
 * Left: Centillion's 4 numbered offerings from siteData.projects.
 * Right: Animated SVG architectural flow preview for the hovered offering.
 */
export const SplitMenuOverlay: React.FC<SplitMenuOverlayProps> = ({
  isOpen,
  onClose,
  onSelectOffering,
}) => {
  const [hoveredId, setHoveredId] = useState<string>(siteData.projects[0]?.id ?? '01');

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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Centillion Offerings Navigation Overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--mono-bg)] text-[var(--mono-text)]"
        >
          {/* Top Overlay Bar */}
          <div className="flex items-center justify-between border-b border-[var(--mono-border)] px-4 py-3 sm:px-8">
            <div className="flex items-center gap-3 font-mono text-xs tracking-[0.14em]">
              <span className="inline-block h-2 w-2 bg-[var(--mono-text)]" />
              <span className="font-semibold">{siteData.profile.name}</span>
              <span className="hidden text-[var(--mono-text-muted)] sm:inline">
                // {siteData.profile.roleTag}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="inline-flex cursor-pointer items-center gap-2 border border-[var(--mono-border-strong)] bg-[var(--mono-bg)] px-3 py-1 font-mono text-[11px] tracking-[0.12em] text-[var(--mono-text)] transition-colors hover:bg-[var(--mono-invert-bg)] hover:text-[var(--mono-invert-text)]"
            >
              <span>[ <ScrambleText text="CLOSE" /> ]</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Full-Screen 50/50 Split Body */}
          <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
            {/* LEFT PANE: 4 Numbered Offerings */}
            <div className="flex flex-col justify-between border-b border-[var(--mono-border)] lg:col-span-6 lg:border-r lg:border-b-0">
              <div className="divide-y divide-[var(--mono-border)]">
                <div className="px-6 py-4 font-mono text-[10px] tracking-[0.16em] text-[var(--mono-text-muted)] sm:px-10">
                  OPERATIONAL OFFERINGS INDEX // SELECT MODULE
                </div>

                {siteData.projects.map((offering) => {
                  const isHovered = offering.id === activeOffering.id;
                  const menuTitle =
                    MENU_TITLES[offering.id] ?? `${offering.id} // ${offering.title.toUpperCase()}`;

                  return (
                    <button
                      key={offering.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(offering.id)}
                      onFocus={() => setHoveredId(offering.id)}
                      onClick={() => handleChooseOffering(offering.id)}
                      className={`group flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-left transition-colors ${
                        isHovered
                          ? 'bg-[var(--mono-invert-bg)] text-[var(--mono-invert-text)]'
                          : 'bg-[var(--mono-bg)] text-[var(--mono-text)] hover:bg-[var(--mono-surface)]'
                      }`}
                    >
                      <div>
                        <div
                          className={`font-mono text-[10px] tracking-[0.14em] ${
                            isHovered ? 'text-[var(--mono-invert-text)]' : 'text-[var(--mono-text-muted)]'
                          }`}
                        >
                          {offering.category} // {offering.status}
                        </div>
                        <div className="font-mono text-[11px] tracking-[0.14em]">
                          <ScrambleText text={menuTitle} />
                        </div>
                      </div>
                      <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  );
                })}
              </div>

              {/* Direct Section Links + Executive Email Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--mono-border)] px-6 py-5 font-mono text-[11px] tracking-[0.12em] sm:px-10">
                <div className="flex flex-wrap gap-4">
                  {siteData.nav.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={onClose}
                      className="text-[var(--mono-text-muted)] transition-colors hover:text-[var(--mono-text)]"
                    >
                      <ScrambleText text={item.label} />
                    </a>
                  ))}
                  <a
                    href="#contact"
                    onClick={onClose}
                    className="text-[var(--mono-text)] underline underline-offset-4"
                  >
                    <ScrambleText text={siteData.contact.heading} />
                  </a>
                </div>
                <span className="text-[var(--mono-text-muted)]">{siteData.contact.email}</span>
              </div>
            </div>

            {/* RIGHT PANE: Animated SVG Architectural Flow Preview */}
            <div className="relative flex flex-col justify-between bg-arch-grid p-6 sm:p-10 lg:col-span-6">
              <Crosshair className="absolute top-3 left-3" />
              <Crosshair className="absolute top-3 right-3" />
              <Crosshair className="absolute bottom-3 left-3" />
              <Crosshair className="absolute bottom-3 right-3" />

              <div>
                <div className="flex items-center justify-between border-b border-[var(--mono-border)] pb-3 font-mono text-[10px] tracking-[0.16em] text-[var(--mono-text-muted)]">
                  <span>ARCHITECTURAL FLOW PREVIEW // {activeOffering.code}</span>
                  <span className="text-[var(--mono-text)]">{activeOffering.status}</span>
                </div>

                <motion.div
                  key={activeOffering.id}
                  initial={{ opacity: 0.35, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="mt-6"
                >
                  <h3 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--mono-text)] sm:text-3xl">
                    {activeOffering.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--mono-text-secondary)]">
                    {activeOffering.description}
                  </p>

                  {/* Animated 4-Stage SVG Architectural Topology */}
                  <div className="mt-8 border border-[var(--mono-border-strong)] bg-[var(--mono-bg)] p-5">
                    <div className="mb-4 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-[var(--mono-text-muted)]">
                      <span>EXECUTION TOPOLOGY</span>
                      <span>LIVE TELEMETRY STREAM</span>
                    </div>

                    <svg
                      viewBox="0 0 640 210"
                      className="h-auto w-full"
                      role="img"
                      aria-label={`Architectural flow diagram for ${activeOffering.title}`}
                    >
                      {/* Connecting animated bus lines between the 4 nodes */}
                      {[0, 1, 2].map((idx) => {
                        const x1 = 132 + idx * 160;
                        const x2 = 172 + idx * 160;
                        return (
                          <g key={`edge-${idx}`}>
                            <line
                              x1={x1}
                              y1="105"
                              x2={x2}
                              y2="105"
                              stroke="var(--mono-border-strong)"
                              strokeWidth="1.5"
                              className="animate-data-flow-dash"
                            />
                            <circle r="3" cy="105" fill="var(--mono-text)">
                              <animate
                                attributeName="cx"
                                values={`${x1};${x2}`}
                                dur="1.4s"
                                begin={`${idx * 0.25}s`}
                                repeatCount="indefinite"
                              />
                            </circle>
                          </g>
                        );
                      })}

                      {/* Outer feedback / telemetry return arc */}
                      <path
                        d="M 556 64 L 556 26 L 76 26 L 76 64"
                        fill="none"
                        stroke="var(--mono-border-strong)"
                        strokeWidth="1"
                        className="animate-data-flow-dash"
                      />
                      <rect width="6" height="6" fill="var(--mono-text)">
                        <animateMotion
                          dur="3.6s"
                          repeatCount="indefinite"
                          path="M 556 64 L 556 26 L 76 26 L 76 64"
                        />
                      </rect>

                      {/* 4 Stage Nodes */}
                      {activeOffering.architectureFlow.map((stageName, idx) => {
                        const boxX = 12 + idx * 160;
                        const words = stageName.split(' ');
                        const line1 = words[0] ?? stageName;
                        const line2 = words.slice(1).join(' ');
                        return (
                          <g key={stageName}>
                            <rect
                              x={boxX}
                              y="64"
                              width="120"
                              height="82"
                              fill="var(--mono-bg)"
                              stroke="var(--mono-text)"
                              strokeWidth="1.2"
                            />
                            <rect
                              x={boxX}
                              y="64"
                              width="120"
                              height="18"
                              fill="var(--mono-invert-bg)"
                            />
                            <text
                              x={boxX + 8}
                              y="76"
                              fill="var(--mono-invert-text)"
                              fontSize="9"
                              fontFamily="IBM Plex Mono, monospace"
                              fontWeight="600"
                              letterSpacing="1.2"
                            >
                              STAGE 0{idx + 1}
                            </text>
                            <text
                              x={boxX + 60}
                              y="108"
                              textAnchor="middle"
                              fill="var(--mono-text)"
                              fontSize="10.5"
                              fontFamily="IBM Plex Mono, monospace"
                              fontWeight="600"
                            >
                              {line1}
                            </text>
                            {line2 && (
                              <text
                                x={boxX + 60}
                                y="124"
                                textAnchor="middle"
                                fill="var(--mono-text-muted)"
                                fontSize="9.5"
                                fontFamily="IBM Plex Mono, monospace"
                              >
                                {line2}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      <text
                        x="320"
                        y="18"
                        textAnchor="middle"
                        fill="var(--mono-text-muted)"
                        fontSize="8.5"
                        fontFamily="IBM Plex Mono, monospace"
                        letterSpacing="1.5"
                      >
                        CONTINUOUS FEEDBACK &amp; PRODUCTION OWNERSHIP LOOP
                      </text>
                    </svg>
                  </div>
                </motion.div>
              </div>

              {/* Deliverable Capabilities */}
              <div className="mt-6 border-t border-[var(--mono-border)] pt-4">
                <div className="mb-2 font-mono text-[9px] tracking-[0.14em] text-[var(--mono-text-muted)]">
                  CORE ARCHITECTURE DELIVERABLES
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeOffering.tech.map((item) => (
                    <span
                      key={item}
                      className="border border-[var(--mono-border-strong)] bg-[var(--mono-bg)] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-[var(--mono-text)]"
                    >
                      {item.toUpperCase()}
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
