"use client";

import { useEffect } from "react";
import { useSite } from "./SiteProvider";

/** Pages without the intro loader call this to reveal content immediately. */
export function MarkReady() {
  const { setReady } = useSite();
  useEffect(() => {
    setReady(true);
    window.scrollTo(0, 0);
  }, [setReady]);
  return null;
}
