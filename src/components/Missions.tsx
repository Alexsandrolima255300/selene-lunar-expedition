import {missions} from '../content';
import {scrollToHash} from '../lib/scroll';
import type {MouseEvent} from 'react';

/** Three mission classes, each card carrying its length as orbit rings. */

function OrbitRings({days, featured}: {days: number; featured?: boolean}) {
  const rings = Math.max(1, Math.ceil(days / 6));
  const size = 120;
  const centre = size / 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="size-28" role="img" aria-label={`${days} days, shown as ${rings} orbit rings`}>
      {Array.from({length: rings}, (_, i) => {
        const r = 14 + i * ((centre - 16) / Math.max(1, rings - 1 || 1));
        return (
          <g key={i}>
            <circle
              cx={centre}
              cy={centre}
              r={rings === 1 ? centre - 16 : r}
              fill="none"
              stroke={featured ? '#6fb6ff' : '#8b909b'}
              strokeOpacity={0.35 + (i / rings) * 0.55}
              strokeWidth="1.2"
            />
            <circle
              cx={centre + (rings === 1 ? centre - 16 : r) * Math.cos(i * 1.7)}
              cy={centre + (rings === 1 ? centre - 16 : r) * Math.sin(i * 1.7)}
              r="2.6"
              fill={featured ? '#f2e6c9' : '#c9ccd3'}
            />
          </g>
        );
      })}
      <circle cx={centre} cy={centre} r="5" fill="#9aa0ab" />
    </svg>
  );
}

export function Missions() {
  const goReserve = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToHash('#reserve');
  };

  return (
    <section id="missions" className="bg-void px-4 py-24 sm:px-6 md:px-[3vw]" aria-label="Missions">
      <p data-reveal className="font-mono text-label text-earth uppercase">
        {missions.eyebrow}
      </p>
      <div data-reveal className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-display text-white">{missions.heading}</h2>
        <p className="font-mono text-label text-dust uppercase">{missions.note}</p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {missions.items.map((item) => (
          <article
            key={item.name}
            data-reveal
            className={`flex flex-col rounded-md border p-7 ${
              item.featured ? 'border-earth/50 bg-void-2' : 'border-white/10 bg-white/[0.02]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-2xl text-white">{item.name}</h3>
                <p className="mt-2 font-mono text-label text-sunlit uppercase">{item.days} days</p>
              </div>
              <OrbitRings days={item.days} featured={item.featured} />
            </div>
            <ul className="mt-6 flex flex-col gap-2.5">
              {item.lines.map((line) => (
                <li key={line} className="flex gap-2.5 text-body text-regolith">
                  <span aria-hidden="true" className="mt-[0.55em] size-1 shrink-0 rounded-full bg-earth" />
                  {line}
                </li>
              ))}
            </ul>
            <a
              href="#reserve"
              onClick={goReserve}
              className={`mt-8 inline-block rounded-[4px] px-4 py-3 text-center font-mono text-label uppercase transition-colors ${
                item.featured
                  ? 'bg-white text-void hover:bg-earth'
                  : 'border border-white/25 text-white hover:border-earth hover:text-earth'
              }`}
            >
              {item.cta}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
