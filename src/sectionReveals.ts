// Animate content inside each section with scroll-triggered clip-path & wipe reveals,
// leaving sticky containers alone. Elements stay readable on deep links and keyboard navigation.
export function bindSectionReveals(root: HTMLElement) {
  const clipStages = [
    '.ds-workbench-stage',
    '.ds-stress-stage',
    '.ds-deck-stage',
    '.book-stage-wrap',
    '.ds-agenda-card',
    '.ds-scope-card',
  ];

  const fadeGroups = [
    '.ds-intro-facts > div',
    '.ds-offerings-nav',
    '.ds-workbench-bar',
    '.ds-stress-chips',
    '.ds-vertical-tabs',
    '.ds-book-filters',
    '.ds-award-card',
    '.ds-guarantee-row',
    '.ds-testimonial-strip',
    '.ds-agenda-tabs',
    '.ds-stepper',
  ];

  const delays = new Map<Element, number>();
  const isClip = new Set<Element>();
  const running = new Set<Animation>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        observer.unobserve(element);
        if (element.contains(document.activeElement)) continue;

        const keyframes = isClip.has(element)
          ? [
              { opacity: 0.1, clipPath: 'inset(0 0 14% 0)', translate: '0 22px' },
              { opacity: 1, clipPath: 'inset(0 0 0% 0)', translate: '0 0' },
            ]
          : [
              { opacity: 0, translate: '0 18px' },
              { opacity: 1, translate: '0 0' },
            ];

        const animation = element.animate(keyframes, {
          duration: isClip.has(element) ? 680 : 520,
          delay: delays.get(element),
          easing: 'cubic-bezier(.16, 1, .3, 1)',
          fill: 'backwards',
        });
        running.add(animation);
        animation.onfinish = () => running.delete(animation);
      }
    },
    { rootMargin: '0px 0px -4% 0px' },
  );

  for (const selector of clipStages) {
    root.querySelectorAll(selector).forEach((element) => {
      isClip.add(element);
      delays.set(element, 40);
      observer.observe(element);
    });
  }

  for (const selector of fadeGroups) {
    root.querySelectorAll(selector).forEach((element, i) => {
      delays.set(element, (i % 4) * 60);
      observer.observe(element);
    });
  }

  return () => {
    observer.disconnect();
    running.forEach((animation) => animation.cancel());
  };
}
