import { bindSectionReveals } from './sectionReveals';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis: Lenis | undefined;

export function scrollToPosition(target: number | HTMLElement, onComplete?: () => void) {
  if (lenis) {
    lenis.scrollTo(target, { onComplete });
  } else {
    if (typeof target === 'number') window.scrollTo({ top: target });
    else target.scrollIntoView();
    onComplete?.();
  }
}

export function startScrollMotion(root: HTMLElement) {
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const instance = new Lenis({
      autoRaf: false,
      lerp: 0.09,
    });
    lenis = instance;
    // GSAP owns the only scroll clock. Lenis expects milliseconds.
    const tick = (time: number) => instance.raf(time * 1000);
    const offScroll = instance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchor = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || !root.contains(link) || link.target || link.hasAttribute('download') || link.hash.length < 2) return;
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      scrollToPosition(target, () => target.focus({ preventScroll: true }));
    };
    document.addEventListener('click', handleAnchor);

    const boot = root.querySelector<HTMLElement>('[data-boot]');
    let starting = !!boot && !location.hash && window.scrollY === 0 && !boot.hidden;
    let reveal: gsap.core.Tween | undefined;
    const headline = root.querySelector<HTMLElement>('[data-hero-headline]');
    const split = headline && SplitText.create(headline, {
      type: 'lines,words',
      mask: 'lines',
      autoSplit: true,
      onSplit: ({ lines }) => (reveal = gsap.from(lines, {
        paused: starting,
        yPercent: 112,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power4.out',
        clearProps: 'transform',
      })),
    });

    // Reveal the headline during the terminal fade. Any navigation input skips the intro.
    const intro = new AbortController();
    if (boot && starting) {
      const enter = () => {
        starting = false;
        reveal?.play();
      };
      const finish = () => {
        boot.hidden = true;
        intro.abort();
      };
      const sequence = gsap.timeline({ onComplete: finish })
        .from(boot.querySelectorAll('[data-boot-line]'), { opacity: 0, y: 3, duration: .12, stagger: .19 })
        .from(boot.querySelector('[data-boot-fill]'), { scaleX: 0, duration: .85, ease: 'power1.inOut' }, 0)
        .call(enter)
        .to(boot, { opacity: 0, duration: .32, ease: 'power2.out' });
      const skip = () => { sequence.pause(); enter(); finish(); };
      for (const type of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
        window.addEventListener(type, skip, { passive: true, signal: intro.signal });
      }
    } else if (boot) {
      boot.hidden = true;
    }

    const stopReveals = bindSectionReveals(root);
    const resetVelocity: Array<() => void> = [];

    root.querySelectorAll<HTMLElement>('[data-section-motion]').forEach((header) => {
      const track = header.querySelector<HTMLElement>('[data-section-track]');
      const label = track?.firstElementChild;
      const title = header.querySelector<HTMLElement>('[data-section-title]');
      if (!track || !label) return;

      const drift = gsap.quickTo(label, 'x', { duration: 0.4, ease: 'power3.out' });
      const reset = () => { drift(0); };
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
      if (title) {
        animation.fromTo(title,
          { y: isHero ? 0 : 16 },
          { y: isHero ? -12 : 0, ease: 'none' },
          0,
        );
      }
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

export { gsap, ScrollTrigger };
