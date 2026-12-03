import { useCallback, useEffect, useRef, useState } from 'react';
import { siteData } from '../data/siteData';
import { CapabilityBook, type CapabilityBookControls } from './CapabilityBook';
import { jumpTo, useInspector } from './inspectorActions';

const totalModules = siteData.skills.reduce((sum, group) => sum + group.items.length, 0);

export function IndexSection() {
  const inspect = useInspector();
  const bookRef = useRef<CapabilityBookControls>(null);
  const [activeDomainIndex, setActiveDomainIndex] = useState<number | null>(null);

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

  return (
    <section id="index" aria-labelledby="capabilities-title">
      <header data-section-motion className="section-motion section-inset border-b border-[var(--mono-border)]">
        <div data-section-track className="section-track">
          <span>{siteData.nav[3].label}</span>
        </div>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 id="capabilities-title" data-section-title className="text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
            CAPABILITIES &amp; EXECUTION PRINCIPLES
          </h2>
          <p className="max-w-md font-mono text-[11px] tracking-[0.12em] uppercase">
            {siteData.skills.length} ARCHITECTURAL DOMAINS // {totalModules} PRODUCTION CAPABILITIES
          </p>
        </div>
      </header>

      <div className="ops-toolbar" role="group" aria-label="Filter capability domains">
        <button
          id="capability-filter-all"
          type="button"
          aria-pressed={activeDomainIndex === null}
          onClick={() => bookRef.current?.flipToCover()}
        >
          All domains ({totalModules})
        </button>
        {siteData.skills.map((group, idx) => (
          <button
            key={group.domain}
            type="button"
            aria-pressed={activeDomainIndex === idx}
            onClick={() => bookRef.current?.flipToDomain(idx)}
          >
            {group.domain}
          </button>
        ))}
      </div>

      <CapabilityBook ref={bookRef} onDomainChange={handleDomainChange} />

      <section className="operating-principles-wrap" aria-labelledby="principles-heading">
        <div className="operating-principles-bar">
          <h3 id="principles-heading" className="eyebrow">
            Centillion // Operating principles
          </h3>
          <span className="eyebrow">{siteData.credentials.length} CORE GUARANTEES</span>
        </div>
        <div className="principles-portrait-grid">
          {siteData.credentials.map((entry, idx) => {
            const [heading, detail] = entry.split(' // ');
            return (
              <article key={entry} id={'principle-' + idx} className="principle-portrait-card">
                <div className="principle-portrait-top">
                  <span className="principle-index">PRINCIPLE // 0{idx + 1}</span>
                  <h4>{heading}</h4>
                </div>
                <p className="principle-portrait-body">{detail}</p>
                <div className="principle-portrait-foot">
                  <span className="eyebrow">PRODUCTION STANDARD</span>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() =>
                      inspect({
                        title: heading,
                        fields: {
                          principle_index: '0' + (idx + 1),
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
                    [ Spec ↗ ]
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}
