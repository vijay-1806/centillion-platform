import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { AIPScenarioSimulator } from './AIPScenarioSimulator';
import { ArrowUpRight } from 'lucide-react';
import { siteData } from '../data/siteData';
import { OfferingBlueprint } from './OfferingBlueprint';
import { ScrambleText } from './ScrambleText';
import { gsap, ScrollTrigger, scrollToPosition } from '../scrollMotion';

interface SystemsSectionProps {
  ref: Ref<OfferingNavigation>;
}

export interface OfferingNavigation {
  goToOffering: (id: string, after?: () => void) => void;
}

const { projects, profile, nav, contact } = siteData;

export function SystemsSection({ ref }: SystemsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const track = trackRef.current!;
    const stage = stageRef.current!;
    const spacer = spacerRef.current!;
    const progress = progressRef.current!;
    const panels = stage.querySelectorAll<HTMLElement>('[data-offering-panel]');
    const media = gsap.matchMedia();

    media.add('(min-height: 640px) and (prefers-reduced-motion: no-preference)', () => {
      const content = stage.firstElementChild!;
      let story: gsap.Context | undefined;

      const removeStory = () => {
        story?.revert();
        story = undefined;
        triggerRef.current = null;
        delete stage.dataset.scrollStory;
      };

      const syncLayout = () => {
        const wasPinned = Boolean(story);
        stage.dataset.scrollStory = '';
        if (stage.offsetHeight > window.innerHeight + 1) {
          removeStory();
        } else if (!story) {
          story = gsap.context(() => {
            gsap.set(panels, { autoAlpha: 0, y: 10 });
            gsap.set(panels[0], { autoAlpha: 1, y: 0 });
            gsap.set(progress, { scaleX: 0 });

            let currentIndex = -1;
            const timeline = gsap.timeline({ paused: true });

            timeline.to(progress, { scaleX: 1, duration: projects.length, ease: 'none' }, 0);
            for (let index = 1; index < panels.length; index++) {
              const start = index - 0.22;
              timeline
                .to(panels[index - 1], { autoAlpha: 0, y: -10, duration: 0.44, ease: 'none' }, start)
                .to(panels[index], { autoAlpha: 1, y: 0, duration: 0.44, ease: 'none' }, start);
            }

            timeline.eventCallback('onUpdate', () => {
              const index = Math.min(projects.length - 1, Math.floor(timeline.time()));
              if (index === currentIndex) return;
              currentIndex = index;
              setActiveIndex(index);
            });

            triggerRef.current = ScrollTrigger.create({
              animation: timeline,
              trigger: track,
              start: 'top top',
              end: () => '+=' + spacer.offsetHeight,
              scrub: 0.35,
            });
            if (!triggerRef.current.progress) setActiveIndex(0);
          }, stage);
        }
        if (wasPinned !== Boolean(story)) ScrollTrigger.refresh(true);
      };

      syncLayout();
      const observer = new ResizeObserver(syncLayout);
      observer.observe(content);
      window.addEventListener('resize', syncLayout);

      return () => {
        observer.disconnect();
        window.removeEventListener('resize', syncLayout);
        removeStory();
      };
    });

    return () => media.revert();
  }, []);

  function selectOffering(index: number, fromNavigation = false, after?: () => void) {
    const trigger = triggerRef.current;
    if (trigger) {
      // Target the middle of the chapter, clear of either crossfade.
      const chapter = (index + 0.5) / projects.length;
      scrollToPosition(trigger.start + (trigger.end - trigger.start) * chapter, after);
    } else {
      setActiveIndex(index);
      if (fromNavigation && stageRef.current) scrollToPosition(stageRef.current, after);
    }
  }

  useImperativeHandle(ref, () => ({
    goToOffering(id, after) {
      const index = projects.findIndex((project) => project.id === id);
      if (index >= 0) selectOffering(index, true, after);
    },
  }));

  return (
    <section id="systems" className="border-b border-[var(--mono-border)]">
      <div className="w-full section-inset">
        <div data-section-motion className="section-motion mb-2 flex flex-col justify-between gap-4 border-b border-[var(--mono-border)] pb-6 md:flex-row md:items-end">
          <div>
            <div data-section-track className="section-track">
              <span>{nav[1].label} // {profile.name}</span>
            </div>
            <h2 data-section-title className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
              END-TO-END PLATFORM OFFERINGS
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--mono-text-secondary)]">
            {profile.summary}
          </p>
        </div>
      </div>

      <div ref={trackRef} className="offering-track">
        <div ref={stageRef} className="offering-stage sticky top-0">
          <div className="offering-layout w-full">
            <div aria-label="Select an offering" role="group" className="grid grid-cols-2 lg:grid-cols-4">
              {projects.map((project, index) => (
                <button
                  key={project.id}
                  type="button"
                  aria-pressed={index === activeIndex}
                  onClick={() => selectOffering(index)}
                  className="offering-selector border-r border-b border-[var(--mono-border-strong)] px-3 py-1.5 text-left"
                >
                  <span className="block font-mono text-[9px] tracking-[0.14em]">{project.code}</span>
                  <span className="block text-[11px]">
                    <ScrambleText text={project.title} />
                  </span>
                </button>
              ))}
            </div>
            <div className="offering-progress" aria-hidden="true">
              <div ref={progressRef} />
            </div>

            <div className="offering-panel-stack grid">
              {projects.map((project, index) => (
                <article
                  key={project.id}
                  data-offering-panel
                  data-active={index === activeIndex}
                  aria-hidden={index !== activeIndex}
                  inert={index !== activeIndex}
                  className="offering-panel grid lg:grid-cols-2"
                >
                  <div className="offering-thesis">
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[var(--mono-text-muted)]">
                      {project.category} / {project.status}
                    </p>
                    <h3 className="offering-title">
                      {project.title}
                    </h3>
                    <p className="offering-summary">
                      {project.description}
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-5">
                      {project.tech.map((capability) => (
                        <li key={capability} className="border border-[var(--mono-border)] px-2 py-1 font-mono text-[9px] tracking-[0.08em] sm:text-[10px]">
                          {capability.toUpperCase()}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <OfferingBlueprint project={project} />
                </article>
              ))}
            </div>

            <div className="offering-footer flex justify-end">
              <a href="#contact" className="inline-flex items-center gap-1.5 border border-[var(--mono-border-strong)] px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] transition-colors hover:bg-[var(--mono-invert-bg)] hover:text-[var(--mono-invert-text)]">
                <ScrambleText text={contact.heading} />
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
        <div ref={spacerRef} className="offering-scroll-space" aria-hidden="true" />
      </div>

      <div className="w-full">
        <AIPScenarioSimulator />
      </div>
    </section>
  );
}
