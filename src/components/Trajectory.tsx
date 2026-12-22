import {useEffect, useRef} from 'react';
import {trajectory} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp01, onScrollFrame, sectionProgress, window01} from '../lib/scroll';

/**
 * The trajectory is drawn, not animated on a timer. The section pins for
 * SECTION_VH and spends WINDOW of it inking the four legs in order; the
 * capsule and the distance counter are functions of the same progress.
 */

const SECTION_VH = 380;
const WINDOW: [number, number] = [0.08, 0.92];
const TOTAL_KM = 384400;

/** Four legs, Earth (left) → Moon (right), in drawing order. */
const LEG_PATHS = [
  // Parking orbit: two laps around Earth.
  'M 150 300 m -62 0 a 62 62 0 1 1 124 0 a 62 62 0 1 1 -124 0',
  // Trans-lunar injection + coast: the long sweep across.
  'M 212 268 C 380 120, 620 130, 762 236',
  // Lunar orbit insertion: capture loop around the Moon.
  'M 762 236 m -46 0 a 46 46 0 1 1 92 0 a 46 46 0 1 1 -92 0',
  // Descent: from orbit down to the surface.
  'M 800 272 C 812 330, 806 372, 792 408',
];

/** Share of the 384,400 km each leg accounts for; the coast carries it. */
const LEG_KM = [0.02, 0.94, 0.03, 0.01];

export function Trajectory() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const capsuleRef = useRef<SVGGElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const legRows = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const lengths = paths.current.map((path) => {
      if (!path) return 0;
      const len = path.getTotalLength();
      path.style.strokeDasharray = String(len);
      path.style.strokeDashoffset = String(len);
      return len;
    });

    const update = () => {
      const p = reduced ? 1 : sectionProgress(section);
      const draw = window01(p, WINDOW[0], WINDOW[1]);

      // Each leg gets an equal slice of the drawing window, in order.
      let km = 0;
      let capsulePoint: {x: number; y: number} | null = null;
      LEG_PATHS.forEach((_, i) => {
        const legP = clamp01(draw * LEG_PATHS.length - i);
        const path = paths.current[i];
        if (path && lengths[i] > 0) {
          path.style.strokeDashoffset = String(lengths[i] * (1 - legP));
          if (legP > 0 && legP < 1) capsulePoint = path.getPointAtLength(lengths[i] * legP);
          if (legP >= 1 && i === LEG_PATHS.length - 1) capsulePoint = path.getPointAtLength(lengths[i]);
        }
        km += LEG_KM[i] * legP;
        const row = legRows.current[i];
        if (row) {
          const active = legP > 0 && legP < 1;
          const done = legP >= 1;
          row.style.opacity = active || done ? '1' : '0.35';
          row.style.transform = active ? 'translate3d(6px, 0, 0)' : 'none';
        }
      });

      if (capsuleRef.current && capsulePoint) {
        const pt = capsulePoint as {x: number; y: number};
        capsuleRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        capsuleRef.current.style.opacity = draw > 0 ? '1' : '0';
      }
      if (counterRef.current) {
        counterRef.current.textContent = `${Math.round(km * TOTAL_KM).toLocaleString('en-US')} km`;
      }
    };

    return onScrollFrame(update);
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="trajectory"
      className="relative bg-void-2"
      style={{height: `${SECTION_VH}vh`}}
      aria-label="Trajectory"
    >
      <div className="h-screen-s sticky top-0 flex flex-col justify-center overflow-hidden px-4 py-10 sm:px-6 md:px-[3vw]">
        <p className="font-mono text-label text-earth uppercase">{trajectory.eyebrow}</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-2xl font-display text-display text-white">{trajectory.heading}</h2>
          <div className="brackets px-3 py-2 font-mono text-label text-white/85 uppercase">
            Distance flown&nbsp;<span ref={counterRef}>0 km</span>
          </div>
        </div>

        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_340px]">
          <svg viewBox="0 0 1000 560" className="w-full" role="img" aria-label="Flight path from Earth to the Moon">
            {/* Earth */}
            <circle cx="150" cy="300" r="34" fill="#1d4e89" />
            <circle cx="150" cy="300" r="34" fill="none" stroke="#6fb6ff" strokeOpacity="0.7" />
            <text x="150" y="372" textAnchor="middle" fill="#c9ccd3" fontFamily="IBM Plex Mono, monospace" fontSize="15" letterSpacing="3">
              EARTH
            </text>
            {/* Moon */}
            <circle cx="762" cy="236" r="24" fill="#9aa0ab" />
            <circle cx="754" cy="228" r="5" fill="#7c828d" />
            <circle cx="772" cy="246" r="4" fill="#7c828d" />
            <text x="762" y="172" textAnchor="middle" fill="#c9ccd3" fontFamily="IBM Plex Mono, monospace" fontSize="15" letterSpacing="3">
              MOON
            </text>
            <text x="792" y="448" textAnchor="middle" fill="#8b909b" fontFamily="IBM Plex Mono, monospace" fontSize="13" letterSpacing="2">
              TRANQUILLITY
            </text>
            {/* Faint full route, then the inked legs */}
            {LEG_PATHS.map((d) => (
              <path key={`ghost-${d}`} d={d} fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.5" strokeDasharray="3 6" />
            ))}
            {LEG_PATHS.map((d, i) => (
              <path
                key={d}
                ref={(el) => {
                  paths.current[i] = el;
                }}
                d={d}
                fill="none"
                stroke={i === 1 ? '#6fb6ff' : '#f2e6c9'}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ))}
            {/* Capsule */}
            <g ref={capsuleRef} style={{opacity: 0}}>
              <circle r="11" fill="#6fb6ff" opacity="0.25" />
              <circle r="4.5" fill="#ffffff" />
            </g>
          </svg>

          <ol className="flex flex-col gap-5">
            {trajectory.legs.map((leg, i) => (
              <li
                key={leg.title}
                ref={(el) => {
                  legRows.current[i] = el;
                }}
                className="border-l border-white/15 pl-4 transition-opacity duration-300 will-change-transform"
                style={{opacity: 0.35}}
              >
                <p className="font-mono text-label text-sunlit uppercase">{leg.day}</p>
                <h3 className="mt-1 font-display text-base text-white">{leg.title}</h3>
                <p className="mt-1 text-body text-dust">{leg.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
