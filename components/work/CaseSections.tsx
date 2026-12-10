import { MediaView } from "@/components/ui/MediaView";
import { Reveal } from "@/components/ui/Reveal";
import { formatPeriod } from "@/lib/dates";
import type { CaseSection, Media } from "@/lib/content";
import { SectionLabel } from "@/components/ui/SectionLabel";

/** Masonry gallery — keeps every image / video at its original aspect ratio. */
export function MediaMasonry({ media, label }: { media: Media[]; label: string }) {
  if (!media.length) return null;
  return (
    <div className="columns-1 gap-5 sm:columns-2 lg:columns-3" aria-label={label}>
      {media.map((m, i) => (
        <Reveal key={i} className="mb-5 break-inside-avoid" y={60}>
          <div className="overflow-hidden rounded-card border border-line bg-surface-elevated">
            <MediaView media={m} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/**
 * Even grid — 1 column on phones, 2 from tablet up; capped on desktop so a
 * vertical video fits the viewport. Same tiles and reveal as MediaMasonry.
 * `columns={1}`: a single centred column (e.g. one wide 16:9 video), full
 * width on phones and tablets, capped at 1024px on desktop.
 */
export function MediaGrid({
  media,
  label,
  columns = 2,
}: {
  media: Media[];
  label: string;
  columns?: 1 | 2;
}) {
  if (!media.length) return null;
  const single = columns === 1;
  return (
    <div
      className={
        single
          ? "grid grid-cols-1 gap-5 lg:mx-auto lg:max-w-5xl"
          : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mx-auto lg:max-w-4xl"
      }
      aria-label={label}
    >
      {media.map((m, i) => (
        <Reveal key={i} y={60}>
          <div className="overflow-hidden rounded-card border border-line bg-surface-elevated">
            <MediaView
              media={m}
              sizes={single ? "(max-width: 1024px) 100vw, 1024px" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 448px"}
            />
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/**
 * Sub-sections of a case study, each with its own mixed-media gallery.
 * Sections without media show their text only; in development a dashed
 * note marks where to add media (hidden in production).
 */
export function CaseSections({ sections }: { sections: CaseSection[] }) {
  if (!sections.length) return null;
  return (
    <div className="flex flex-col">
      {sections.map((sec) => (
        <section
          key={sec.id}
          id={sec.id}
          aria-labelledby={`${sec.id}-title`}
          className="scroll-mt-28 py-14 sm:py-20"
        >
          <Reveal className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div>
                {sec.kicker ? <SectionLabel className="mb-3">{sec.kicker}</SectionLabel> : null}
                <h2 id={`${sec.id}-title`} className="type-title">
                  {sec.title}
                </h2>
              </div>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-6 lg:col-start-7">
              {sec.date ? <span className="font-sans tabular-nums text-xs text-muted">{formatPeriod(sec.date)}</span> : null}
              {sec.description ? <p className="text-lg leading-relaxed text-muted">{sec.description}</p> : null}
              {sec.services?.length ? (
                <div>
                  <p className="eyebrow mb-3">My contribution</p>
                  <ul className="flex flex-wrap gap-2">
                    {sec.services.map((s) => (
                      <li key={s} className="tag">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {sec.links?.length ? (
                <div className="flex flex-wrap gap-x-5 gap-y-1">
                  {sec.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="text-coral underline-offset-4 hover:underline">
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </Reveal>

          {sec.media.length ? (
            <div className="mt-10 sm:mt-14">
              {sec.layout === "grid-2" ? (
                <MediaGrid media={sec.media} label={`${sec.title} gallery`} />
              ) : (
                <MediaMasonry media={sec.media} label={`${sec.title} gallery`} />
              )}
            </div>
          ) : process.env.NODE_ENV !== "production" ? (
            <p className="mt-8 rounded-card border border-dashed border-coral/40 p-5 text-sm text-muted">
              <span className="font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-coral">Dev note · </span>
              Add images or videos to <code className="text-paper">sections → “{sec.id}” → media</code> in{" "}
              <code className="text-paper">lib/content.ts</code>. (Hidden in production.)
            </p>
          ) : null}
        </section>
      ))}
    </div>
  );
}
