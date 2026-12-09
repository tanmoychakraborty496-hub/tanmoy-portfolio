"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { services, type ServiceVisual } from "@/lib/content";

/** Ambient light per card: card wash, glow behind the visual. */
const TONE: Record<ServiceVisual["tone"], { wash: string; glow: string }> = {
  neutral: {
    wash: "radial-gradient(120% 70% at 50% 28%, rgba(170,205,180,0.09), transparent 65%)",
    glow: "rgba(170,205,180,0.22)",
  },
  coral: {
    wash: "radial-gradient(120% 70% at 50% 28%, rgba(255,118,94,0.14), transparent 65%)",
    glow: "rgba(255,118,94,0.34)",
  },
  green: {
    wash: "radial-gradient(120% 70% at 50% 28%, rgba(110,200,130,0.12), transparent 65%)",
    glow: "rgba(110,200,130,0.3)",
  },
};

/**
 * "What I do" — three equal showcase cards: a 4:3 visual and the title.
 * Hover (mouse), focus (keyboard) or tap (touch) brings the card forward
 * (scale 1.04, lift 7px, coral border glow) and opens its bottom to reveal
 * the description and staggered tags.
 */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();
  const [active, setActive] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  // Desktop: the row is fixed at the cards' compact height and the tallest
  // reveal (+ the lift and scale) is reserved below it, so an opening card
  // grows into that space and nothing else on the page moves.
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const measure = () => {
      const cards = [...el.querySelectorAll<HTMLElement>(".svc-card")];
      const compact = Math.max(
        0,
        ...cards.map((c) => c.offsetHeight - (c.querySelector<HTMLElement>(".svc-reveal-wrap")?.offsetHeight ?? 0)),
      );
      const reveal = Math.max(0, ...cards.map((c) => c.querySelector<HTMLElement>(".svc-reveal")?.offsetHeight ?? 0));
      el.style.setProperty("--svc-compact", `${compact}px`);
      el.style.setProperty("--svc-reveal", `${Math.ceil(reveal + (compact + reveal) * 0.02) + 16}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    el.querySelectorAll(".svc-card, .svc-reveal").forEach((r) => ro.observe(r));
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      gsap.from(".svc-card", {
        y: 80,
        autoAlpha: 0,
        duration: 1.2,
        stagger: 0.12,
        ease: "power3.out",
        // Hand transforms back to CSS afterwards — GSAP's inline
        // translate/scale would otherwise block the hover lift.
        clearProps: "transform,translate,scale,rotate,opacity,visibility",
        scrollTrigger: { trigger: ".svc-grid", start: "top 80%", once: true },
      });
      gsap.from(".svc-title-word", {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { trigger: ".svc-title", start: "top 85%", once: true },
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="services" className="relative section-y" aria-labelledby="services-title">
      <div className="container-x">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel as="h2" id="services-title">
          What I do
        </SectionLabel>
            <p className="svc-title type-display mt-8">
              {["What", "I", "Do"].map((w, i) => (
                <span key={w} className="inline-block overflow-hidden pr-[0.18em] align-bottom">
                  <span className={`svc-title-word inline-block ${i === 2 ? "text-coral" : ""}`}>{w}</span>
                </span>
              ))}
            </p>
          </div>
          <p className="max-w-sm text-muted">
            Three disciplines, one consistent voice — identity, motion and interface designed to work together.
          </p>
        </div>

        {/* Cards keep their compact height (items-start). On desktop the grid
            reserves room for the tallest reveal (--svc-reveal, measured), so a
            hovered card opens downward without moving the page below. */}
        <div ref={grid} className="svc-grid mt-16 grid items-start gap-5 lg:grid-cols-3 lg:grid-rows-[var(--svc-compact,auto)] lg:pb-[var(--svc-reveal,0px)]">
          {services.map((s, i) => {
            const isActive = active === i;
            const tone = TONE[s.visual.tone];
            return (
              <article
                key={s.title}
                data-active={isActive}
                className="svc-card group relative z-0 flex min-w-0 cursor-default flex-col overflow-hidden rounded-media border border-[rgba(165,200,175,0.16)] bg-[linear-gradient(180deg,rgba(44,52,46,0.92),rgba(32,35,33,0.96))] p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] outline-none transition-[translate,scale,border-color,box-shadow] duration-[450ms] ease-[var(--ease-out-expo)] focus-visible:border-coral/80 data-[active=true]:z-10 data-[active=true]:-translate-y-[7px] data-[active=true]:scale-[1.04] data-[active=true]:border-coral/70 data-[active=true]:shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9),0_0_44px_-14px_rgba(255,118,94,0.35)] motion-reduce:data-[active=true]:translate-y-0 motion-reduce:data-[active=true]:scale-100 sm:p-8 lg:p-6 xl:p-8"
                // Mouse: hover reveals. Touch/pen: tap toggles (no emulated hover,
                // which would open then immediately close on the same tap).
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                onClick={(e) => {
                  if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return;
                  setActive((v) => (v === i ? null : i));
                }}
                tabIndex={0}
                // Keyboard focus reveals; a tap's focus is left to onClick.
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(i)}
                onBlur={() => setActive(null)}
              >
                {/* ambient wash */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-[400ms] group-data-[active=true]:opacity-100"
                  style={{ background: tone.wash }}
                />

                {/* visual — identical 4:3 frame on every card, cover-fitted */}
                <div className="relative">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-3xl transition-opacity duration-[400ms] group-data-[active=true]:opacity-90"
                    style={{ background: tone.glow }}
                  />
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card shadow-[0_24px_50px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/5">
                    <Image
                      src={s.visual.src}
                      alt={s.visual.alt}
                      fill
                      sizes="(min-width: 1280px) 400px, (min-width: 1024px) 30vw, 90vw"
                      className="object-cover object-center"
                    />
                  </div>
                </div>

                <div className="relative mt-6 xl:mt-7">
                  <h3 className="font-display text-[clamp(1.9rem,2.6vw,2.5rem)] font-semibold leading-[1.05] lg:text-[clamp(1.75rem,2.6vw,2.5rem)]">{s.title}</h3>
                  {/* Reveal: the bottom opens (grid rows 0fr → 1fr) while the
                      description and staggered tags fade and rise into place. */}
                  <div className="svc-reveal-wrap grid grid-rows-[0fr] transition-[grid-template-rows] duration-[450ms] ease-[var(--ease-out-expo)] group-data-[active=true]:grid-rows-[1fr] motion-reduce:transition-none">
                    <div className="min-h-0 overflow-hidden">
                      <div className="svc-reveal pb-1">
                        <p className="mt-3 translate-y-3 text-[0.95rem] leading-relaxed text-muted opacity-0 transition-[opacity,translate] duration-[400ms] ease-[var(--ease-out-expo)] group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 group-data-[active=true]:delay-[80ms] motion-reduce:translate-y-0 lg:text-sm xl:text-[0.95rem]">
                          {s.description}
                        </p>
                        <ul className="mt-5 flex flex-wrap gap-1.5">
                          {s.tags.map((t, j) => (
                            <li
                              key={t}
                              className="translate-y-2 rounded-full border border-coral/35 px-2.5 py-1 text-[0.7rem] font-medium text-paper/80 opacity-0 transition-[opacity,translate] duration-[350ms] ease-[var(--ease-out-expo)] group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 motion-reduce:translate-y-0"
                              style={{ transitionDelay: isActive ? `${160 + j * 50}ms` : "0ms" }}
                            >
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
