"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, FocusEvent, MouseEvent, TouchEvent } from "react";

type Props = ComponentProps<typeof Link>;

/**
 * Drop-in replacement for next/link that prefetches only on intent (hover,
 * keyboard focus or touch) instead of whenever the link scrolls into view.
 * Navigation itself is unchanged; it just avoids background downloads of
 * pages the visitor never opens, which matters on slow connections.
 */
export default function IntentLink({ href, onMouseEnter, onFocus, onTouchStart, ...rest }: Props) {
  const router = useRouter();
  const target = typeof href === "string" ? href : (href.pathname ?? "");
  const prefetch = () => {
    // Only same-site pages; skip pure in-page anchors.
    if (target.startsWith("/") && !target.startsWith("//")) router.prefetch(target);
  };
  return (
    <Link
      href={href}
      prefetch={false}
      onMouseEnter={(e: MouseEvent<HTMLAnchorElement>) => {
        prefetch();
        onMouseEnter?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => {
        prefetch();
        onFocus?.(e);
      }}
      onTouchStart={(e: TouchEvent<HTMLAnchorElement>) => {
        prefetch();
        onTouchStart?.(e);
      }}
      {...rest}
    />
  );
}
