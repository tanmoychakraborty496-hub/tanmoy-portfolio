"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { profile } from "@/lib/content";

import { SCENE_READY_EVENT } from "@/components/three/sceneState";

/**
 * Intro loader — name marquee, 0→100 counter, self-drawing TC monogram,
 * then an "Enter" button. Auto-enters after a short pause.
 *
 * Exit is two-phase so the transition never stutters:
 *  1. setReady(true) while the loader still fully covers the page — every
 *     section's GSAP setup, SplitText and the ScrollTrigger refresh happen
 *     here, out of sight, with nothing animating.
 *  2. Two frames later (setup done), the UI fades and the curtain lifts as
 *     one transform; the hero entrance is timed to play as it uncovers.
 */
export function Loader() {
  const { ready, setReady } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [complete, setComplete] = useState(false);
  const [gone, setGone] = useState(ready);
  const exiting = useRef(false);

  // Count to 100: race the 3D scene + window load, with a min duration so it never flashes.
  useEffect(() => {
    if (gone) return;
    const state = { v: 0 };
    let sceneReady = false;
    let windowLoaded = document.readyState === "complete";

    const toTarget = (target: number, duration: number) =>
      gsap.to(state, {
        v: target,
        duration,
        ease: "power2.out",
        overwrite: true,
        onUpdate: () => {
          if (counter.current) counter.current.textContent = String(Math.round(state.v)).padStart(2, "0");
        },
        onComplete: () => {
          if (target === 100) setComplete(true);
        },
      });

    const maybeFinish = () => {
      if (sceneReady && windowLoaded) toTarget(100, 0.45);
    };

    // Fluid run-up to 90 (no long stall), then finish as soon as the scene
    // and window are ready.
    toTarget(prefersReducedMotion() ? 100 : 90, prefersReducedMotion() ? 0.2 : 1.5);

    const onScene = () => {
      sceneReady = true;
      maybeFinish();
    };
    const onLoad = () => {
      windowLoaded = true;
      maybeFinish();
    };
    window.addEventListener(SCENE_READY_EVENT, onScene);
    window.addEventListener("load", onLoad);
    // Safety net: never block the site for more than ~6s (e.g. WebGL unavailable).
    const safety = window.setTimeout(() => toTarget(100, 0.45), 6000);

    return () => {
      window.removeEventListener(SCENE_READY_EVENT, onScene);
      window.removeEventListener("load", onLoad);
      window.clearTimeout(safety);
      gsap.killTweensOf(state);
    };
  }, [gone]);

  // Intro: monogram stroke draw + marquee fade.
  useGSAP(
    () => {
      if (gone) return;
      const paths = gsap.utils.toArray<SVGPathElement>(".tc-path");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      if (prefersReducedMotion()) {
        gsap.set(paths, { strokeDashoffset: 0 });
        gsap.set(".tc-fill", { opacity: 1 });
        return;
      }
      gsap
        .timeline()
        .from(".loader-marquee", { autoAlpha: 0, yPercent: 30, duration: 0.8, ease: "power3.out" })
        .to(paths, { strokeDashoffset: 0, duration: 1.1, stagger: 0.12, ease: "power2.inOut" }, 0.05)
        .to(".tc-fill", { opacity: 1, duration: 0.4 }, "-=0.25");
    },
    { scope: root, dependencies: [gone] },
  );

  // Phase 1: reveal the page *under* the loader (heavy setup, off-screen).
  const enter = () => {
    if (exiting.current) return;
    exiting.current = true;
    setReady(true);
  };

  // Phase 2: once that commit has painted, lift the curtain.
  useEffect(() => {
    if (!ready || gone || !exiting.current) return;
    let tl: gsap.core.Timeline | undefined;
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const reduce = prefersReducedMotion();
        tl = gsap.timeline({
          onComplete: () => {
            setGone(true);
            // The Enter button vanished from under the pointer — let the
            // custom cursor re-read what it is over.
            window.dispatchEvent(new Event("tc:cursor-refresh"));
          },
        });
        tl.to(".loader-ui", { autoAlpha: 0, y: reduce ? 0 : -16, duration: reduce ? 0.2 : 0.3, ease: "power2.in" });
        if (reduce) tl.to(".loader-curtain", { autoAlpha: 0, duration: 0.3 }, 0.1);
        else tl.to(".loader-curtain", { yPercent: -100, duration: 0.55, ease: "power3.inOut", force3D: true }, 0.08);
      }),
    );
    return () => {
      cancelAnimationFrame(raf);
      tl?.kill();
    };
  }, [ready, gone]);

  // Auto-enter shortly after completion.
  useEffect(() => {
    if (!complete) return;
    const t = window.setTimeout(enter, prefersReducedMotion() ? 0 : 1600);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") enter();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete]);

  if (gone) return null;

  const marquee = `${profile.firstName} ${profile.lastName} — ${profile.role} — `;

  return (
    <div ref={root} className="fixed inset-0 z-[80]" aria-live="polite" aria-label="Loading portfolio">
      {/* Curtain (the two panels) — lifts as one transform on exit */}
      <div className="loader-curtain absolute inset-0 will-change-transform">
        <div className="loader-panel absolute inset-x-0 top-0 h-1/2 bg-surface" />
        <div className="loader-panel absolute inset-x-0 bottom-0 h-1/2 bg-surface" />
      </div>

      <div className="loader-ui absolute inset-0 flex flex-col">
        <header className="container-x flex items-center justify-between pt-6">
          <span className="eyebrow">{profile.fullName}</span>
          <span className="eyebrow hidden sm:inline">Portfolio — {profile.location}</span>
        </header>

        {/* Monogram */}
        <div className="flex flex-1 items-center justify-center">
          <svg viewBox="0 0 220 120" className="w-[min(46vw,260px)]" aria-hidden>
            {/* T */}
            <path className="tc-path" d="M10 14 H100 M55 14 V108" stroke="var(--color-paper)" strokeWidth="6" fill="none" strokeLinecap="round" />
            {/* C */}
            <path
              className="tc-path"
              d="M205 30 A46 46 0 1 0 205 92"
              stroke="var(--color-coral)"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <circle className="tc-fill" cx="206" cy="108" r="6" fill="var(--color-coral)" opacity="0" />
          </svg>
        </div>

        {/* Marquee */}
        <div className="loader-marquee overflow-hidden whitespace-nowrap border-y border-line py-4">
          <div className="marquee-track inline-flex" style={{ ["--marquee-duration" as string]: "22s" }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="font-display pr-8 text-[clamp(2.5rem,8vw,7rem)] font-semibold leading-none">
                {marquee}
              </span>
            ))}
          </div>
        </div>

        <footer className="container-x flex items-end justify-between gap-6 py-6 sm:py-10">
          <div className="flex flex-col">
            <span className="eyebrow mb-2">Loading</span>
            <span className="font-display text-6xl font-semibold tabular-nums sm:text-8xl">
              <span ref={counter}>00</span>
              <span className="text-coral">%</span>
            </span>
          </div>

          <button
            type="button"
            onClick={enter}
            disabled={!complete}
            data-cursor="Enter"
            className={`group relative overflow-hidden rounded-full border px-8 py-4 font-sans text-xs font-semibold uppercase tracking-[var(--tracking-label)] transition-[opacity,border-color,color] duration-500 sm:px-12 sm:py-5 ${
              complete
                ? "border-coral text-paper opacity-100"
                : "pointer-events-none border-line text-dim opacity-60"
            }`}
          >
            <span className="absolute inset-0 translate-y-full rounded-full bg-coral transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0" />
            <span className="relative transition-colors duration-500 group-hover:text-ink">
              {complete ? "Enter — Welcome" : "Preparing"}
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
}
