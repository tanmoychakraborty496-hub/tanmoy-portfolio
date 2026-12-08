"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Custom cursor: a small coral dot + a trailing ring.
 * Add `data-cursor="View"` (any label) to an element to morph the ring
 * into a labelled disc; `data-cursor="hide"` hides it (e.g. on 3D canvas).
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- enabling depends on browser-only media queries
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.5, ease: "power3" });

    let current: string | null = null;
    let shown = false;
    let last = { x: 0, y: 0 };
    const labelFor = (el: Element | null) => {
      const target = el?.closest<HTMLElement>("[data-cursor], a, button");
      return target ? (target.dataset.cursor ?? "link") : null;
    };
    // e.g. after the element under a still pointer is removed (loader exit).
    const refresh = () => {
      const next = labelFor(document.elementFromPoint(last.x, last.y));
      if (next !== current) {
        current = next;
        setLabel(next);
      }
    };
    const move = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      if (!shown) {
        shown = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        gsap.to(wrap.current, { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor], a, button",
      );
      const next = target
        ? (target.dataset.cursor ?? "link")
        : null;
      if (next !== current) {
        current = next;
        setLabel(next);
      }
    };
    const leave = () => gsap.to(wrap.current, { autoAlpha: 0, duration: 0.2 });
    const enter = () => shown && gsap.to(wrap.current, { autoAlpha: 1, duration: 0.2 });

    window.addEventListener("pointermove", move);
    window.addEventListener("tc:cursor-refresh", refresh);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("tc:cursor-refresh", refresh);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  const isLabel = label && label !== "link" && label !== "hide";
  const isLink = label === "link";
  const hidden = label === "hide";

  return (
    <div ref={wrap} aria-hidden className={enabled ? "invisible" : "hidden"}>
      {/* invisible until the first pointer move */}
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[100] -ml-1 -mt-1 h-2 w-2 rounded-full bg-coral transition-opacity duration-300"
        style={{ opacity: isLabel || hidden ? 0 : 1 }}
      />
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[99]"
      >
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-sans font-semibold text-[0.65rem] uppercase tracking-[var(--tracking-label)] transition-all duration-500 ease-[var(--ease-out-expo)] ${
            isLabel
              ? "h-24 w-24 bg-coral text-ink"
              : isLink
                ? "h-14 w-14 border border-coral/70 bg-coral/10"
                : hidden
                  ? "h-0 w-0 border-0"
                  : "h-9 w-9 border border-paper/30"
          }`}
        >
          {isLabel ? label : null}
        </div>
      </div>
    </div>
  );
}
