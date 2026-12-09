"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { tools } from "@/lib/content";

const ToolBalls = dynamic(() => import("@/components/three/ToolBalls"), { ssr: false });

/** Toolkit — physics balls (desktop & tablet) + accessible list. */
export function Toolkit() {
  const ref = useRef<HTMLElement>(null);
  const [mount, setMount] = useState(false);

  // Only load the physics engine when the section is near.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMount(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="toolkit" className="relative overflow-hidden section-y" aria-labelledby="toolkit-title">
      <div className="container-x relative z-10 pointer-events-none">
        <SectionLabel as="h2" id="toolkit-title">
          Toolkit
        </SectionLabel>
        <p className="type-section mt-6">
          My <span className="text-coral">toolkit</span>
        </p>
        <ul className="mt-6 flex max-w-xl flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          {tools.map((t) => (
            <li key={t.name}>{t.name}</li>
          ))}
        </ul>
      </div>
      <div className="relative mt-6 h-[70vh] min-h-[460px] w-full">
        {mount ? <ToolBalls active={mount} /> : null}
      </div>
    </section>
  );
}
