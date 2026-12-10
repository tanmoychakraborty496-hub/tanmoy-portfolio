"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/content";

/**
 * A video poster resized through the image optimizer (WebP, q75) instead of
 * the full-size original: 828px wide for portrait videos, 1080px for wide ones.
 */
function optimizedPoster(src: string | undefined, width: number, height: number) {
  if (!src) return undefined;
  const target = width > height ? 1080 : 828;
  // Fixed-width getImageProps returns the 2x URL as `src`, so ask for half.
  const w = Math.round(Math.min(target, width) / 2);
  return getImageProps({ src, alt: "", width: w, height: Math.round((w * height) / width) }).props.src;
}

/** True once the element is within `margin` of the viewport (then stays true). */
function useNearViewport<T extends Element>(ref: React.RefObject<T | null>, margin = "800px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}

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
  const userControlled = Boolean(media.controls);
  // Click-to-play videos: the overlay play button shows until playback starts
  // (and again after the video ends).
  const [started, setStarted] = useState(false);
  const poster = optimizedPoster(media.poster, media.width, media.height);
  // Click-to-play posters are fetched only as the video nears the screen.
  const near = useNearViewport(ref);

  useEffect(() => {
    const el = ref.current;
    if (!el || hoverPlay || userControlled) return;
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hoverPlay, userControlled]);

  if (userControlled) {
    // Click-to-play with sound: no autoplay, no loop, nothing fetched until
    // played. Starting one pauses any other playing video on the page.
    return (
      <div className={fill ? "absolute inset-0" : "relative"}>
        <video
          ref={ref}
          src={media.src}
          poster={near ? poster : undefined}
          controls
          playsInline
          preload="none"
          aria-label={media.alt}
          width={media.width}
          height={media.height}
          onPlay={(e) => {
            setStarted(true);
            const self = e.currentTarget;
            document.querySelectorAll("video").forEach((v) => {
              if (v !== self && v.controls && !v.paused) v.pause();
            });
          }}
          onEnded={() => setStarted(false)}
          className={
            fill
              ? `absolute inset-0 h-full w-full bg-ink object-cover ${className}`
              : `block h-auto w-full bg-ink ${className}`
          }
        />
        {!started ? (
          <button
            type="button"
            data-cursor="Play"
            aria-label={`Play video: ${media.alt}`}
            onClick={() => {
              const el = ref.current;
              if (!el) return;
              setStarted(true);
              el.play()
                .then(() => el.focus({ preventScroll: true }))
                .catch(() => setStarted(false));
            }}
            className="group/play absolute inset-0 flex items-center justify-center bg-ink/10 transition-colors duration-300 hover:bg-ink/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-coral"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line-strong bg-ink/60 backdrop-blur transition-transform duration-300 group-hover/play:scale-110 sm:h-20 sm:w-20">
              <svg width="20" height="22" viewBox="0 0 14 16" fill="none" aria-hidden className="translate-x-[2px]">
                <path d="M13 8 1 15V1l12 7Z" fill="var(--color-coral)" />
              </svg>
            </span>
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <video
      ref={ref}
      src={media.src}
      poster={poster}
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
