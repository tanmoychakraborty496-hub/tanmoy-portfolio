"use client";

import Lenis from "lenis";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type SiteContextValue = {
  /** True once the loader has finished and the page is revealed. */
  ready: boolean;
  setReady: (v: boolean) => void;
  /** Smoothly scroll to a selector / element / position. */
  scrollTo: (target: string | HTMLElement | number) => void;
  lenis: React.RefObject<Lenis | null>;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside <SiteProvider>");
  return ctx;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const lenis = useRef<Lenis | null>(null);

  // Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in sync.
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const instance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.current = instance;

    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  // Lock scrolling until the loader is done.
  useEffect(() => {
    const root = document.documentElement;
    if (ready) {
      root.classList.remove("is-loading");
      lenis.current?.start();
      ScrollTrigger.refresh();
    } else {
      root.classList.add("is-loading");
      lenis.current?.stop();
    }
  }, [ready]);

  const scrollTo = useCallback((target: string | HTMLElement | number) => {
    if (lenis.current) {
      lenis.current.scrollTo(target, {
        offset: 0,
        duration: 1.4,
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
      return;
    }
    if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      el?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const value = useMemo(
    () => ({ ready, setReady, scrollTo, lenis }),
    [ready, scrollTo],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
