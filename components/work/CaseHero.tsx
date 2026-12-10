"use client";

import Link from "@/components/ui/IntentLink";
import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { ProjectCover } from "@/components/work/ProjectCover";
import type { CaseStudy } from "@/lib/content";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function CaseHero({ cs }: { cs: CaseStudy }) {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready) return;
      gsap.set(root.current, { autoAlpha: 1 });
      if (prefersReducedMotion()) return;
      const split = SplitText.create(".case-title", { type: "lines,words", mask: "lines", linesClass: "split-line", wordsClass: "split-word" });
      gsap
        .timeline()
        .from(split.words, { yPercent: 115, duration: 1.2, stagger: 0.05, ease: "power4.out" })
        .from(".case-meta", { autoAlpha: 0, y: 20, duration: 0.8, stagger: 0.06 }, "-=0.9")
        .fromTo(
          ".case-cover",
          { clipPath: "inset(30% 8% 0% 8% round 28px)" },
          { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.6, ease: "expo.out" },
          "-=0.9",
        );
      gsap.to(".case-cover-inner", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: ".case-cover", start: "top top", end: "bottom top", scrub: true },
      });
      return () => split.revert();
    },
    { scope: root, dependencies: [ready, cs.slug] },
  );

  return (
    <section ref={root} className="case-reveal" style={{ visibility: "hidden" }}>
      <div className="container-x">
        <div className="case-meta @container flex flex-wrap items-center gap-x-4 gap-y-3">
          <Link href="/work" className="link-underline font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted hover:text-coral">
            ← Work
          </Link>
          <SectionLabel as="span" fit mobileText={cs.categoryShort}>
            {cs.category}
          </SectionLabel>
        </div>
        <h1 className="case-title type-display mt-8 max-w-[16ch]">
          {cs.title}
        </h1>
      </div>

      <div className="container-x mt-12 sm:mt-16">
        <div className="case-cover relative aspect-[16/10] overflow-hidden rounded-media border border-line bg-surface-elevated sm:aspect-[16/8]">
          <div className="case-cover-inner absolute -inset-y-[8%] inset-x-0">
            <ProjectCover cs={cs} preload sizes="100vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
