"use client";

import { MEDIA_ORIGIN } from "@/lib/media";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { preload } from "react-dom";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { sceneState } from "@/components/three/sceneState";
import { Magnetic } from "@/components/ui/Magnetic";
import { profile, socials } from "@/lib/content";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => null,
});

const ROLE_PAIRS = [
  ["Graphic", "Designer"],
  ["Motion", "Artist"],
  ["Visual", "Storyteller"],
];

export function Hero() {
  // Above-the-fold 3D textures: fetch in parallel with the scene's JS chunk.
  // crossOrigin matches three.js's TextureLoader, so the preloaded file is
  // reused instead of being downloaded a second time.
  preload(`${MEDIA_ORIGIN}/images/tanmoy-avatar.webp`, { as: "image", fetchPriority: "high", crossOrigin: "anonymous" });
  preload(`${MEDIA_ORIGIN}/images/tanmoy-avatar-depth.png`, { as: "image", crossOrigin: "anonymous" });

  const root = useRef<HTMLElement>(null);
  const { ready, scrollTo } = useSite();

  // Scroll progress → 3D scene (no React re-render).
  useGSAP(() => {
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom top",
      onUpdate: (self) => (sceneState.heroProgress = self.progress),
    });
    return () => st.kill();
  });

  // Intro + rotating roles.
  useGSAP(
    () => {
      if (!ready) return;
      const reduce = prefersReducedMotion();

      gsap.set(".hero-reveal", { autoAlpha: 1 });
      const name = SplitText.create(".hero-name", { type: "chars", mask: "chars", charsClass: "split-char" });
      // Starts as the loader's curtain begins to uncover the page (the
      // delay also absorbs the one-off setup work done under the loader).
      const intro = gsap.timeline({ delay: reduce ? 0 : 0.28 });
      intro
        .from(name.chars, {
          yPercent: 120,
          duration: reduce ? 0 : 0.75,
          stagger: 0.012,
          ease: "power3.out",
        })
        .from(
          ".hero-fade",
          { autoAlpha: 0, y: 18, duration: reduce ? 0 : 0.6, stagger: 0.05, ease: "power2.out" },
          reduce ? 0 : "-=0.55",
        );

      // Rotating role words (in place, masked).
      const words = gsap.utils.toArray<HTMLElement>(".role-word");
      gsap.set(words, { yPercent: 110, opacity: 1 });
      gsap.set(".role-0", { yPercent: 0 });
      if (!reduce && words.length) {
        const tl = gsap.timeline({ repeat: -1, delay: 1.4 });
        const groups = ROLE_PAIRS.length;
        for (let i = 0; i < groups; i++) {
          const cur = gsap.utils.toArray<HTMLElement>(`.role-${i}`);
          const next = gsap.utils.toArray<HTMLElement>(`.role-${(i + 1) % groups}`);
          tl.to(cur, { yPercent: -110, duration: 0.9, stagger: 0.06, ease: "power4.inOut" }, "+=2.2")
            .fromTo(
              next,
              { yPercent: 110 },
              { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "power4.inOut", immediateRender: false },
              "<0.15",
            );
        }
      }

      // Parallax the hero text away as you scroll.
      gsap.to(".hero-left", {
        xPercent: -12,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "70% top", scrub: true },
      });
      gsap.to(".hero-right", {
        xPercent: 12,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "70% top", scrub: true },
      });

      return () => name.revert();
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section
      ref={root}
      id="top"
      className="relative h-[100svh] min-h-[640px] overflow-hidden"
      aria-label="Introduction"
    >
      {/* Ambient backdrop — centred on the portrait (shifted right on landscape screens) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 [@media(min-aspect-ratio:5/4)]:left-[61%] top-[42%] h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-coral/20 blur-[120px]" />
        <div className="absolute left-1/2 [@media(min-aspect-ratio:5/4)]:left-[61%] top-[46%] h-[78vmin] w-[78vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line" />
        <div className="absolute left-1/2 [@media(min-aspect-ratio:5/4)]:left-[61%] top-[46%] h-[58vmin] w-[58vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line/60" />
      </div>

      {/* 3D avatar */}
      <div className="absolute inset-x-0 bottom-0 top-[30%] sm:top-[26%] md:top-[20%] lg:top-0">
        <HeroScene />
      </div>

      {/* Copy */}
      <div className="container-x pointer-events-none relative z-10 flex h-full flex-col justify-between pb-8 pt-24 sm:pb-10 md:pt-32">
        {/* md: name left, role right. lg (portrait shifted right): role sits under
            the name so nothing but the portrait occupies the right side. */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start lg:flex-col lg:justify-start lg:gap-10">
          <div className="hero-left hero-reveal" style={{ visibility: "hidden" }}>
            <p className="hero-fade eyebrow mb-3 !text-coral">Hello! I&apos;m</p>
            {/* "CHAKRABORTY" is ~7.5em wide in Playfair Display. Phones: the name
                fills the content width. md+: sized from the CONTENT column
                (capped at --max), so the longer line is at most ~40% of it and
                never reaches the portrait, however wide the screen. nowrap
                stops the char-split spans breaking a word. */}
            <h1 className="hero-name font-display text-[calc((100vw-2*var(--gutter))/7.8)] font-bold uppercase leading-[0.92] tracking-[var(--tracking-display)] md:text-[calc((min(100vw,var(--max))-2*var(--gutter))*0.4/7.5)]">
              <span className="block whitespace-nowrap">{profile.firstName}</span>
              <span className="block whitespace-nowrap text-paper/90">{profile.lastName}</span>
            </h1>
          </div>

          <div className="hero-right hero-reveal md:pt-8 md:text-right lg:pt-0 lg:text-left" style={{ visibility: "hidden" }}>
            <p className="hero-fade eyebrow mb-3">A creative</p>
            <h2 className="hero-fade font-display relative text-[clamp(1.7rem,3.8vw,3.75rem)] font-semibold uppercase leading-[1]">
              <span className="sr-only">{profile.roles.join(", ")}</span>
              <span aria-hidden className="relative block overflow-hidden">
                <span className="invisible block">Storyteller</span>
                {ROLE_PAIRS.map(([a], i) => (
                  <span key={a} className={`role-word role-${i} absolute inset-0 block ${i ? "opacity-0" : ""}`}>
                    {a}
                  </span>
                ))}
              </span>
              <span aria-hidden className="relative block overflow-hidden text-coral">
                <span className="invisible block">Storyteller</span>
                {ROLE_PAIRS.map(([, b], i) => (
                  <span key={b} className={`role-word role-${i} absolute inset-0 block ${i ? "opacity-0" : ""}`}>
                    {b}
                  </span>
                ))}
              </span>
            </h2>
          </div>
        </div>

        <div className="hero-reveal flex items-end justify-between gap-6" style={{ visibility: "hidden" }}>
          <ul className="hero-fade pointer-events-auto hidden flex-col gap-2 sm:flex">
            {socials.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noreferrer" className="link-underline font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted transition-colors hover:text-coral">
                    {s.label}
                  </a>
                ) : (
                  <span className="font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-dim" title="Link coming soon">
                    {s.label} <span className="text-[0.6rem]">· soon</span>
                  </span>
                )}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => scrollTo("#about")}
            className="hero-fade pointer-events-auto group flex flex-col items-center gap-3"
            aria-label="Scroll to About"
          >
            <span className="eyebrow">Scroll</span>
            <span className="relative block h-12 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-coral [animation:scrollcue_1.8s_ease-in-out_infinite]" />
            </span>
          </button>

          <div className="hero-fade pointer-events-auto flex flex-col items-end gap-3">
            <p className="hidden max-w-[30ch] text-right text-sm leading-relaxed text-muted lg:block">{profile.intro}</p>
            <Magnetic>
              <a
                href={profile.cv}
                download
                data-cursor="CV"
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-coral/70 px-6 py-3 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)]"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-coral transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0" />
                <span className="relative transition-colors duration-500 group-hover:text-ink">Download CV</span>
                <svg className="relative transition-colors duration-500 group-hover:text-ink" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path d="M6 1v8m0 0L2.5 5.5M6 9l3.5-3.5M1 11h10" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  );
}
