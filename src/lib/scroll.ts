import Lenis from 'lenis';

/**
 * One rAF loop runs the page. Lenis advances first, then every
 * scroll-driven component reads its own position and writes styles
 * directly — nothing goes through React state while scrolling.
 */

type FrameCallback = () => void;

const subscribers = new Set<FrameCallback>();
let lenis: Lenis | null = null;
let rafId = 0;
let running = false;

/** Register a per-frame scroll reader. Returns an unsubscribe function. */
export function onScrollFrame(cb: FrameCallback): () => void {
  subscribers.add(cb);
  cb();
  return () => {
    subscribers.delete(cb);
  };
}

/** Progress of a pinned section: 0 when its top hits the viewport top,
 *  1 when its bottom reaches the viewport bottom. */
export function sectionProgress(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const total = el.offsetHeight - window.innerHeight;
  if (total <= 0) return rect.top <= 0 ? 1 : 0;
  return clamp01(-rect.top / total);
}

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/** Map progress p from window [a, b] onto [0, 1], clamped. */
export function window01(p: number, a: number, b: number): number {
  return clamp01((p - a) / (b - a));
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function scrollToHash(hash: string) {
  const target = hash === '#top' ? 0 : document.querySelector(hash);
  if (target === null) return;
  if (lenis) {
    lenis.scrollTo(target as HTMLElement | number, {duration: 1.6});
  } else if (typeof target === 'number') {
    window.scrollTo({top: 0, behavior: 'smooth'});
  } else {
    (target as HTMLElement).scrollIntoView({behavior: 'smooth'});
  }
}

export function startScroll(reduced: boolean): () => void {
  if (running) return () => {};
  running = true;

  if (!reduced) {
    lenis = new Lenis({lerp: 0.09, wheelMultiplier: 1});
  }

  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((cb) => cb());
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  // Reveal-on-enter for static sections.
  const reveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          reveal.unobserve(entry.target);
        }
      });
    },
    {threshold: 0.18},
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

  return () => {
    cancelAnimationFrame(rafId);
    reveal.disconnect();
    lenis?.destroy();
    lenis = null;
    running = false;
  };
}
