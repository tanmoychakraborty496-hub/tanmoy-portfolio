"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** "lines" rises masked lines; "words" rises masked words one by one. */
  mode?: "lines" | "words";
  delay?: number;
  /** Start revealing when this fraction of the viewport is reached. */
  start?: string;
};

/**
 * Masked text reveal on scroll (plays once and always ends fully visible).
 *
 * SplitText wraps each line/word in a mask with `overflow: clip` that is
 * exactly one line-height tall. Display glyphs can extend past that box
 * (ascenders, descenders, accents, side bearings), so the masks get a small
 * allowance on every side in globals.css (`.split-line-mask`,
 * `.split-word-mask`) that is cancelled by negative margins — the ink stays
 * inside the clip area without changing the layout. Pieces only translate
 * vertically (no rotation) so corners never swing outside the mask.
 * autoSplit re-flows on resize/font load and keeps the animation's progress.
 */
export function SplitReveal({
  as: Tag = "p",
  children,
  className,
  mode = "lines",
  delay = 0,
  start = "top 85%",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useSite();

  useGSAP(
    () => {
      if (!ready || !ref.current) return;
      gsap.set(ref.current, { autoAlpha: 1 });
      if (prefersReducedMotion()) return;

      const split = SplitText.create(ref.current, {
        type: mode,
        mask: mode,
        linesClass: "split-line",
        wordsClass: "split-word",
        autoSplit: true,
        onSplit(self) {
          const words = mode === "words";
          return gsap.from(words ? self.words : self.lines, {
            yPercent: 110,
            duration: words ? 0.9 : 1.1,
            stagger: words ? 0.03 : 0.08,
            delay,
            ease: "power4.out",
            scrollTrigger: { trigger: ref.current, start, once: true },
          });
        },
      });

      return () => split.revert();
    },
    { dependencies: [ready], scope: ref },
  );

  return (
    // flow-root keeps the masks' negative margins inside this element instead
    // of collapsing through it, so the split text occupies exactly the same
    // space as the plain text.
    <Tag ref={ref} className={className} style={{ visibility: "hidden", display: "flow-root" }}>
      {children}
    </Tag>
  );
}
