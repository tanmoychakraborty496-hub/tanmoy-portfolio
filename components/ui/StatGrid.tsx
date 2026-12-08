import { Reveal } from "@/components/ui/Reveal";

type Stat = { value: number; suffix: string; label: string };

/**
 * 2×2 statistics cards. Numbers carry `.stat-num` + `data-value` so a parent
 * can count them up; the server-rendered value is the final number, so the
 * figures are correct without JavaScript and with reduced motion.
 */
export function StatGrid({ stats, className = "" }: { stats: Stat[]; className?: string }) {
  return (
    <Reveal
      as="dl"
      className={`grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line ${className}`}
    >
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse justify-end gap-3 bg-surface p-5 sm:p-7 xl:p-8">
          <dt className="text-sm leading-snug text-muted">{s.label}</dt>
          <dd className="font-display text-[clamp(2.5rem,4.4vw,3.75rem)] font-semibold leading-none">
            <span className="stat-num tabular-nums" data-value={s.value}>
              {s.value}
            </span>
            <span className="text-coral">{s.suffix}</span>
          </dd>
        </div>
      ))}
    </Reveal>
  );
}
