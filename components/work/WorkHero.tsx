"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { SectionLabel } from "@/components/ui/SectionLabel";

/** Shared max-width wrapper for the /work page. */

/** /work header — editorial heading, short intro, count and sort indicator. */
export function WorkHero({ total }: { total: number }) {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready) return;
      gsap.set(root.current, { autoAlpha: 1 });
      if (prefersReducedMotion()) return;
      const split = SplitText.create(".work-title", { type: "words", mask: "words", wordsClass: "split-word" });
      gsap
        .timeline({ delay: 0.1 })
        .fromTo(".work-meta", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8 })
        .from(split.words, { yPercent: 110, duration: 1.2, stagger: 0.08, ease: "power4.out" }, "-=0.5")
        .fromTo(".work-intro", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1 }, "-=0.8");
      return () => split.revert();
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <header ref={root} className="container-x" style={{ visibility: "hidden" }}>
      <SectionLabel className="work-meta">
        Portfolio <span className="mx-1 text-dim">/</span> Case studies
      </SectionLabel>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
        <h1 className="work-title type-display lg:col-span-7">
          Selected <span className="text-coral">work</span>
        </h1>
        <div className="flex flex-col gap-6 lg:col-span-5 lg:pb-2">
          <p className="work-intro max-w-md text-lg leading-relaxed text-paper/80">
            Brand identities, campaigns, packaging, digital interfaces and motion — created for
            healthcare, retail, real estate, education and business brands.
          </p>
          <p className="work-intro flex items-center gap-3 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted">
            <span className="text-paper">{String(total).padStart(2, "0")} projects</span>
            <span className="text-dim" aria-hidden>·</span>
            <span className="text-coral">Newest first</span>
          </p>
        </div>
      </div>
    </header>
  );
}
