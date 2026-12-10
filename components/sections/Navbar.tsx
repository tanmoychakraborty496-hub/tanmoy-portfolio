"use client";

import Link from "@/components/ui/IntentLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useSite } from "@/components/providers/SiteProvider";
import { nav, profile } from "@/lib/content";
import { EmailLink } from "@/components/ui/EmailLink";

export function Navbar() {
  const { ready, scrollTo } = useSite();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Hide on scroll down, show on scroll up.
  useGSAP(
    () => {
      if (!ready || !bar.current) return;
      gsap.fromTo(
        bar.current,
        { yPercent: -100, autoAlpha: 0 },
        prefersReducedMotion()
          ? { yPercent: 0, autoAlpha: 1, duration: 0.3 }
          : { yPercent: 0, autoAlpha: 1, duration: 0.6, delay: 0.3, ease: "power3.out" },
      );

      let last = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        setScrolled(y > 40);
        if (Math.abs(y - last) < 6) return;
        gsap.to(bar.current, {
          yPercent: y > last && y > 300 ? -110 : 0,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
        last = y;
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    },
    { dependencies: [ready] },
  );

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    if (isHome && href.startsWith("#")) {
      e.preventDefault();
      scrollTo(href);
    }
  };

  // Hash links are home-page sections; route links ("/contact") pass through.
  const hrefFor = (href: string) => (href.startsWith("#") && !isHome ? `/${href}` : href);
  // Route links ("/work", "/contact") are marked current on their own pages.
  const isCurrent = (href: string) =>
    !href.startsWith("#") && (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-500 ${
          scrolled ? "bg-ink/70 backdrop-blur-xl" : ""
        }`}
        style={{ visibility: "hidden", viewTransitionName: "site-header" }}
      >
        <nav className="container-x flex h-16 items-center justify-between sm:h-20" aria-label="Primary">
          <Link
            href="/"
            onClick={(e) => {
              if (isHome) {
                e.preventDefault();
                scrollTo(0);
              }
            }}
            className="font-display text-xl font-bold"
            aria-label={`${profile.fullName} — home`}
          >
            {profile.initials}
            <span className="text-coral">.</span>
          </Link>

          <EmailLink
            to={profile.email}
            className="link-underline hidden font-sans tabular-nums text-xs tracking-wide text-muted transition-colors hover:text-coral lg:block"
          >
            {profile.email}
          </EmailLink>

          <ul className="hidden items-center gap-8 md:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={hrefFor(item.href)}
                  onClick={go(item.href)}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className="group relative block overflow-hidden font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] aria-[current=page]:text-coral"
                >
                  <span className="block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-full">
                    {item.label}
                  </span>
                  <span className="absolute inset-0 translate-y-full text-coral transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0">
                    {item.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="relative flex h-10 w-10 items-center justify-center md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span
              className={`absolute h-px w-6 bg-paper transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-1"}`}
            />
            <span
              className={`absolute h-px w-6 bg-paper transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-1"}`}
            />
          </button>
        </nav>
      </header>

      {/* Mobile menu */}
      <div
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-surface px-[var(--gutter)] pb-10 pt-28 transition-[clip-path] duration-700 ease-[var(--ease-in-out-quart)] md:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
        aria-hidden={!open}
      >
        <ul className="flex flex-col gap-2">
          {nav.map((item, i) => (
            <li key={item.href} className="overflow-hidden">
              <Link
                href={hrefFor(item.href)}
                onClick={go(item.href)}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                className="font-display flex items-baseline gap-4 text-5xl font-semibold transition-transform duration-700 ease-[var(--ease-out-expo)]"
                style={{
                  transform: open ? "translateY(0)" : "translateY(110%)",
                  transitionDelay: open ? `${150 + i * 60}ms` : "0ms",
                }}
              >
                <span className="font-sans text-xs font-semibold tabular-nums text-coral">0{i + 1}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2">
          <span className="eyebrow">Say hello</span>
          <EmailLink to={profile.email} tabIndex={open ? 0 : -1} className="text-lg break-all">
            {profile.email}
          </EmailLink>
        </div>
      </div>
    </>
  );
}
