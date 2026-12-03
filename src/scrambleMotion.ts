const SCRAMBLE_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function bindScramble(root: HTMLElement) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Map<HTMLElement, number>();

  const reset = (label: HTMLElement) => {
    const frame = running.get(label);
    if (frame !== undefined) cancelAnimationFrame(frame);
    running.delete(label);
    label.removeAttribute('data-decoding');
  };

  const decode = (label: HTMLElement) => {
    const text = label.firstElementChild?.textContent ?? '';
    const overlay = label.lastElementChild;
    if (!text || !overlay) return;
    reset(label);

    const start = performance.now();
    let frameIndex = -1;
    const update = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= 320 || !label.isConnected || reducedMotion.matches) {
        reset(label);
        return;
      }
      const step = Math.floor(elapsed / 27);
      if (step !== frameIndex) {
        frameIndex = step;
        const decoded = Math.floor(text.length * (elapsed / 320));
        overlay.textContent = Array.from(text, (character, index) =>
          index < decoded || !/[a-z0-9]/i.test(character)
            ? character
            : SCRAMBLE_CHARSET[Math.floor(Math.random() * SCRAMBLE_CHARSET.length)],
        ).join('');
        label.setAttribute('data-decoding', '');
      }
      running.set(label, requestAnimationFrame(update));
    };
    update(start);
  };

  const handleEnter = (event: PointerEvent | FocusEvent) => {
    if (reducedMotion.matches || ('pointerType' in event && event.pointerType === 'touch')) return;
    const target = event.target as Element;
    const directLabel = target.closest<HTMLElement>('[data-scramble-text]');
    const control = target.closest('a, button, summary');
    if (control && event.relatedTarget instanceof Node && control.contains(event.relatedTarget)) return;
    const label = directLabel ?? control?.querySelector<HTMLElement>('[data-scramble-text]');
    if (label) decode(label);
  };

  const reveal = (event: Event) => {
    const label = (event.target as Element).querySelector<HTMLElement>('[data-scramble-text]');
    if (label && !reducedMotion.matches) decode(label);
  };
  root.addEventListener('scramble:decode', reveal);
  root.addEventListener('pointerover', handleEnter);
  root.addEventListener('focusin', handleEnter);
  return () => {
    root.removeEventListener('scramble:decode', reveal);
    root.removeEventListener('pointerover', handleEnter);
    root.removeEventListener('focusin', handleEnter);
    running.forEach((_, label) => reset(label));
  };
}
