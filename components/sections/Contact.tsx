"use client";

import Link from "@/components/ui/IntentLink";
import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { Magnetic } from "@/components/ui/Magnetic";
import { profile, socials } from "@/lib/content";
import { EmailLink } from "@/components/ui/EmailLink";
import { copyText, launchEmail } from "@/lib/email";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const { ready, scrollTo } = useSite();
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      gsap.from(".cta-word", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { trigger: ".cta-title", start: "top 85%", once: true },
      });
      gsap.from(".contact-col", {
        y: 40,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.1,
        scrollTrigger: { trigger: ".contact-grid", start: "top 85%", once: true },
      });
    },
    { scope: root, dependencies: [ready] },
  );

  const copy = async () => {
    if (await copyText(profile.email)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } else {
      launchEmail({ to: profile.email });
    }
  };

  return (
    <section ref={root} id="contact" className="relative overflow-hidden pt-[var(--space-section)]" aria-labelledby="contact-title">
      <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-[50vmax] w-[50vmax] -translate-x-1/2 rounded-full bg-coral/15 blur-[140px]" />

      <div className="container-x relative">
        <SectionLabel className="mb-6">Have a project in mind?</SectionLabel>
        <h2 id="contact-title" className="cta-title type-display-xl">
          {["Let's", "create"].map((w, i) => (
            <span key={w} className="block overflow-hidden">
              <span className={`cta-word inline-block ${i ? "text-coral" : ""}`}>{w}</span>
            </span>
          ))}
        </h2>

        <div className="contact-grid mt-16 grid gap-12 pt-12 sm:mt-24 md:grid-cols-3">
          <div className="contact-col flex flex-col gap-3">
            <span className="eyebrow">Email</span>
            <EmailLink to={profile.email} className="link-underline break-all text-lg transition-colors hover:text-coral sm:text-xl">
              {profile.email}
            </EmailLink>
            <button type="button" onClick={copy} className="link-underline self-start font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted transition-colors hover:text-coral">
              {copied ? "Copied ✓" : "Copy address"}
            </button>
          </div>

          <div className="contact-col flex flex-col gap-3">
            <span className="eyebrow">Social</span>
            <ul className="flex flex-col gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  {s.href ? (
                    <a href={s.href} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 text-lg transition-colors hover:text-coral">
                      {s.label}
                      <svg className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                        <path d="M1 9 9 1m0 0H2.5M9 1v6.5" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </a>
                  ) : (
                    <span className="text-lg text-dim" title="Profile link coming soon">
                      {s.label} <span className="font-sans font-semibold text-[0.65rem] uppercase tracking-[var(--tracking-label)]">· soon</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="contact-col flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="eyebrow">Location</span>
              <p className="text-lg">{profile.location}</p>
              <p className="flex items-start gap-2.5 text-sm text-muted">
                <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                {profile.availability}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Magnetic>
                <Link
                  href="/contact"
                  data-cursor="Say hi"
                  className="btn btn-primary"
                >
                  Work with me
                </Link>
              </Magnetic>
              <Magnetic>
                <a
                  href={profile.cv}
                  download
                  data-cursor="CV"
                  className="btn btn-outline"
                >
                  Download CV
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>

      <footer className="container-x relative mt-24 flex flex-col items-start justify-between gap-6 py-8 sm:flex-row sm:items-center">
        <p className="font-sans tabular-nums text-xs text-muted">
          Designed &amp; built by <span className="text-paper">{profile.fullName}</span>
        </p>
        <button
          type="button"
          onClick={() => scrollTo(0)}
          className="group inline-flex items-center gap-3 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted transition-colors hover:text-coral"
        >
          Back to top
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong transition-transform duration-500 group-hover:-translate-y-1 group-hover:border-coral">
            ↑
          </span>
        </button>
      </footer>
    </section>
  );
}
