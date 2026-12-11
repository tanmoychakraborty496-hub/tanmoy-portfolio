"use client";

import Link from "@/components/ui/IntentLink";
import { useSite } from "@/components/providers/SiteProvider";
import { profile, socials, whatsappHref } from "@/lib/content";
import { EmailLink } from "@/components/ui/EmailLink";

/** Refined site footer — wordmark, navigation, contact and socials. */
export function SiteFooter() {
  const { scrollTo } = useSite();

  const groups = [
    {
      title: "Navigate",
      links: [
        { label: "Home", href: "/" },
        { label: "Work", href: "/work" },
        { label: "Playground", href: "/#playground" },
        { label: "Career", href: "/#career" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Connect",
      links: socials.map((s) => ({ label: s.label, href: s.href, external: true })),
    },
    {
      title: "Direct",
      links: [
        { label: "Email", href: `mailto:${profile.email}`, email: profile.email },
        { label: "WhatsApp", href: whatsappHref(), external: true },
        { label: "Download CV", href: profile.cv, download: true },
      ],
    },
  ] as const;

  return (
    <footer className="relative mt-32 overflow-hidden sm:mt-40">
      <div className="container-x grid gap-14 pb-10 pt-16 sm:pt-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Link href="/" className="font-display inline-block text-6xl font-bold sm:text-7xl" aria-label="Home">
            {profile.initials}
            <span className="text-coral">.</span>
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
            {profile.fullName} — {profile.role.toLowerCase()} crafting brand identities, campaigns and motion
            from {profile.location}.
          </p>
        </div>

        <nav className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7" aria-label="Footer">
          {groups.map((g) => (
            <div key={g.title}>
              <h2 className="eyebrow mb-5">{g.title}</h2>
              <ul className="flex flex-col gap-3">
                {g.links.map((l) => (
                  <li key={l.label}>
                    {l.href ? (
                      <FooterLink {...l} href={l.href} />
                    ) : (
                      <span className="text-dim" title="Coming soon">
                        {l.label} <span className="font-sans font-semibold text-[0.6rem] uppercase tracking-[var(--tracking-label)]">· soon</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="container-x flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-sans tabular-nums text-xs text-dim">
          © {profile.fullName}. Designed &amp; built with care.
        </p>
        <button
          type="button"
          onClick={() => scrollTo(0)}
          className="group inline-flex items-center gap-3 self-start font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted transition-colors hover:text-coral sm:self-auto"
        >
          Back to top
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong transition-transform duration-500 group-hover:-translate-y-1 group-hover:border-coral">
            ↑
          </span>
        </button>
      </div>

      {/* Oversized background wordmark */}
      <p
        aria-hidden
        className="font-display pointer-events-none select-none whitespace-nowrap px-[var(--gutter)] pb-2 text-[18vw] font-bold uppercase leading-[0.8] text-stroke"
      >
        {profile.firstName}
      </p>
    </footer>
  );
}

function FooterLink({
  label,
  href,
  external,
  download,
  email,
}: {
  label: string;
  href: string;
  external?: boolean;
  download?: boolean;
  email?: string;
}) {
  const cls =
    "group relative inline-flex overflow-hidden text-paper/85 transition-colors hover:text-coral";
  const inner = (
    <>
      <span>{label}</span>
      <span className="absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-coral transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:origin-left group-hover:scale-x-100" />
    </>
  );
  if (email) {
    return (
      <EmailLink to={email} className={cls}>
        {inner}
      </EmailLink>
    );
  }
  if (href.startsWith("/") && !download) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={cls}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      {...(download ? { download: "Tanmoy_Chakraborty_Senior_Graphic_Designer_CV.pdf" } : {})}
    >
      {inner}
    </a>
  );
}
