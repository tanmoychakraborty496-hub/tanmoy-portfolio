import { MediaView } from "@/components/ui/MediaView";
import type { CaseStudy } from "@/lib/content";

/**
 * A project's cover. Uses the cover media when there is one; otherwise a
 * typographic cover built from the project's own title, so
 * cards stay on-brand until real visuals are added in lib/content.ts.
 */
export function ProjectCover({
  cs,
  sizes,
  preload,
  hoverPlay,
}: {
  cs: Pick<CaseStudy, "cover" | "title">;
  sizes?: string;
  preload?: boolean;
  /** Video covers play on hover instead of autoplaying. */
  hoverPlay?: boolean;
}) {
  if (cs.cover)
    return <MediaView media={cs.cover} fill sizes={sizes} preload={preload} hoverPlay={hoverPlay} />;

  const [lead] = cs.title.split(" — ");
  return (
    <div aria-hidden className="absolute inset-0 isolate overflow-hidden bg-surface-elevated">
      <div className="absolute -right-[15%] -top-[30%] h-[110%] w-[70%] rounded-full bg-coral/20 blur-[90px]" />
      <div className="absolute -bottom-1/3 -left-[10%] h-[70%] w-[50%] rounded-full bg-coral-deep/25 blur-[100px]" />
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <span className="font-display text-stroke select-none whitespace-nowrap text-[clamp(3.25rem,8.5vw,8rem)] font-bold uppercase leading-[0.85]">
          {lead}
        </span>
      </div>
    </div>
  );
}
