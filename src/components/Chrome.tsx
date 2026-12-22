import {useState, type MouseEvent} from 'react';
import {brand, nav} from '../content';
import {scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToHash(hash);
}

/** A crescent: the mark. */
function Crescent({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M15.5 3.2A9 9 0 1 0 20.8 16 7.2 7.2 0 0 1 15.5 3.2Z" fill="currentColor" />
    </svg>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 text-white">
      <div className="flex items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5 md:px-[3vw]">
        <a href="#top" onClick={(e) => go(e)} className="flex items-center gap-2.5" aria-label={`${brand.name} — back to top`}>
          <Crescent className="size-5" />
          <span className="font-display text-[0.9375rem] tracking-[0.36em]">{brand.wordmark}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => go(e)} className="font-mono text-label text-white/75 uppercase transition-colors hover:text-white">
              {item.label}
            </a>
          ))}
          <a href="#reserve" onClick={(e) => go(e)} className="rounded-[4px] bg-white px-4 py-2.5 font-mono text-label text-void uppercase transition-colors hover:bg-earth hover:text-void">
            Reserve
          </a>
        </nav>
        <button
          type="button"
          className="font-mono text-label uppercase md:hidden"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="mx-4 mt-3 rounded-md border border-white/15 bg-void/90 p-4 backdrop-blur md:hidden">
          <ul className="flex flex-col gap-3">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => go(e, () => setOpen(false))}
                  className="font-mono text-label text-white/85 uppercase"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-void px-4 py-14 sm:px-6 md:px-[3vw]">
      <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <Crescent className="size-6" />
            <span className="font-display text-lg tracking-[0.36em]">{brand.wordmark}</span>
          </div>
          <p className="mt-4 max-w-sm text-body text-dust">
            A concept for lunar expeditions. Names, dates and missions on this page are illustrative — no seat is
            actually for sale, yet.
          </p>
        </div>
        <div className="flex flex-col gap-3 font-mono text-label uppercase">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => go(e)} className="text-white/70 transition-colors hover:text-white">
              {item.label}
            </a>
          ))}
          <a href={`mailto:${brand.email}`} className="text-earth transition-colors hover:text-white">
            {brand.email}
          </a>
        </div>
      </div>
      <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-white/10 pt-5 font-mono text-label text-dust uppercase">
        <span>Mare Tranquillitatis · 0.67°N 23.47°E</span>
        <span>Earthrise, every orbit</span>
      </div>
    </footer>
  );
}
