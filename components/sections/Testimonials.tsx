"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { testimonials, workflowSteps } from "@/lib/content";

const EASE = "ease-[var(--ease-out-expo)]";

function Star({ on, delay }: { on: boolean; delay: number }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={`h-4 w-4 fill-[#E3BE74] transition-[opacity,translate] duration-[400ms] ${EASE} motion-reduce:translate-y-0 ${
        on ? "translate-y-0 opacity-90" : "translate-y-1 opacity-0"
      }`}
      style={{ transitionDelay: on ? `${220 + delay}ms` : "0ms" }}
    >
      <path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.2l-4.94 2.6.94-5.5-4-3.9 5.53-.8L10 1.6z" />
    </svg>
  );
}

/**
 * Two-panel testimonial showcase: a client selector (tabs) and a large
 * quote panel. Click/tap/arrow keys select; on desktop, hovering a client
 * previews it until the pointer leaves the list. All three quotes share one
 * grid cell, so the panel is always as tall as the longest — no jumps when
 * switching, and the outgoing/incoming quotes cross-fade.
 */
function ClientShowcase() {
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? selected;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = testimonials.length;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="mt-14 grid gap-5 lg:grid-cols-12 lg:gap-6">
      {/* ── Selector ── */}
      <div
        role="tablist"
        aria-label="Clients"
        aria-orientation="vertical"
        onPointerLeave={() => setPreview(null)}
        className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:col-span-4 lg:flex lg:flex-col"
      >
        {testimonials.map((t, i) => {
          const active = shown === i;
          return (
            <button
              key={t.name}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`client-tab-${i}`}
              aria-selected={selected === i}
              aria-controls="client-panel"
              tabIndex={selected === i ? 0 : -1}
              onClick={() => {
                setSelected(i);
                setPreview(null);
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={`group relative flex w-[78%] shrink-0 snap-start items-center gap-4 rounded-media border p-2.5 pr-5 text-left transition-[border-color,background-color] duration-[400ms] ${EASE} sm:w-[46%] md:w-auto lg:flex-1 ${
                active
                  ? "border-coral/60 bg-[rgba(44,54,47,0.9)]"
                  : "border-[rgba(165,200,175,0.14)] bg-[rgba(36,41,38,0.6)] hover:border-[rgba(165,200,175,0.3)]"
              }`}
            >
              <span className="relative aspect-[5/6] w-[4.75rem] shrink-0 overflow-hidden rounded-card bg-surface lg:aspect-auto lg:w-[clamp(6.5rem,10vw,9rem)] lg:self-stretch">
                <Image
                  src={t.photo.src}
                  alt=""
                  fill
                  sizes="120px"
                  className={`object-cover transition-[filter,scale] duration-[500ms] ${EASE} motion-reduce:transition-none ${
                    active ? "scale-[1.04] grayscale-0 brightness-100" : "scale-100 grayscale-[45%] brightness-[0.8]"
                  }`}
                  style={{ objectPosition: t.photo.position }}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[clamp(1.25rem,1.7vw,1.6rem)] font-semibold leading-tight text-paper">{t.name}</span>
                <span className="mt-1 block text-xs leading-snug text-muted">{t.role}</span>
              </span>
              {/* plus → coral arrow pointing at the panel when active */}
              <span
                aria-hidden
                className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-[400ms] ${EASE} ${
                  active ? "border-coral/70 text-coral" : "border-[rgba(165,200,175,0.25)] text-muted group-hover:text-paper"
                }`}
              >
                <svg viewBox="0 0 16 16" className={`absolute h-3 w-3 transition-[opacity,rotate] duration-[400ms] ${EASE} ${active ? "rotate-90 opacity-0" : "opacity-100"}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M8 2v12M2 8h12" />
                </svg>
                <svg viewBox="0 0 16 16" className={`absolute h-3 w-3 transition-[opacity,translate] duration-[400ms] ${EASE} ${active ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 8h12M9 3l5 5-5 5" />
                </svg>
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Testimonial panel ── */}
      <div
        id="client-panel"
        role="tabpanel"
        aria-labelledby={`client-tab-${selected}`}
        className="relative overflow-hidden rounded-media border border-[rgba(165,200,175,0.16)] bg-[linear-gradient(160deg,rgba(48,58,51,0.95),rgba(33,38,35,0.97))] p-7 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)] sm:p-10 lg:col-span-8 lg:p-12 xl:p-14"
      >
        {/* soft ambient light */}
        <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-coral/10 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[rgba(150,200,160,0.08)] blur-3xl" />

        <div className="relative flex items-center justify-between gap-4">
          <p className="eyebrow flex items-center gap-3 text-coral">
            <span aria-hidden className="h-px w-8 bg-coral" />
            Client testimonial
          </p>
          <p className="font-sans text-xs font-semibold tabular-nums text-muted" aria-hidden>
            <span className="text-paper">0{shown + 1}</span> / 0{testimonials.length}
          </p>
        </div>

        <span aria-hidden className="relative mt-6 block h-[4.5rem] font-display text-[7rem] leading-none text-coral lg:mt-8">
          &ldquo;
        </span>

        {/* all quotes stacked in one cell — cross-fade, constant height */}
        <div className="relative grid">
          {testimonials.map((t, i) => {
            const on = shown === i;
            return (
              <figure
                key={t.name}
                aria-hidden={!on}
                className={`flex flex-col [grid-area:1/1] transition-[opacity,translate] duration-[450ms] ${EASE} motion-reduce:translate-y-0 ${
                  on ? "translate-y-0 opacity-100 delay-[80ms]" : "pointer-events-none translate-y-3 opacity-0"
                }`}
              >
                <blockquote className="font-display max-w-[32ch] text-[clamp(1.55rem,2.6vw,2.5rem)] font-medium leading-[1.32] text-paper">
                  {t.quote}
                </blockquote>
                <figcaption className="flex flex-wrap items-end justify-between gap-6 border-t border-[rgba(165,200,175,0.14)] pt-6 [margin-top:clamp(2.5rem,5vw,4rem)]">
                  <span className="flex items-center gap-4">
                    <span className="relative h-14 w-14 overflow-hidden rounded-full ring-1 ring-coral/40">
                      <Image
                        src={t.photo.src}
                        alt=""
                        fill
                        sizes="56px"
                        className={`object-cover transition-[scale] duration-[600ms] ${EASE} motion-reduce:transition-none ${on ? "scale-100" : "scale-110"}`}
                        style={{ objectPosition: t.photo.position }}
                      />
                    </span>
                    <span>
                      <span className="block text-base font-semibold text-paper">{t.name}</span>
                      <span className="mt-0.5 block text-sm text-muted">{t.role}</span>
                    </span>
                  </span>
                  <span className="flex gap-1.5" role="img" aria-label="Rated 5 out of 5">
                    {[0, 1, 2, 3, 4].map((j) => (
                      <Star key={j} on={on} delay={j * 50} />
                    ))}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Workflow + client words (both from the existing Framer site). */
export function Testimonials() {
  return (
    <section id="process" className="relative section-y" aria-labelledby="process-title">
      <div className="container-x">
        <SectionLabel index="07" title="Process & kind words" id="process-title" />

        <Reveal className="mt-14 grid gap-px overflow-hidden rounded-media border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {workflowSteps.map((s, i) => (
            <div key={s.title} className="group relative bg-ink p-7 transition-colors duration-500 hover:bg-surface sm:p-8">
              <span className="font-sans text-xs font-semibold tabular-nums text-coral">0{i + 1}.</span>
              <h3 className="font-display mt-10 text-2xl font-semibold">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.text}</p>
              <span className="absolute bottom-0 left-0 h-px w-0 bg-coral transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:w-full" />
            </div>
          ))}
        </Reveal>

        {/* ── What Clients Say ── */}
        <div className="mt-[var(--space-section)]">
          <p className="eyebrow flex items-center gap-3 text-coral">
            <span aria-hidden className="h-px w-8 bg-coral" />
            Testimonials
          </p>
          <h2 id="testimonials-title" className="type-section mt-5">
            What Clients <span className="text-coral">Say</span>
          </h2>
        </div>

        <ClientShowcase />
      </div>
    </section>
  );
}
