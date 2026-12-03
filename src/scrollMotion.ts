import { bindSectionReveals } from './sectionReveals';
import { MOTION_RULES } from './design/motion';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis: Lenis | undefined;
const INTRO_STORAGE_KEY = 'centillion_intro_seen';

export function scrollToPosition(target: number | HTMLElement, onComplete?: () => void) {
  if (lenis) {
    lenis.scrollTo(target, { offset: typeof target === 'number' ? 0 : -64, onComplete });
  } else {
    if (typeof target === 'number') window.scrollTo({ top: target });
    else target.scrollIntoView({ behavior: 'smooth' });
    onComplete?.();
  }
}

function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage restriction
  }
}

export function startScrollMotion(root: HTMLElement) {
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const instance = new Lenis({
      autoRaf: false,
      lerp: MOTION_RULES.lenis.lerp,
      smoothWheel: MOTION_RULES.lenis.smoothWheel,
    });
    lenis = instance;

    const tick = (time: number) => instance.raf(time * 1000);
    const offScroll = instance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchor = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (
        !link ||
        !root.contains(link) ||
        link.target ||
        link.hasAttribute('download') ||
        link.hash.length < 2
      ) {
        return;
      }
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      scrollToPosition(target, () => target.focus({ preventScroll: true }));
    };
    document.addEventListener('click', handleAnchor);

    const boot = root.querySelector<HTMLElement>('[data-boot]');
    const navWordmark = document.querySelector<HTMLElement>('[data-nav-wordmark]');
    let starting =
      Boolean(boot) &&
      !hasSeenIntro() &&
      !location.hash &&
      window.scrollY === 0 &&
      !boot!.hidden;

    let reveal: gsap.core.Tween | undefined;
    const headline = root.querySelector<HTMLElement>('[data-hero-headline]');

    const split =
      headline &&
      SplitText.create(headline, {
        type: 'lines,words',
        mask: 'lines',
        autoSplit: true,
        onSplit: ({ words }) =>
          (reveal = gsap.from(words, {
            paused: starting,
            yPercent: 112,
            duration: MOTION_RULES.gsap.revealDuration,
            stagger: MOTION_RULES.gsap.staggerWords,
            ease: MOTION_RULES.gsap.easeOut,
            clearProps: 'transform',
          })),
      });

    const intro = new AbortController();
    if (boot && starting) {
      const chars = boot.querySelectorAll<HTMLElement>('[data-boot-char]');
      const pctEl = boot.querySelector<HTMLElement>('[data-boot-pct]');
      const fillEl = boot.querySelector<HTMLElement>('[data-boot-fill]');
      const wordmarkEl = boot.querySelector<HTMLElement>('[data-boot-wordmark]');
      const backdropEl = boot.querySelector<HTMLElement>('[data-boot-backdrop]');
      const metaEls = boot.querySelectorAll<HTMLElement>('[data-boot-meta]');
      const counter = { value: 0 };

      if (navWordmark) navWordmark.style.opacity = '0';

      const enterHero = () => {
        starting = false;
        reveal?.play();
      };

      const finish = () => {
        if (navWordmark) navWordmark.style.opacity = '';
        boot.hidden = true;
        markIntroSeen();
        intro.abort();
      };

      const sequence = gsap
        .timeline({ onComplete: finish })
        .from(
          chars,
          {
            yPercent: 115,
            opacity: 0,
            duration: 0.6,
            stagger: 0.04,
            ease: 'power4.out',
          },
          0,
        )
        .to(
          counter,
          {
            value: 100,
            duration: 1.05,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (pctEl) pctEl.textContent = `${String(Math.round(counter.value)).padStart(3, '0')}%`;
            },
          },
          0.1,
        )
        .to(fillEl, { scaleX: 1, duration: 1.05, ease: 'power2.inOut' }, 0.1)
        .to(metaEls, { opacity: 0, duration: 0.25, ease: 'power2.out' }, 1.15)
        .add(() => {
          if (!wordmarkEl || !navWordmark) return;
          const src = wordmarkEl.getBoundingClientRect();
          const dst = navWordmark.getBoundingClientRect();
          const scale = dst.height / Math.max(1, src.height);
          const dx = dst.left - src.left;
          const dy = dst.top - src.top;

          gsap.to(wordmarkEl, {
            x: dx,
            y: dy,
            scale,
            duration: 0.72,
            ease: 'power4.inOut',
          });
        }, 1.15)
        .to(backdropEl, { opacity: 0, duration: 0.65, ease: 'power2.inOut' }, 1.25)
        .call(enterHero, undefined, 1.45);

      const skip = () => {
        sequence.kill();
        enterHero();
        finish();
      };
      for (const type of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
        window.addEventListener(type, skip, { passive: true, signal: intro.signal });
      }
    } else if (boot) {
      boot.hidden = true;
    }

    const stopReveals = bindSectionReveals(root);
    const resetVelocity: Array<() => void> = [];
    const titleSplits: Array<{ revert: () => void }> = [];

    // Item 15: SplitText entrance + marker/outline draw on every [data-section-title]
    root.querySelectorAll<HTMLElement>('[data-section-title]').forEach((title, idx) => {
      const marker = title.querySelector<HTMLElement>('.kw-marker');
      const circle = title.querySelector<HTMLElement>('.kw-circle');
      if (marker) marker.style.setProperty('--kw-scale', '0');
      if (circle) {
        circle.style.setProperty('--kw-circle-scale', '0.72');
        circle.style.setProperty('--kw-circle-opacity', '0');
      }

      const titleSplit = SplitText.create(title, {
        type: 'lines,words',
        mask: 'lines',
        autoSplit: true,
        onSplit: ({ words }) => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: title,
              start: 'top 88%',
              once: true,
            },
          });
          tl.from(words, {
            yPercent: 108,
            rotate: idx % 2 === 0 ? 1.5 : -1.5,
            duration: 0.78,
            stagger: 0.036 + (idx % 3) * 0.008,
            ease: 'power4.out',
            clearProps: 'transform',
          });
          if (marker) {
            tl.to(marker, { '--kw-scale': 1, duration: 0.55, ease: 'power3.out' }, '-=0.35');
          }
          if (circle) {
            tl.to(
              circle,
              {
                '--kw-circle-scale': 1,
                '--kw-circle-opacity': 1,
                duration: 0.55,
                ease: 'back.out(1.7)',
              },
              '-=0.35',
            );
          }
          return tl;
        },
      });
      titleSplits.push(titleSplit);
    });

    root.querySelectorAll<HTMLElement>('[data-section-motion]').forEach((header) => {
      const track = header.querySelector<HTMLElement>('[data-section-track]');
      const label = track?.firstElementChild;
      if (!track || !label) return;

      const drift = gsap.quickTo(label, 'x', { duration: 0.4, ease: 'power3.out' });
      const reset = () => {
        drift(0);
      };
      resetVelocity.push(reset);
      const isHero = header.dataset.sectionMotion === 'hero';

      const animation = gsap.timeline({
        scrollTrigger: {
          trigger: header,
          start: isHero ? 'top 15%' : 'top 96%',
          end: isHero ? 'bottom top' : 'top 16%',
          scrub: 0.3,
          onUpdate: (trigger) => {
            if (trigger.isActive) drift(gsap.utils.clamp(-14, 14, trigger.getVelocity() / 110));
          },
          onLeave: reset,
          onLeaveBack: reset,
        },
      });

      animation.fromTo(track, { x: 0 }, { x: isHero ? 30 : 46, ease: 'none' });
    });

    const resetTracks = () => resetVelocity.forEach((reset) => reset());
    ScrollTrigger.addEventListener('scrollEnd', resetTracks);
    const refresh = () => ScrollTrigger.refresh();
    document.fonts.addEventListener('loadingdone', refresh);
    ScrollTrigger.refresh();

    return () => {
      document.removeEventListener('click', handleAnchor);
      document.fonts.removeEventListener('loadingdone', refresh);
      ScrollTrigger.removeEventListener('scrollEnd', resetTracks);
      intro.abort();
      stopReveals();
      titleSplits.forEach((s) => s.revert());
      split?.revert();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      offScroll();
      instance.destroy();
      lenis = undefined;
    };
  });

  media.add('(prefers-reduced-motion: reduce)', () => {
    const boot = root.querySelector<HTMLElement>('[data-boot]');
    if (boot) boot.hidden = true;
  });

  return () => media.revert();
}

export { gsap, ScrollTrigger, SplitText };
