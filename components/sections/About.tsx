"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { SplitReveal } from "@/components/ui/SplitReveal";
import { StatGrid } from "@/components/ui/StatGrid";
import { AchievementList } from "@/components/ui/AchievementList";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Magnetic } from "@/components/ui/Magnetic";
import { achievements, languages, profile, stats } from "@/lib/content";

export function About() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready) return;
      const reduce = prefersReducedMotion();

      // Count-up stats.
      gsap.utils.toArray<HTMLElement>(".stat-num").forEach((el) => {
        const target = Number(el.dataset.value);
        const obj = { v: reduce ? target : 0 };
        el.textContent = String(obj.v);
        if (reduce) return;
        gsap.to(obj, {
          v: target,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(obj.v))),
        });
      });

    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="about" className="relative section-y" aria-labelledby="about-title">
      <div className="container-x">
        <SectionLabel as="h2" id="about-title">
          About me
        </SectionLabel>

        {/* Headline — the section's primary element */}
        <SplitReveal
          as="p"
          mode="words"
          className="font-display mt-[var(--space-stack)] max-w-[20ch] text-[clamp(2.1rem,5vw,4.5rem)] font-medium leading-[1.1] text-balance"
        >
          I design brands, campaigns and motion that make people{" "}
          <span className="text-coral">stop scrolling</span> — and remember what they saw.
        </SplitReveal>

        {/* Description (left) · statistics 2×2 (right) on one 12-column grid */}
        <div className="mt-[var(--space-block)] grid gap-12 pt-[var(--space-block)] lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-6">
            <div className="max-w-[62ch] space-y-6 text-lg leading-relaxed text-muted xl:text-xl">
              {profile.about.map((p, i) => (
                <SplitReveal key={i} as="p" mode="lines" delay={i * 0.06}>
                  {p}
                </SplitReveal>
              ))}
            </div>
            <dl className="mt-10 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 text-sm text-muted">
              <dt className="eyebrow">Based in</dt>
              <dd>{profile.location}</dd>
              <dt className="eyebrow">Speaks</dt>
              <dd>{languages.join(" · ")}</dd>
            </dl>
            <div className="mt-10">
              <Magnetic>
                <a href={profile.cv} download="Tanmoy_Chakraborty_Senior_Graphic_Designer_CV.pdf" data-cursor="CV" className="btn btn-outline">
                  Download CV
                </a>
              </Magnetic>
            </div>
          </div>

          <StatGrid stats={stats} className="self-start lg:col-span-6 xl:col-span-5 xl:col-start-8" />
        </div>

        {/* Achievements beneath, aligned to the same columns */}
        <div className="mt-[var(--space-block)]">
          <AchievementList items={achievements} />
        </div>
      </div>
    </section>
  );
}
