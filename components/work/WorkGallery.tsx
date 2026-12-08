"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import {
  mediaKinds,
  previewMedia,
  workCategories,
  type CaseStudy,
  type RealMedia,
  type WorkCategory,
} from "@/lib/content";

type Filter = "All" | WorkCategory;

/**
 * /work project list — one editorial row per project, alternating
 * media-left / media-right on desktop, stacked (media first) on mobile.
 * Rows outside the active filter are display:none, and the alternation is
 * recomputed from the visible order so it always reads left, right, left…
 */
export function WorkGallery({ projects }: { projects: CaseStudy[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Filter>("All");
  const { ready } = useSite();

  const filters = useMemo(
    () =>
      (["All", ...workCategories] as Filter[]).map((f) => ({
        name: f,
        count: f === "All" ? projects.length : projects.filter((p) => p.categories.includes(f)).length,
      })),
    [projects],
  );

  const view = useMemo(() => {
    const visible = projects.filter((p) => active === "All" || p.categories.includes(active));
    const side = new Map(visible.map((p, i) => [p.slug, i % 2 === 0 ? "left" : "right"] as const));
    const firstUndated = visible.find((p) => p.group === "undated")?.slug;
    const hasDated = visible.some((p) => p.group === "dated");
    return { visible, side, dividerBefore: hasDated ? firstUndated : undefined };
  }, [projects, active]);

  // Scroll reveal (once per row) + compact filter bar entrance.
  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      gsap.fromTo(".work-filterbar", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.4 });
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
        const media = row.querySelector("[data-row-media]");
        const info = row.querySelectorAll("[data-row-info] > *");
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 85%", once: true } });
        if (media) {
          tl.fromTo(
            media,
            { clipPath: "inset(10% 10% 10% 10% round 16px)", autoAlpha: 0 },
            { clipPath: "inset(0% 0% 0% 0% round 16px)", autoAlpha: 1, duration: 1.2, ease: "expo.out" },
          );
        }
        tl.fromTo(info, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06 }, media ? "-=0.95" : 0);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  // Filter change → re-measure triggers and fade the new set in.
  const firstRun = useRef(true);
  useGSAP(
    () => {
      if (firstRun.current) {
        firstRun.current = false;
        return;
      }
      ScrollTrigger.refresh();
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]").filter((r) => r.offsetParent !== null);
      // Rows revealed by a filter skip their scroll intro.
      gsap.set(rows.flatMap((r) => [...r.querySelectorAll("[data-row-media], [data-row-info] > *")]), {
        autoAlpha: 1,
        y: 0,
        clipPath: "none",
      });
      if (prefersReducedMotion()) return;
      gsap.fromTo(rows.slice(0, 3), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 });
    },
    { scope: root, dependencies: [active], revertOnUpdate: false },
  );

  const select = (f: Filter) => {
    if (f === active) return;
    setActive(f);
    // If the filter bar has scrolled away, bring the list top back into view.
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) root.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div ref={root} className="scroll-mt-24">
      {/* Compact filter bar */}
      <div className={`container-x work-filterbar`}>
        <div className="flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-center md:justify-between">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="-mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0"
          >
            {filters.map((f) => {
              const on = f.name === active;
              return (
                <button
                  key={f.name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => select(f.name)}
                  className={`group relative shrink-0 rounded-full px-3.5 py-2 text-sm transition-colors duration-300 ${
                    on ? "bg-paper/[0.08] text-paper" : "text-muted hover:text-paper"
                  }`}
                >
                  {f.name}
                  <sup className={`ml-1 font-sans tabular-nums text-[0.6rem] ${on ? "text-coral" : "text-dim group-hover:text-coral"}`}>
                    {String(f.count).padStart(2, "0")}
                  </sup>
                </button>
              );
            })}
          </div>
          <p className="shrink-0 font-sans font-semibold text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-dim" aria-live="polite">
            <span className="text-paper/80">{String(view.visible.length).padStart(2, "0")}</span> of{" "}
            {String(projects.length).padStart(2, "0")} · <span className="text-coral">newest first</span>
          </p>
        </div>
      </div>

      {/* Rows */}
      <ol className={`container-x mt-2`} aria-label="Projects">
        {projects.map((cs) => {
          const shown = active === "All" || cs.categories.includes(active);
          return (
            <li key={cs.slug} className={shown ? "" : "hidden"}>
              {view.dividerBefore === cs.slug ? (
                <div className="flex items-center gap-4 border-t border-line pb-2 pt-14">
                  <span className="h-px w-8 bg-coral" aria-hidden />
                  <span className="eyebrow !text-paper/80">Additional projects</span>
                  <span className="hidden text-xs text-dim sm:inline">
                    Collections and projects without confirmed dates
                  </span>
                </div>
              ) : null}
              <ProjectRow
                cs={cs}
                side={view.side.get(cs.slug) ?? "left"}
                first={view.visible[0]?.slug === cs.slug || view.dividerBefore === cs.slug}
              />
            </li>
          );
        })}
      </ol>
      {view.visible.length === 0 ? (
        <p className={`container-x py-24 text-center text-muted`}>No projects in this category yet.</p>
      ) : null}
    </div>
  );
}

/* ───────────────────────── Row ───────────────────────── */

