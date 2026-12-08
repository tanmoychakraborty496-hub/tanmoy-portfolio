"use client";

import { useId, useState } from "react";
import { useSite } from "@/components/providers/SiteProvider";

const FAQS = [
  {
    q: "What services do you offer?",
    a: "I specialize in brand identity, graphic design, social media creatives, marketing campaigns, promotional materials, motion graphics, and digital visual communication.",
  },
  {
    q: "What is your typical project turnaround time?",
    a: "It depends on the project’s scope. Most design projects take a few days to a couple of weeks, while larger branding and campaign projects may require more time. I’ll always share an estimated timeline upfront.",
  },
  {
    q: "Do you offer ongoing support after project completion?",
    a: "Yes. I offer ongoing creative support and collaboration for brands that need consistent design, marketing creatives, and visual communication.",
  },
  {
    q: "How do you handle revisions during a project?",
    a: "I follow a collaborative process where your feedback is part of the creative journey. Revisions are handled according to the agreed project scope to ensure the final outcome meets expectations.",
  },
  {
    q: "Do you offer branding services?",
    a: "Yes. I work on logo design, complete brand identity systems, typography, colour systems, brand guidelines, and social media branding.",
  },
];

const EASE = "ease-[var(--ease-out-expo)]";
const CARD = "rounded-[1.125rem] border border-line bg-surface";

/**
 * FAQ — intro + contact card (left, ~35%) and a single-open accordion
 * (right, ~65%). Panels open with grid-rows 0fr → 1fr + opacity (no JS
 * height measuring); stacks to intro → questions → contact card on mobile.
 */
export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const { scrollTo } = useSite();
  const uid = useId();

  return (
    <section id="faq" className="relative section-y" aria-labelledby="faq-title">
      <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] lg:gap-x-[clamp(3rem,6vw,6rem)] lg:gap-y-10">
        {/* Intro */}
        <div className="lg:col-start-1 lg:row-start-1">
          <span className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3.5 py-1.5 font-sans text-[0.68rem] font-semibold uppercase tracking-[var(--tracking-label)] text-paper/85">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-coral" />
            FAQ
          </span>
          <h2
            id="faq-title"
            className="font-display mt-6 max-w-[14ch] text-[clamp(2.1rem,3.8vw,3.4rem)] font-semibold leading-[1.08] text-paper"
          >
            Answers to the questions that come up <span className="text-coral">most.</span>
          </h2>
          <p className="mt-6 max-w-[34ch] leading-relaxed text-muted">
            Everything you need to know about working together, creative services, and bringing your ideas to life.
          </p>
        </div>

        {/* Accordion */}
        <ul className="flex flex-col gap-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            const btn = `${uid}-q${i}`;
            const panel = `${uid}-a${i}`;
            return (
              <li
                key={f.q}
                className={`${CARD} transition-[border-color,background-color] duration-[400ms] ${EASE} ${
                  isOpen ? "border-coral/40 bg-surface-elevated" : "hover:border-line-strong"
                }`}
              >
                <h3>
                  <button
                    id={btn}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 px-5 py-5 text-left sm:px-7 sm:py-6"
                  >
                    <span className="font-sans text-[clamp(0.98rem,1.25vw,1.1rem)] font-semibold leading-snug text-paper">
                      {f.q}
                    </span>
                    <span
                      aria-hidden
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-[400ms] ${EASE} ${
                        isOpen ? "border-coral bg-coral text-ink" : "border-line-strong text-paper/80"
                      }`}
                    >
                      <svg
                        viewBox="0 0 14 14"
                        className={`h-3.5 w-3.5 transition-[rotate] duration-[400ms] ${EASE} ${isOpen ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 5.25 7 9.25l4-4" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  id={panel}
                  role="region"
                  aria-labelledby={btn}
                  className={`grid transition-[grid-template-rows,opacity] duration-[400ms] ${EASE} motion-reduce:transition-none ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden" inert={!isOpen}>
                    <p className="max-w-[62ch] px-5 pb-6 text-[0.95rem] leading-relaxed text-muted sm:px-7 sm:pb-7">{f.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Contact card */}
        <div className={`${CARD} relative overflow-hidden p-6 sm:p-8 lg:col-start-1 lg:row-start-2 lg:self-end`}>
          <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-coral/10 blur-3xl" />
          <p className="font-display relative text-[clamp(1.5rem,2vw,1.85rem)] font-semibold text-paper">Got Questions?</p>
          <p className="relative mt-3 text-sm leading-relaxed text-muted">
            Can&apos;t find what you&apos;re looking for? Reach out — I&apos;m happy to help.
          </p>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#contact");
            }}
            className="link-underline group relative mt-6 inline-flex items-center gap-2 font-sans text-sm font-semibold text-coral"
          >
            Contact me
            <span aria-hidden className={`transition-[translate] duration-[400ms] ${EASE} group-hover:translate-x-1`}>
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
