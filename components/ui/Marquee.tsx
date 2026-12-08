/** Infinite text band with coral separators. Pure CSS animation. */
export function Marquee({ items, duration = 40 }: { items: string[]; duration?: number }) {
  const row = (
    <span className="flex shrink-0 items-center">
      {items.map((t) => (
        <span key={t} className="flex items-center">
          <span className="font-display px-8 text-[clamp(2rem,5vw,4.5rem)] font-semibold uppercase leading-none">
            {t}
          </span>
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
            <path d="M14 0 17 11 28 14 17 17 14 28 11 17 0 14 11 11Z" fill="var(--color-coral)" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className="relative -rotate-2 overflow-hidden border-y border-line bg-surface py-6 sm:py-8" aria-hidden>
      <div className="marquee-track flex w-max" style={{ ["--marquee-duration" as string]: `${duration}s` }}>
        {row}
        {row}
      </div>
    </div>
  );
}
