"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { profile } from "@/lib/content";

/** Oversized editorial headline with masked word reveal. */
export function ContactHero() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready) return;
      gsap.set(root.current, { autoAlpha: 1 });
      if (prefersReducedMotion()) return;
      const split = SplitText.create(".contact-title", { type: "lines,words", mask: "lines", linesClass: "split-line", wordsClass: "split-word" });
      const tl = gsap.timeline({ delay: 0.1 });
      tl.from(".contact-meta", { autoAlpha: 0, y: 16, duration: 0.8 })
        .from(split.words, { yPercent: 120, duration: 1.3, stagger: 0.06, ease: "power4.out" }, "-=0.5")
        .from(".contact-intro", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.1 }, "-=0.9")
        .from(".contact-rule", { scaleX: 0, duration: 1.4, ease: "expo.out" }, "-=1");
      return () => split.revert();
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <header ref={root} className="container-x" style={{ visibility: "hidden" }}>
      <div className="contact-meta flex flex-wrap items-center gap-4">
        <span className="eyebrow !text-coral">Contact</span>
        <span className="h-px w-10 bg-line-strong" />
        <span className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
          </span>
          <span className="eyebrow !text-paper/80">Available for new projects</span>
        </span>
      </div>

      <h1 className="contact-title type-display-xl mt-10">
        Let&apos;s create something <span className="text-coral">meaningful.</span>
      </h1>

      <div className="mt-12 grid gap-8 sm:mt-16 lg:grid-cols-12">
        <p className="contact-intro text-xl leading-relaxed text-paper/85 sm:text-2xl lg:col-span-7">
          Have a brand to build, a campaign to launch or a story to tell in motion? Tell me about your
          project — or a collaboration you have in mind — and let&apos;s talk about how to make it work.
        </p>
        <p className="contact-intro text-sm leading-relaxed text-muted lg:col-span-4 lg:col-start-9 lg:pt-2">
          {profile.role} based in {profile.location}. {profile.availability}.
        </p>
      </div>
      <div className="contact-rule mt-16 h-px origin-left bg-line-strong sm:mt-24" />
    </header>
  );
}
