"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Media } from "@/lib/content";

type Props = {
  media: Media;
  className?: string;
  sizes?: string;
  preload?: boolean;
  /** Fill the parent box (object-cover) instead of keeping intrinsic ratio. */
  fill?: boolean;
  /** For videos: play only while hovered (otherwise autoplay muted in view). */
  hoverPlay?: boolean;
};

/**
 * Renders an image, a video, or a designed placeholder.
 * Real assets keep their original aspect ratio unless `fill` is set.
 */
export function MediaView({
  media,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  preload,
  fill,
  hoverPlay,
}: Props) {
  if (media.kind === "placeholder") {
    return <Placeholder media={media} className={className} fill={fill} />;
  }

  if (media.kind === "video") {
    return (
      <VideoView media={media} className={className} fill={fill} hoverPlay={hoverPlay} />
    );
  }

  if (fill) {
    return (
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes={sizes}
        preload={preload}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <Image
      src={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      sizes={sizes}
      preload={preload}
      className={`h-auto w-full ${className}`}
    />
  );
}

function VideoView({
  media,
  className,
  fill,
  hoverPlay,
}: {
  media: Extract<Media, { kind: "video" }>;
  className: string;
  fill?: boolean;
  hoverPlay?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || hoverPlay) return;
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hoverPlay]);

  return (
    <video
      ref={ref}
      src={media.src}
      poster={media.poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={media.alt}
      width={media.width}
      height={media.height}
      onMouseEnter={hoverPlay ? (e) => e.currentTarget.play().catch(() => {}) : undefined}
      onMouseLeave={hoverPlay ? (e) => e.currentTarget.pause() : undefined}
      className={
        fill
          ? `absolute inset-0 h-full w-full object-cover ${className}`
          : `h-auto w-full ${className}`
      }
    />
  );
}

/** A considered placeholder — replace via lib/content.ts when assets arrive. */
function Placeholder({
  media,
  className,
  fill,
}: {
  media: Extract<Media, { kind: "placeholder" }>;
  className: string;
  fill?: boolean;
}) {
  const isVideo = media.type === "video";
  return (
    <div
      role="img"
      aria-label={media.label}
      className={`group/ph isolate overflow-hidden bg-surface-elevated ${
        fill ? "absolute inset-0" : "relative w-full"
      } ${className}`}
      style={fill ? undefined : { aspectRatio: media.ratio }}
    >
      {/* soft coral glow */}
      <div className="absolute -left-1/4 -top-1/4 h-[90%] w-[90%] rounded-full bg-coral/25 blur-[80px]" />
      <div className="absolute -bottom-1/3 -right-1/4 h-[70%] w-[70%] rounded-full bg-coral-soft/10 blur-[90px]" />
      {/* editorial grid */}
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(242 235 221 / .25) 1px, transparent 1px), linear-gradient(to bottom, rgb(242 235 221 / .25) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {/* shimmer */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent [animation:shimmer_3.2s_ease-in-out_infinite]" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line-strong bg-ink/60 backdrop-blur">
          {isVideo ? (
            <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden>
              <path d="M13 8 1 15V1l12 7Z" fill="var(--color-coral)" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="var(--color-coral)" strokeWidth="1.6" />
              <circle cx="8.5" cy="8.5" r="1.8" fill="var(--color-coral)" />
              <path d="m21 15-5-5L5 21" stroke="var(--color-coral)" strokeWidth="1.6" />
            </svg>
          )}
        </span>
        <span className="eyebrow max-w-[22ch] !text-[0.65rem] text-paper/70">{media.label}</span>
      </div>
    </div>
  );
}
