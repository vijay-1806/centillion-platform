import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { siteData } from '../data/siteData';
import { gsap, ScrollTrigger } from '../scrollMotion';

const allTechnologies = siteData.skills.flatMap((group) => group.items.map((item) => item.name));

const quotes = siteData.credentials.map((entry, idx) => {
  const [title, statement] = entry.split(' // ');
  return {
    index: `0${idx + 1}`,
    title,
    statement,
    source: siteData.ontology[idx]?.object ?? siteData.profile.name,
  };
});

export function ProofStrip() {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const techTrackRef = useRef<HTMLDivElement>(null);
  const quoteTrackRef = useRef<HTMLDivElement>(null);

  const current = quotes[quoteIdx];
  const stepQuote = (delta: number) =>
    setQuoteIdx((i) => (i + delta + quotes.length) % quotes.length);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const techTrack = techTrackRef.current;
    const quoteTrack = quoteTrackRef.current;
    if (!root || !techTrack || !quoteTrack) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const techTween = gsap.to(techTrack, {
        xPercent: -50,
        duration: 34,
        ease: 'none',
        repeat: -1,
      });

      const quoteTween = gsap.fromTo(
        quoteTrack,
        { xPercent: -50 },
        {
          xPercent: 0,
          duration: 42,
          ease: 'none',
          repeat: -1,
        },
      );

      let resetTween: gsap.core.Tween | undefined;
      const velocityTrigger = ScrollTrigger.create({
        trigger: document.documentElement,
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const speedBoost = 1 + Math.min(3.5, Math.abs(self.getVelocity()) / 420);
          resetTween?.kill();
          techTween.timeScale(speedBoost);
          quoteTween.timeScale(speedBoost);
          resetTween = gsap.to([techTween, quoteTween], {
            timeScale: 1,
            duration: 0.75,
            ease: 'power2.out',
          });
        },
      });

      const pauseTech = () => techTween.pause();
      const playTech = () => techTween.play();
      const pauseQuote = () => quoteTween.pause();
      const playQuote = () => quoteTween.play();

      techTrack.addEventListener('pointerenter', pauseTech);
      techTrack.addEventListener('pointerleave', playTech);
      quoteTrack.addEventListener('pointerenter', pauseQuote);
      quoteTrack.addEventListener('pointerleave', playQuote);

      return () => {
        techTrack.removeEventListener('pointerenter', pauseTech);
        techTrack.removeEventListener('pointerleave', playTech);
        quoteTrack.removeEventListener('pointerenter', pauseQuote);
        quoteTrack.removeEventListener('pointerleave', playQuote);
        resetTween?.kill();
        velocityTrigger.kill();
        techTween.kill();
        quoteTween.kill();
      };
    });

    return () => media.revert();
  }, []);

  return (
    <section ref={rootRef} aria-label="Centillion technology stack and operating guarantees">
      <div className="ds-marquee-wrap" aria-label="Production technology ecosystem">
        <div ref={techTrackRef} className="ds-marquee-track">
          {[...allTechnologies, ...allTechnologies].map((tech, idx) => (
            <span key={`${tech}-${idx}`} className="ds-marquee-pill">
              <span className="ds-marquee-dot" aria-hidden="true" />
              <span>{tech}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="ds-quote-marquee-wrap" aria-hidden="true">
        <div ref={quoteTrackRef} className="ds-quote-marquee-track">
          {[...quotes, ...quotes].map((q, idx) => (
            <span key={`${q.index}-${idx}`} className="ds-quote-marquee-item">
              <span className="ds-type-micro">({q.index})</span>
              <span>“{q.statement}”</span>
              <span className="ds-type-micro">— {q.title}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="ds-quote-strip">
        <div className="ds-container">
          <div className="ds-grid items-center">
            <div className="ds-col-8">
              <div className="ds-quote-bar" aria-hidden="true" />
              <blockquote className="m-0">
                <p className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.15] m-0">
                  “{current.statement}.”
                </p>
              </blockquote>
              <p className="ds-type-micro mt-4 mb-0">
                {current.index} / 0{quotes.length} — {current.title} · {current.source}
              </p>
            </div>

            <div className="ds-col-4 flex sm:justify-end gap-2">
              <button
                type="button"
                data-ds
                data-magnetic
                className="ds-chip"
                aria-label="Previous operating guarantee"
                onClick={() => stepQuote(-1)}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                data-ds
                data-magnetic
                className="ds-chip"
                aria-label="Next operating guarantee"
                onClick={() => stepQuote(1)}
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
