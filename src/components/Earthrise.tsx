import {useEffect, useRef} from 'react';
import {hero} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {easeInOut, easeOutCubic, onScrollFrame, sectionProgress, window01} from '../lib/scroll';

/**
 * The hero is six layers cut from one render, stacked and pinned, each
 * moved at its own rate by the scroll. The dust clears first; only then
 * does the Earth start to rise.
 */

const LAYERS = ['sky', 'earth', 'moonscape', 'ground', 'astronaut', 'frame'] as const;
type Layer = (typeof LAYERS)[number];

/** Section height in vh: dust, then rise, then a held beat. */
const SECTION_VH = 340;

function LayerImg({name, refCb}: {name: Layer; refCb: (el: HTMLImageElement | null) => void}) {
  return (
    <picture className="absolute inset-0 block h-full w-full" aria-hidden="true">
      <source media="(min-width: 768px)" srcSet={`/layers/d/${name}.webp`} />
      <img
        ref={refCb}
        src={`/layers/m/${name}.webp`}
        alt=""
        draggable={false}
        className="h-full w-full object-cover object-[62%_center] will-change-transform md:object-center"
      />
    </picture>
  );
}

export function Earthrise() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const layers = useRef<Partial<Record<Layer, HTMLImageElement>>>({});
  const veilRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const elevRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Cosmic dust: a fixed field of motes, drawn with alpha = veil.
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    let motes: {x: number; y: number; r: number; a: number}[] = [];
    const seedDust = () => {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      motes = Array.from({length: 420}, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.6 + Math.random() * 2.4,
        a: 0.25 + Math.random() * 0.75,
      }));
    };
    seedDust();
    window.addEventListener('resize', seedDust);

    const setLayer = (name: Layer, transform: string) => {
      const el = layers.current[name];
      if (el) el.style.transform = transform;
    };

    const update = () => {
      const p = reduced ? 1 : sectionProgress(section);

      // 0 → 0.30: the dust clears. 0.32 → 0.88: the Earth rises.
      const dust = 1 - easeOutCubic(window01(p, 0, 0.3));
      const rise = easeInOut(window01(p, 0.32, 0.88));
      const settle = easeOutCubic(window01(p, 0.3, 1));

      // Earth starts sunk behind the horizon and climbs out of it.
      setLayer('earth', `translate3d(0, ${(1 - rise) * 34}%, 0)`);
      setLayer('sky', `scale(${1.06 - settle * 0.06})`);
      setLayer('moonscape', `translate3d(0, ${settle * 1.6}%, 0) scale(${1.04 - settle * 0.02})`);
      setLayer('ground', `translate3d(0, ${settle * 3.2}%, 0) scale(${1.05 - settle * 0.03})`);
      setLayer('astronaut', `translate3d(0, ${settle * 2.2}%, 0) scale(${1.03 - settle * 0.015})`);
      setLayer('frame', `scale(${1.1 - settle * 0.1})`);

      if (veilRef.current) {
        veilRef.current.style.opacity = String(dust * 0.82);
        veilRef.current.style.backdropFilter = dust > 0.02 ? `blur(${(dust * 14).toFixed(1)}px)` : 'none';
      }
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (dust > 0.01) {
          ctx.fillStyle = '#c9ccd3';
          for (const m of motes) {
            ctx.globalAlpha = m.a * dust * 0.8;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      // Title arrives with the Earth, then holds.
      const titleIn = easeOutCubic(window01(p, 0.42, 0.8));
      if (titleRef.current) {
        titleRef.current.style.opacity = String(titleIn);
        titleRef.current.style.transform = `translate3d(0, ${(1 - titleIn) * 36}px, 0)`;
        titleRef.current.style.letterSpacing = `${0.34 - titleIn * 0.1}em`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(1 - window01(p, 0.02, 0.16));
      }

      // Telemetry corners: mission clock + Earth elevation.
      if (clockRef.current) {
        const totalSec = Math.floor(p * 4 * 24 * 3600 + 9 * 60);
        const d = Math.floor(totalSec / 86400);
        const h = Math.floor((totalSec % 86400) / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        const pad = (n: number) => String(n).padStart(2, '0');
        clockRef.current.textContent = `T+${d}d ${pad(h)}:${pad(m)}:${pad(s)}`;
      }
      if (elevRef.current) {
        const deg = -6 + rise * 21;
        elevRef.current.textContent = `EARTH EL ${deg >= 0 ? '+' : ''}${deg.toFixed(1)}°`;
      }
    };

    const off = onScrollFrame(update);
    return () => {
      off();
      window.removeEventListener('resize', seedDust);
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} id="top" className="relative" style={{height: `${SECTION_VH}vh`}} aria-label="Earthrise">
      <div className="h-screen-s sticky top-0 overflow-hidden bg-void">
        {LAYERS.map((name) => (
          <LayerImg
            key={name}
            name={name}
            refCb={(el) => {
              if (el) layers.current[name] = el;
            }}
          />
        ))}

        {/* Dust veil */}
        <div ref={veilRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-void/70" />
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

        {/* Title */}
        <div className="absolute inset-x-0 top-[16%] flex flex-col items-center px-4 text-center text-white">
          <p className="font-mono text-label text-white/70 uppercase">{hero.kicker}</p>
          <div ref={titleRef} className="mt-3 opacity-0 will-change-transform">
            <h1 className="font-display text-hero">{hero.title}</h1>
          </div>
          <p className="mt-4 font-mono text-label text-white/60 uppercase">{hero.site}</p>
        </div>

        {/* Telemetry corners */}
        <div className="brackets absolute bottom-5 left-4 px-3 py-2 font-mono text-label text-white/80 uppercase sm:left-6 md:left-[3vw]">
          <span ref={clockRef}>T+0d 00:09:00</span>
        </div>
        <div className="brackets absolute right-4 bottom-5 px-3 py-2 font-mono text-label text-white/80 uppercase sm:right-6 md:right-[3vw]">
          <span ref={elevRef}>EARTH EL −6.0°</span>
        </div>

        {/* Scroll hint */}
        <div ref={hintRef} className="absolute inset-x-0 bottom-16 flex flex-col items-center gap-2 text-white">
          <span className="font-mono text-label uppercase">Scroll to clear the dust</span>
          <span aria-hidden="true" className="block h-8 w-px bg-gradient-to-b from-white/80 to-transparent" />
        </div>
      </div>
    </section>
  );
}
