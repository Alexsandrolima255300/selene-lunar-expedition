import {useEffect, useRef} from 'react';
import {intro, log} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp01, onScrollFrame, sectionProgress} from '../lib/scroll';

/**
 * Mission log as a reel of stills that slides sideways with the scroll;
 * the frame nearest the middle is in focus, the rest dimmed.
 */

const SECTION_VH = 320;

export function MissionLog() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const update = () => {
      const p = reduced ? 0.5 : sectionProgress(section);
      const maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
      track.style.transform = `translate3d(${-p * maxShift}px, 0, 0)`;

      // Focus = distance of each frame's centre from the viewport centre.
      const centre = window.innerWidth / 2;
      cards.current.forEach((card) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - centre) / window.innerWidth;
        const focus = clamp01(1 - dist * 1.6);
        card.style.opacity = String(0.35 + focus * 0.65);
        card.style.transform = `scale(${0.94 + focus * 0.06})`;
        const img = card.querySelector('img');
        if (img) img.style.filter = `saturate(${0.55 + focus * 0.45}) brightness(${0.75 + focus * 0.25})`;
      });
    };

    return onScrollFrame(update);
  }, [reduced]);

  return (
    <section ref={sectionRef} id="log" className="relative bg-void" style={{height: `${SECTION_VH}vh`}} aria-label="Mission log">
      <div className="h-screen-s sticky top-0 flex flex-col justify-start overflow-hidden pt-24 pb-6">
        <div className="px-4 sm:px-6 md:px-[3vw]">
          <p className="font-mono text-label text-earth uppercase">{intro.eyebrow}</p>
          <h2 className="mt-3 max-w-3xl font-display text-display text-white">{intro.heading}</h2>
          <p className="mt-4 max-w-xl text-body text-dust">{intro.body}</p>
        </div>

        <div ref={trackRef} className="mt-8 flex w-max items-stretch gap-5 pr-[8vw] pl-4 will-change-transform sm:pl-6 md:pl-[3vw]">
          {log.map((frame, i) => (
            <article
              key={frame.title}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className="w-[78vw] shrink-0 will-change-transform sm:w-[350px]"
            >
              <div className="overflow-hidden rounded-md border border-white/10">
                <img src={frame.image} alt={frame.title} className="aspect-[3/4] w-full object-cover" loading="lazy" />
              </div>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-label text-sunlit uppercase">{frame.tag}</span>
                <h3 className="font-display text-lg text-white">{frame.title}</h3>
              </div>
              <p className="mt-2 max-w-sm text-body text-dust">{frame.body}</p>
            </article>
          ))}
          <div className="flex w-[60vw] shrink-0 items-center justify-center sm:w-[320px]" aria-hidden="true">
            <p className="font-mono text-label text-dust uppercase">End of log — trajectory next</p>
          </div>
        </div>
      </div>
    </section>
  );
}
