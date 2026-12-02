import React from 'react';
import { useInspector } from './inspectorActions';
import { siteData } from '../data/siteData';
import { Crosshair } from './Crosshair';

/**
 * 03 // GOVERNANCE & SCALE INDEX
 * Unified 2-column architectural grid bound directly to siteData.skills and siteData.credentials.
 */
export const IndexSection: React.FC = () => {
  const inspect = useInspector();
  const { skills, credentials, nav, profile } = siteData;

  return (
    <section
      id="index"
      className="border-b border-[var(--mono-border)]"
    >
      <div className="w-full">
        {/* Section Header */}
        <div data-section-motion className="section-motion section-inset flex flex-col justify-between gap-4 border-b border-[var(--mono-border)] pb-6 md:flex-row md:items-end">
          <div>
            <div data-section-track className="section-track">
              <span>{nav[2].label} // {profile.name}</span>
            </div>
            <h2 data-section-title className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[var(--mono-text)] sm:text-5xl">
              CAPABILITIES &amp; EXECUTION PRINCIPLES
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--mono-text-secondary)]">
            {profile.roleTag} — {profile.status}
          </p>
        </div>

        {/* Unified 2-Column Architectural Grid */}
        <div className="bg-[var(--mono-bg)]">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* COLUMN A: CAPABILITY MATRIX (siteData.skills) */}
            <div className="border-b border-[var(--mono-border)] lg:border-r lg:border-b-0">
              <div className="border-b border-[var(--mono-border)] px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--mono-text)]">
                A // ENTERPRISE CAPABILITIES
              </div>

              <div className="divide-y divide-[var(--mono-border)]">
                {skills.map((group) => (
                  <div key={group.domain} className="capability-group">
                    <div className="px-6 py-3 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[var(--mono-text-muted)]">
                      <span>{group.domain}</span>
                      <span>0{group.items.length} MODULES</span>
                    </div>

                    <div className="capability-matrix">
                      {group.items.map((item) => (
                        <button
                          key={item}
                          id={'capability-' + item}
                          className="capability-cell"
                          onClick={() => inspect({ title: item, fields: {
                            domain: group.domain, impact: siteData.capabilityImpact[item as keyof typeof siteData.capabilityImpact],
                          } })}
                        >
                          <strong>{item}</strong>
                          <span>{siteData.capabilityImpact[item as keyof typeof siteData.capabilityImpact]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* COLUMN B: EXECUTION PRINCIPLES (siteData.credentials) */}
            <div className="relative flex flex-col justify-between">
              <Crosshair className="absolute -top-[6px] -left-[4px] hidden bg-[var(--mono-bg)] lg:inline" />
              <div>
                <div className="border-b border-[var(--mono-border)] px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--mono-text)]">
                  B // OPERATING MANDATE &amp; STANDARDS
                </div>

                <div className="divide-y divide-[var(--mono-border)]">
                  {credentials.map((entry, idx) => {
                    const [titlePart, detailPart] = entry.split('//').map((s) => s.trim());
                    return (
                      <div key={entry} className="p-6">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[var(--mono-text-muted)]">
                          <span>STD-0{idx + 1}</span>
                          <span className="border border-[var(--mono-border-strong)] px-2 py-0.5 text-[9px] text-[var(--mono-text)]">
                            VERIFIED
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-mono text-sm font-semibold tracking-[0.06em] text-[var(--mono-text)]">
                          {titlePart}
                        </h3>
                        {detailPart && (
                          <p className="mt-2 text-sm leading-relaxed text-[var(--mono-text-secondary)]">
                            {detailPart}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[var(--mono-border)] bg-[var(--mono-surface)] px-6 py-4 font-mono text-[10px] tracking-[0.14em] text-[var(--mono-text-muted)]">
                {profile.name} // {profile.roleTag}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
