import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Terminal } from 'lucide-react';
import { siteData } from '../data/siteData';
import { CentillionWrapped } from './CentillionWrapped';
import { WireframeGlobe } from './WireframeGlobe';
import { ScrambleText } from './ScrambleText';

interface HeroSectionProps {
  children: React.ReactNode;
  selectOffering: (id:string) => void;
}

/**
 * 01 // ARCHITECTURE HERO SECTION
 * Bound directly to siteData.profile, siteData.projects, and siteData.ontology.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  children, selectOffering,
}) => {
  const { profile, nav, projects, contact } = siteData;

  return (
    <section id="ontology">
      <div className="flagship-hero">
        <div data-section-motion="hero" className="section-motion hero-content">
          {/* Top Metadata Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--mono-border)] pb-3 font-mono text-[10px] tracking-[0.16em] text-[var(--mono-text-muted)]">
            <div data-section-track className="section-track">
              <span>{nav[0].label}</span>
            </div>
            <span>{profile.status}</span>
          </div>

          {/* Oversized Editorial Headline + Executive Summary */}
          <div className="hero-message">
            <div data-section-title>
              <h1 data-hero-headline className="hero-title font-medium leading-[0.94] tracking-[-0.04em]">
                {profile.headline}
              </h1>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="flex max-w-xl flex-col gap-5"
            >
              <p className="text-sm leading-relaxed text-[var(--mono-text-secondary)]">
                {profile.summary}
              </p>

              <div className="flex flex-wrap gap-3">
                <CentillionWrapped selectOffering={selectOffering} />
                <a
                  href="#systems"
                  className="inline-flex items-center gap-2 border border-[var(--mono-text)] bg-[var(--mono-invert-bg)] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--mono-invert-text)] transition-colors"
                >
                  <span><ScrambleText text={nav[1].label} /></span>
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </a>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 border border-[var(--mono-border-strong)] bg-[var(--mono-bg)] px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-[var(--mono-text)] transition-colors hover:border-[var(--mono-text)]"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span><ScrambleText text={contact.heading} /></span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="hero-globe"><WireframeGlobe /><span className="hero-grid-scan" aria-hidden="true" /></div>

        {/* Executive Telemetry Strip */}
        <div className="hero-kpis grid grid-cols-1 sm:grid-cols-3">
          <div className="border-b border-[var(--mono-border)] px-4 py-3 font-mono sm:border-r sm:border-b-0">
            <div className="text-[9px] tracking-[0.16em] text-[var(--mono-text-muted)]">
              ORGANIZATION
            </div>
            <div className="mt-1 text-xs font-medium tracking-[0.08em] text-[var(--mono-text)]">
              {profile.roleTag}
            </div>
          </div>
          <div className="border-b border-[var(--mono-border)] px-4 py-3 font-mono sm:border-r sm:border-b-0">
            <div className="text-[9px] tracking-[0.16em] text-[var(--mono-text-muted)]">
              CORE PRACTICE
            </div>
            <div className="mt-1 text-xs font-medium tracking-[0.08em] text-[var(--mono-text)]">
              0{projects.length} END-TO-END PRACTICE AREAS
            </div>
          </div>
          <div className="px-4 py-3 font-mono">
            <div className="text-[9px] tracking-[0.16em] text-[var(--mono-text-muted)]">
              ENGAGEMENT CHANNEL
            </div>
            <div className="mt-1 text-xs font-medium tracking-[0.08em] text-[var(--mono-text)]">
              {contact.email.toUpperCase()}
            </div>
          </div>
        </div>

      </div>
      {children}
    </section>
  );
};
