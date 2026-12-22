import {useEffect, useState, type FormEvent} from 'react';
import {missions, reserve} from '../content';

/** Waitlist with a ticking launch-window countdown beside the manifest form. */

function useCountdown(targetIso: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, new Date(targetIso).getTime() - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function Reserve() {
  const {days, hours, minutes, seconds} = useCountdown(reserve.window);
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  const cells: [string, string][] = [
    [String(days), 'days'],
    [pad(hours), 'hrs'],
    [pad(minutes), 'min'],
    [pad(seconds), 'sec'],
  ];

  return (
    <section id="reserve" className="bg-void-2 px-4 py-24 sm:px-6 md:px-[3vw]" aria-label="Reserve">
      <div className="grid gap-14 lg:grid-cols-2">
        <div data-reveal>
          <p className="font-mono text-label text-earth uppercase">{reserve.eyebrow}</p>
          <h2 className="mt-3 font-display text-display text-white">{reserve.heading}</h2>
          <p className="mt-4 max-w-md text-lead text-dust">{reserve.body}</p>

          <p className="mt-12 font-mono text-label text-dust uppercase">{reserve.windowLabel}</p>
          <div className="mt-3 flex gap-3" role="timer" aria-label={`Launch window in ${days} days, ${hours} hours, ${minutes} minutes`}>
            {cells.map(([value, label]) => (
              <div key={label} className="brackets min-w-20 px-3 py-3 text-center text-white">
                <span className="font-display text-2xl tabular-nums">{value}</span>
                <span className="mt-1 block font-mono text-label text-dust uppercase">{label}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 font-mono text-label text-dust uppercase">20 Jul 2031 · 20:17 UTC</p>
        </div>

        <div data-reveal>
          {sent ? (
            <div className="rounded-md border border-earth/40 bg-void p-8" role="status">
              <p className="font-display text-xl text-white">You’re on the manifest.</p>
              <p className="mt-3 text-body text-dust">
                Concept only — no seat was booked and nothing was charged. When the window opens, crew@selene.space
                writes first.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="rounded-md border border-white/10 bg-void p-8">
              <div className="flex flex-col gap-5">
                <label className="flex flex-col gap-2">
                  <span className="font-mono text-label text-dust uppercase">Full name</span>
                  <input
                    name="name"
                    required
                    autoComplete="name"
                    className="rounded-[4px] border border-white/15 bg-void-2 px-4 py-3 text-body text-white placeholder:text-dust/60"
                    placeholder="Your name on the manifest"
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <span className="font-mono text-label text-dust uppercase">Email</span>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="rounded-[4px] border border-white/15 bg-void-2 px-4 py-3 text-body text-white placeholder:text-dust/60"
                    placeholder="you@earth.example"
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <span className="font-mono text-label text-dust uppercase">Mission class</span>
                  <select
                    name="mission"
                    className="rounded-[4px] border border-white/15 bg-void-2 px-4 py-3 text-body text-white"
                    defaultValue="Lander"
                  >
                    {missions.items.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name} — {item.days} days
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="submit"
                  className="mt-2 rounded-[4px] bg-white px-4 py-3.5 font-mono text-label text-void uppercase transition-colors hover:bg-earth"
                >
                  Join the waitlist
                </button>
                <p className="text-center font-mono text-label text-dust uppercase">No payment · No commitment</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
