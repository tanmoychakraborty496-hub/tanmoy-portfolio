"use client";

import Link from "@/components/ui/IntentLink";
import { Fragment, useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ProjectCover } from "@/components/work/ProjectCover";
import { caseStudies } from "@/lib/content";

/**
 * Selected work — pinned horizontal gallery on desktop,
 * stacked cards on tablet/mobile.
 */
export function Work() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const el = track.current!;
          const distance = () => el.scrollWidth - window.innerWidth;

          const tween = gsap.to(el, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: ".work-pin",
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });

          // Per-card parallax on the image inside.
          gsap.utils.toArray<HTMLElement>(".work-card").forEach((card) => {
            const media = card.querySelector(".work-media-inner");
            if (!media) return;
            gsap.fromTo(
              media,
              { xPercent: -8 },
              {
                xPercent: 8,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: tween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          });
        },
      );

      mm.add("(max-width: 1023px)", () => {
        if (prefersReducedMotion()) return;
        gsap.utils.toArray<HTMLElement>(".work-card").forEach((card) => {
          gsap.from(card, {
            y: 60,
            autoAlpha: 0,
            duration: 1,
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section
      ref={root}
      id="work"
      className="relative"
      aria-labelledby="work-title"
    >
      <div className="work-pin relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 lg:h-[100svh] lg:py-0">
        <div className="container-x mb-10 flex flex-col gap-6 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel as="h2" id="work-title">
          Selected work
        </SectionLabel>
            <p className="type-section mt-6">
              Case <span className="text-coral">studies</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/work"
              data-cursor="All work"
              className="btn btn-outline group py-2 pl-5 pr-2"
            >
              View all work
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral text-ink transition-transform duration-500 group-hover:rotate-[-45deg]">
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path d="M1 7h12m0 0L7.5 1.5M13 7l-5.5 5.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
            </Link>
            <span className="font-sans tabular-nums text-xs text-muted">
              {String(caseStudies.length).padStart(2, "0")} projects · newest
              first
            </span>
          </div>
        </div>

        <div
          ref={track}
          className="flex flex-col gap-8 px-[var(--gutter)] will-change-transform lg:w-max lg:flex-row lg:gap-10"
        >
          {caseStudies.map((cs, i) => (
            <Fragment key={cs.slug}>
              {cs.group === "undated" &&
              caseStudies[i - 1]?.group === "dated" ? (
                <UndatedDivider />
              ) : null}
              <Link
                href={`/work/${cs.slug}`}
                data-cursor="View"
                className="work-card group relative flex shrink-0 flex-col gap-5 lg:w-[min(62vw,980px)]"
              >
                <div className="relative aspect-[16/11] overflow-hidden rounded-media border border-line bg-surface-elevated lg:aspect-[16/10]">
                  <div className="work-media-inner absolute -inset-x-[10%] inset-y-0">
                    <div className="relative h-full w-full transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]">
                      <ProjectCover cs={cs} sizes="(max-width: 1024px) 100vw, 62vw" preload={i === 0} />
                    </div>
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-80" />
                  {/* Soft corner shade keeps the number readable over any cover. */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute left-0 top-0 h-[62%] w-[40%] bg-[radial-gradient(100%_100%_at_0_0,rgb(18_20_18/0.94)_0%,rgb(18_20_18/0.82)_35%,rgb(18_20_18/0.4)_65%,rgb(18_20_18/0.12)_85%,transparent_100%)]"
                  />
                  <span className="font-display absolute left-6 top-4 text-[clamp(3rem,7vw,6.5rem)] font-bold leading-none text-paper">
                    {cs.index}
                  </span>
                  <ul className="absolute bottom-5 left-6 right-6 hidden flex-wrap gap-2 sm:flex">
                    {cs.tags.map((t) => (
                      <li
                        key={t}
                        className="chip-overlay text-xs"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display text-2xl font-semibold sm:text-3xl">
                      {cs.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted">{cs.category}</p>
                  {cs.period ? (
                    <p className="mt-2 font-sans tabular-nums text-xs text-muted sm:hidden">{cs.period}</p>
                  ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    {cs.period ? (
                      <span className="hidden font-sans tabular-nums text-xs text-muted sm:inline">
                        {cs.period}
                      </span>
                    ) : null}
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-coral group-hover:bg-coral group-hover:text-ink">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        aria-hidden
                      >
                        <path
                          d="M1 7h12m0 0L7.5 1.5M13 7l-5.5 5.5"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                      </svg>
                    </span>
                  </div>
                </div>

                {/* Phones: tags sit below the cover so they never hide the logo. */}
                <ul className="flex flex-wrap gap-2 sm:hidden">
                  {cs.tags.map((t) => (
                    <li key={t} className="tag">
                      {t}
                    </li>
                  ))}
                </ul>
              </Link>
            </Fragment>
          ))}
          {/* tail spacer so the last card can reach the centre */}
          <div aria-hidden className="hidden shrink-0 lg:block lg:w-[10vw]" />
        </div>
      </div>
    </section>
  );
}

/** Marks where the dated timeline ends and undated projects begin. */
function UndatedDivider() {
  return (
    <div className="flex shrink-0 items-center gap-4 pt-8 lg:w-56 lg:flex-col lg:items-start lg:justify-center lg:gap-6 lg:pt-0">
      <div>
        <SectionLabel>Additional projects</SectionLabel>
        <p className="mt-2 max-w-[14rem] text-xs leading-relaxed text-muted">
          Collections and projects without confirmed dates.
        </p>
      </div>
    </div>
  );
}
