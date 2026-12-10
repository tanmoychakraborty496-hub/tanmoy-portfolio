import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

type Achievement = { title: string; detail: string };

/** Numbered achievement rows: title left, detail right (stacked on mobile). */
export function AchievementList({ items, title = "Key achievements" }: { items: Achievement[]; title?: string }) {
  return (
    <div>
      <SectionLabel as="h3" className="mb-6">{title}</SectionLabel>
      <Reveal as="ol">
        {items.map((a, i) => (
          <li key={a.title} className="grid gap-3 py-6 md:grid-cols-12 md:gap-x-10 md:py-7">
            <p className="flex items-baseline gap-4 md:col-span-6">
              <span className="font-sans text-xs font-semibold tabular-nums text-coral">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-lg font-semibold leading-snug sm:text-xl">{a.title}</span>
            </p>
            <p className="max-w-[56ch] pl-9 text-sm leading-relaxed text-muted md:col-span-6 md:col-start-7 md:pl-0 md:text-base">
              {a.detail}
            </p>
          </li>
        ))}
      </Reveal>
    </div>
  );
}
