"use client";

import { useRef } from "react";
import { gsap, Draggable, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MediaView } from "@/components/ui/MediaView";
import { playground } from "@/lib/content";

/** Hand-placed scatter positions for the desktop board (percent of board). */
// One entry per `playground` item, in the same order (three loose rows).
const LAYOUT = [
  { x: 2, y: 5, w: 19, r: -6 },
  { x: 23, y: 3, w: 11, r: 4 },
  { x: 36, y: 8, w: 12, r: -3 },
  { x: 50, y: 4, w: 11, r: 6 },
  { x: 4, y: 37, w: 11, r: 5 },
  { x: 19, y: 40, w: 11, r: -7 },
  { x: 34, y: 35, w: 10, r: 3 },
  { x: 48, y: 39, w: 11, r: -5 },
  { x: 9, y: 66, w: 11, r: -4 },
  { x: 25, y: 67, w: 13, r: 6 },
  { x: 42, y: 63, w: 10, r: -2 },
  { x: 63, y: 36, w: 11, r: 7 },
  { x: 57, y: 67, w: 11, r: 4 },
  { x: 74, y: 66, w: 12, r: -6 },
  { x: 84, y: 4, w: 11, r: 5 },
  { x: 80, y: 35, w: 11, r: -3 },
  { x: 63, y: 9, w: 18, r: -4 },
];

export function Playground() {
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".pg-item");
        if (!prefersReducedMotion()) {
          gsap.from(items, {
            y: 140,
            rotate: () => gsap.utils.random(-25, 25),
            autoAlpha: 0,
            duration: 1.4,
            ease: "expo.out",
            stagger: { each: 0.05, from: "random" },
            scrollTrigger: { trigger: board.current, start: "top 75%", once: true },
          });
        }
        let z = 10;
        const drags = Draggable.create(items, {
          bounds: board.current,
          inertia: true,
          // Clicks on the video card's play button / controls play it instead of dragging.
          dragClickables: false,
          edgeResistance: 0.75,
          onPress() {
            z += 1;
            gsap.set(this.target, { zIndex: z });
            gsap.to(this.target, { scale: 1.05, rotate: 0, duration: 0.35, ease: "power3.out" });
          },
          onRelease() {
            gsap.to(this.target, {
              scale: 1,
              rotate: gsap.utils.random(-6, 6),
              duration: 0.6,
              ease: "elastic.out(1, 0.5)",
            });
          },
        });
        return () => drags.forEach((d) => d.kill());
      });
      mm.add("(max-width: 1023px)", () => {
        if (prefersReducedMotion()) return;
        gsap.from(".pg-m-item", {
          y: 50,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.06,
          scrollTrigger: { trigger: ".pg-mobile", start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="playground" className="relative section-y" aria-labelledby="playground-title">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel as="h2" id="playground-title">
          Creative playground
        </SectionLabel>
            <p className="type-section mt-6">
              Play<span className="text-coral">ground</span>
            </p>
          </div>
          <p className="max-w-sm text-muted">
            Experiments, posters, illustrations and animations.{" "}
            <span className="hidden text-paper lg:inline">Drag things around — it&apos;s a playground.</span>
          </p>
        </div>
      </div>

      {/* Desktop: draggable board */}
      <div className="container-x mt-14 hidden lg:block">
        <div
          ref={board}
          className="relative h-[min(100vh,880px)] overflow-hidden rounded-media border border-line bg-surface"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgb(242 235 221 / 0.08) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        >
          <span className="eyebrow pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2">
            ← Drag to explore →
          </span>
          {playground.map((m, i) => {
            const l = LAYOUT[i % LAYOUT.length];
            return (
              <div
                key={i}
                data-cursor="Drag"
                className="pg-item absolute cursor-grab touch-none select-none overflow-hidden rounded-card shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10 active:cursor-grabbing"
                style={{
                  left: `${l.x}%`,
                  top: `${l.y}%`,
                  width: `${l.w}%`,
                  transform: `rotate(${l.r}deg)`,
                  zIndex: i + 1,
                }}
              >
                {m.kind === "video" ? (
                  <div data-clickable="true">
                    <MediaView media={m} sizes="25vw" />
                  </div>
                ) : (
                  <div className="pointer-events-none">
                    <MediaView media={m} sizes="25vw" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile / tablet: masonry */}
      <div className="pg-mobile container-x mt-12 columns-2 gap-3 sm:columns-3 lg:hidden">
        {playground.map((m, i) => (
          <div key={i} className="pg-m-item mb-3 break-inside-avoid overflow-hidden rounded-card ring-1 ring-white/10">
            <MediaView media={m} sizes="(max-width: 640px) 50vw, 33vw" />
          </div>
        ))}
      </div>
    </section>
  );
}
