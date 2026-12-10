"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { career } from "@/lib/content";
import { color } from "@/lib/tokens";

/** Career timeline with a glowing line drawn by scroll. */
export function Career() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) {
        gsap.set(".career-line", { scaleY: 1 });
        return;
      }
      gsap.to(".career-line", {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: ".career-list", start: "top 60%", end: "bottom 60%", scrub: true },
      });
      gsap.utils.toArray<HTMLElement>(".career-item").forEach((item) => {
        gsap.from(item.querySelectorAll(".career-anim"), {
          y: 40,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
          scrollTrigger: { trigger: item, start: "top 80%", once: true },
        });
        gsap.fromTo(
          item.querySelector(".career-dot"),
          { scale: 0.4, backgroundColor: color.surfaceElevated },
          {
            scale: 1,
            backgroundColor: color.coral,
            duration: 0.4,
            scrollTrigger: { trigger: item, start: "top 60%", toggleActions: "play none none reverse" },
          },
        );
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="career" className="relative section-y" aria-labelledby="career-title">
      <div className="container-x">
        <SectionLabel as="h2" id="career-title">
          Career &amp; experience
        </SectionLabel>
        <p className="type-section mt-6">
          My career <span className="text-coral">&amp;</span>
          <br />
          experience
        </p>

        <ol className="career-list relative mt-16 sm:mt-24">
          {/* line */}
          <span aria-hidden className="absolute left-[7px] top-2 bottom-2 w-px bg-line md:left-1/2" />
          <span
            aria-hidden
            className="career-line absolute left-[7px] top-2 bottom-2 w-px origin-top scale-y-0 bg-gradient-to-b from-coral via-coral to-coral/0 shadow-[0_0_18px_2px_rgb(255_118_94/0.55)] md:left-1/2"
          />

          {career.map((c, i) => (
            <li
              key={`${c.company}-${i}`}
              className="career-item relative grid grid-cols-[16px_1fr] gap-x-6 pb-14 last:pb-0 md:grid-cols-[1fr_16px_1fr] md:gap-x-12 md:pb-20"
            >
              <div className={`hidden md:block ${i % 2 ? "md:order-3" : "md:text-right"}`}>
                <p className="career-anim font-display text-[clamp(2rem,4vw,3.6rem)] font-semibold leading-none text-paper/90">
                  {c.period.split("—")[0].trim()}
                </p>
                <p className="career-anim mt-2 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted">{c.period}</p>
              </div>

              <div className="relative md:order-2">
                <span className="career-dot absolute left-0 top-2 h-[15px] w-[15px] rounded-full border border-coral/60 bg-surface-elevated" />
              </div>

              <div className={`${i % 2 ? "md:order-1 md:text-right" : "md:order-3"}`}>
                <p className="career-anim font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-coral md:hidden">{c.period}</p>
                <h3 className="career-anim font-display mt-1 text-2xl font-semibold leading-tight sm:text-3xl md:mt-0">{c.role}</h3>
                <p className="career-anim mt-1 text-paper/80">{c.company}</p>
                <p className={`career-anim mt-3 max-w-md text-sm leading-relaxed text-muted ${i % 2 ? "md:ml-auto" : ""}`}>{c.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