function ProjectRow({ cs, side, first }: { cs: CaseStudy; side: "left" | "right"; first: boolean }) {
  const media = previewMedia(cs);
  const kinds = mediaKinds(cs);
  const href = `/work/${cs.slug}`;
  const flip = side === "right";

  const onHover = (e: React.MouseEvent<HTMLElement>, play: boolean) => {
    const v = e.currentTarget.querySelector("video");
    if (!v || prefersReducedMotion()) return;
    if (play) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <article
      data-row
      onMouseEnter={(e) => onHover(e, true)}
      onMouseLeave={(e) => onHover(e, false)}
      aria-labelledby={`${cs.slug}-title`}
      className={`group/row grid grid-cols-1 items-center gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:gap-x-16 lg:py-20 ${
        first ? "" : "border-t border-line"
      }`}
    >
      {/* Media side */}
      <div data-row-media className={`lg:col-span-7 ${flip ? "lg:order-2" : ""} ${media ? "" : "hidden lg:block"}`}>
        {media ? (
          <Link href={href} tabIndex={-1} aria-hidden data-cursor="View" className="block">
            <RowMedia media={media} title={cs.title} hasVideo={kinds.videos > 0} />
          </Link>
        ) : (
          <TypeMark cs={cs} align={flip ? "right" : "left"} />
        )}
      </div>

      {/* Info side */}
      <div data-row-info className={`flex flex-col items-start lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
        <div className="flex w-full items-center justify-between gap-4 font-sans font-semibold text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-muted">
          <p className="flex min-w-0 items-center gap-3">
            <span className="text-coral">{cs.index}</span>
            <span className="h-px w-5 shrink-0 bg-line-strong" aria-hidden />
            <span className="line-clamp-2">
              {cs.client}
              {cs.parent ? <span className="text-dim"> · {cs.parent}</span> : null}
            </span>
          </p>
          {cs.period ? <span className="shrink-0 text-paper/80">{cs.period}</span> : null}
        </div>

        <h2
          id={`${cs.slug}-title`}
          className="type-title mt-5"
        >
          <Link href={href} className="transition-colors duration-500 hover:text-coral">
            {cs.title}
          </Link>
        </h2>

        <p className="mt-5 line-clamp-3 max-w-[34rem] leading-relaxed text-paper/70">{cs.summary}</p>

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Services">
          {cs.services.slice(0, 4).map((t) => (
            <li key={t} className="tag">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5">
          <Link
            href={href}
            data-cursor="View"
            className="group/cta inline-flex items-center gap-3 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-paper"
          >
            <span className="relative">
              View case study
              <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-coral transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/cta:origin-left group-hover/cta:scale-x-100" />
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong transition-all duration-500 group-hover/row:border-coral/60 group-hover/cta:rotate-[-45deg] group-hover/cta:border-coral group-hover/cta:bg-coral group-hover/cta:text-ink">
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M1 7h12m0 0L7.5 1.5M13 7l-5.5 5.5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
          </Link>
          {kinds.label ? (
            <span className="font-sans font-semibold text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-muted">{kinds.label}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/**
 * Media at its own aspect ratio (clamped to a sensible range), so nothing is
 * cropped; out-of-range assets are letterboxed with `contain` instead.
 */
function RowMedia({ media, title, hasVideo }: { media: RealMedia; title: string; hasVideo: boolean }) {
  const ratio = media.width / media.height;
  const frame = Math.min(Math.max(ratio, 0.8), 1.78);
  const fit = Math.abs(frame - ratio) < 0.01 ? "object-cover" : "object-contain";
  return (
    <div className="relative overflow-hidden rounded-card border border-line bg-surface-elevated" style={{ aspectRatio: frame }}>
      <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover/row:scale-[1.035]">
        {media.kind === "image" ? (
          <Image src={media.src} alt={media.alt || title} fill sizes="(max-width: 1024px) 100vw, 680px" className={fit} />
        ) : (
          <video
            src={media.src}
            poster={media.poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={media.alt || title}
            className={`absolute inset-0 h-full w-full ${fit}`}
          />
        )}
      </div>
      {hasVideo ? (
        <span className="chip-overlay pointer-events-none absolute bottom-4 left-4 font-sans font-semibold text-[0.62rem] uppercase tracking-[var(--tracking-label)]">
          <svg width="8" height="9" viewBox="0 0 9 10" aria-hidden className="text-coral">
            <path d="M0 0v10l9-5z" fill="currentColor" />
          </svg>
          {media.kind === "video" ? "Hover to play" : "Includes video"}
        </span>
      ) : null}
    </div>
  );
}

/**
 * No visuals yet: instead of an empty box, the media side carries the
 * project's number and name as pure typography (no frame or panel).
 * Hidden on mobile, where the row is simply text-only.
 */
function TypeMark({ cs, align }: { cs: CaseStudy; align: "left" | "right" }) {
  const [lead] = cs.title.split(" — ");
  return (
    <div
      aria-hidden
      className={`flex select-none flex-col gap-3 ${align === "right" ? "items-end text-right" : "items-start"}`}
    >
      <span className="font-display text-stroke text-[clamp(5rem,10vw,9rem)] font-bold leading-[0.8]">{cs.index}</span>
      <span className="font-display text-stroke max-w-full text-balance text-[clamp(1.9rem,3.4vw,3.4rem)] font-bold uppercase leading-[0.95] transition-colors duration-700 group-hover/row:text-coral/10">
        {lead}
      </span>
    </div>
  );
}
