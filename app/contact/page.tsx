import { MEDIA_ORIGIN } from "@/lib/media";
import type { Metadata } from "next";
import { MarkReady } from "@/components/providers/MarkReady";
import { ContactHero } from "@/components/contact/ContactHero";
import { ContactForm } from "@/components/contact/ContactForm";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { EmailLink } from "@/components/ui/EmailLink";
import { Reveal } from "@/components/ui/Reveal";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { availability, profile, socials, whatsappHref } from "@/lib/content";
import { PageTransition } from "@/components/ui/PageTransition";
import { SectionLabel } from "@/components/ui/SectionLabel";

const title = "Contact";
const description =
  "Start a project with Tanmoy Chakraborty — Senior Graphic Designer for brand identity, campaigns, motion graphics and web design. Available for freelance, collaborations and full-time roles.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: `${title} — ${profile.fullName}`,
    description,
    url: "/contact",
    type: "website",
    images: [{ url: `${MEDIA_ORIGIN}/images/tanmoy-avatar.webp`, width: 1400, height: 1279, alt: profile.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — ${profile.fullName}`,
    description,
    images: [`${MEDIA_ORIGIN}/images/tanmoy-avatar.webp`],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: `Contact ${profile.fullName}`,
  description,
  mainEntity: {
    "@type": "Person",
    name: profile.fullName,
    jobTitle: profile.role,
    email: `mailto:${profile.email}`,
  },
};

export default function ContactPage() {
  return (
    <>
      <PageTransition>
      <main id="main" className="page-top">
        <MarkReady />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <ContactHero />

        <section className="container-x mt-16 grid gap-20 sm:mt-24 lg:grid-cols-12 lg:gap-10" aria-label="Contact form and details">
          {/* Form */}
          <div className="min-w-0 lg:col-span-7">
            <SectionLabel as="h2" className="mb-12">Tell me about your project</SectionLabel>
            <ContactForm />
          </div>

          {/* Direct contact + availability */}
          <aside className="min-w-0 lg:col-span-4 lg:col-start-9">
            <Reveal className="flex flex-col gap-14 lg:sticky lg:top-28" stagger={0.1}>
              <div>
                <SectionLabel as="h2" className="mb-5">Prefer to reach out directly?</SectionLabel>
                <div className="flex flex-col">
                  <DirectLink
                    email={profile.email}
                    kicker="Email"
                    value={profile.email}
                    cursor="Email"
                  />
                  <DirectLink
                    href={whatsappHref()}
                    kicker="WhatsApp"
                    value={profile.whatsappDisplay}
                    cursor="Chat"
                    external
                  />
                </div>
                <CopyEmail email={profile.email} />
              </div>

              <div>
                <SectionLabel as="h2" className="mb-5">Curriculum vitae</SectionLabel>
                <a href={profile.cv} download="Tanmoy_Chakraborty_Senior_Graphic_Designer_CV.pdf" data-cursor="CV" className="btn btn-outline">
                  Download CV
                </a>
              </div>

              <div>
                <SectionLabel as="h2" className="mb-5">Open to</SectionLabel>
                <ul className="flex flex-col gap-5">
                  {availability.map((a) => (
                    <li key={a.title} className="flex gap-4">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" aria-hidden />
                      <span>
                        <span className="block font-display text-lg font-semibold">{a.title}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">{a.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <SectionLabel as="h2" className="mb-5">Elsewhere</SectionLabel>
                <ul className="flex flex-wrap gap-2.5">
                  {socials
                    .filter((s) => ["LinkedIn", "Instagram", "Behance"].includes(s.label))
                    .map((s) => (
                      <li key={s.label}>
                        {s.href ? (
                          <a
                            href={s.href}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-outline group"
                          >
                            {s.label}
                            <svg className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                              <path d="M1 9 9 1m0 0H2.5M9 1v6.5" stroke="currentColor" strokeWidth="1.2" />
                            </svg>
                          </a>
                        ) : (
                          <span className="btn border-line-strong text-dim" title="Profile link coming soon">
                            {s.label} <span className="font-sans font-semibold text-[0.6rem] uppercase tracking-[var(--tracking-label)]">soon</span>
                          </span>
                        )}
                      </li>
                    ))}
                </ul>
              </div>
            </Reveal>
          </aside>
        </section>
      </main>
      </PageTransition>
      <SiteFooter />
    </>
  );
}

function DirectLink({
  href,
  email,
  kicker,
  value,
  cursor,
  external,
}: {
  href?: string;
  email?: string;
  kicker: string;
  value: string;
  cursor: string;
  external?: boolean;
}) {
  const cls = "group flex items-center justify-between gap-4 py-5";
  const inner = (
    <>
      <span className="min-w-0">
        <span className="eyebrow block">{kicker}</span>
        <span className="mt-1.5 block truncate font-display text-xl font-medium transition-colors duration-300 group-hover:text-coral sm:text-2xl lg:text-xl 2xl:text-2xl">
          {value}
        </span>
      </span>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-coral group-hover:bg-coral group-hover:text-ink">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path d="M1 7h12m0 0L7.5 1.5M13 7l-5.5 5.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </span>
    </>
  );
  if (email) {
    return (
      <EmailLink to={email} data-cursor={cursor} className={cls}>
        {inner}
      </EmailLink>
    );
  }
  return (
    <a
      href={href}
      data-cursor={cursor}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cls}
    >
      {inner}
    </a>
  );
}
