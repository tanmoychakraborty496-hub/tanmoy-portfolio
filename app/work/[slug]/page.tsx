import { MEDIA_ORIGIN } from "@/lib/media";
import type { Metadata } from "next";
import Link from "@/components/ui/IntentLink";
import { notFound } from "next/navigation";
import { caseStudies } from "@/lib/content";
import { MarkReady } from "@/components/providers/MarkReady";
import { CaseSections, MediaGrid, MediaMasonry } from "@/components/work/CaseSections";
import { Reveal } from "@/components/ui/Reveal";
import { SplitReveal } from "@/components/ui/SplitReveal";
import { CaseHero } from "@/components/work/CaseHero";
import { ResultsSlot } from "@/components/work/ResultsSlot";
import { PageTransition } from "@/components/ui/PageTransition";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

// `export const instant = false` (partial-prefetching opt-out) is removed
// while cacheComponents is off for Cloudflare — see next.config.ts. Restore it
// when cacheComponents/partialPrefetching are re-enabled.

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cs = caseStudies.find((c) => c.slug === slug);
  if (!cs) return {};
  const image = cs.cover?.kind === "image" ? cs.cover.src : `${MEDIA_ORIGIN}/assets/work/vinayaka/cover.png`;
  return {
    title: cs.title,
    description: cs.summary,
    alternates: { canonical: `/work/${cs.slug}` },
    openGraph: { title: cs.title, description: cs.summary, url: `/work/${cs.slug}`, images: [image] },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = caseStudies.findIndex((c) => c.slug === slug);
  if (index === -1) notFound();
  const cs = caseStudies[index];
  const next = caseStudies[(index + 1) % caseStudies.length];

  return (
    <PageTransition>
      <main id="main" className="page-top">
      <MarkReady />

      <CaseHero cs={cs} />

      {/* Overview */}
      <section className="container-x mt-20 grid gap-12 sm:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <dl className="grid grid-cols-2 gap-8 lg:grid-cols-1">
            <div>
              <dt className="eyebrow mb-2">Client</dt>
              <dd>{cs.client}</dd>
            </div>
            {cs.parent ? (
              <div>
                <dt className="eyebrow mb-2">Parent company</dt>
                <dd>{cs.parent}</dd>
              </div>
            ) : null}
            {cs.period ? (
              <div>
                <dt className="eyebrow mb-2">Period</dt>
                <dd>{cs.period}</dd>
              </div>
            ) : null}
            <div className="col-span-2 lg:col-span-1">
              <dt className="eyebrow mb-3">Services</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {cs.services.map((s) => (
                    <li key={s} className="tag">
                      {s}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {cs.links?.length ? (
              <div className="col-span-2 lg:col-span-1">
                <dt className="eyebrow mb-3">Links</dt>
                <dd className="flex flex-col gap-1">
                  {cs.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="text-coral underline-offset-4 hover:underline">
                      {l.label} ↗
                    </a>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <SplitReveal as="p" mode="lines" className="font-display text-[clamp(1.35rem,2.3vw,2.05rem)] font-medium leading-[1.25]">
            {cs.summary}
          </SplitReveal>
          {cs.highlights.length ? (
            <Reveal className="mt-12 flex flex-col">
              {cs.highlights.map((h, i) => (
                <p key={i} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 text-muted">
                  <span className="font-sans text-xs font-semibold tabular-nums text-coral">{String(i + 1).padStart(2, "0")}</span>
                  <span>{h}</span>
                </p>
              ))}
            </Reveal>
          ) : null}
          <ResultsSlot results={cs.results} />
        </div>
      </section>

      {/* Gallery — masonry keeps every asset's original aspect ratio */}
      {cs.gallery.length ? (
        <section className="container-x mt-24 sm:mt-32">
          {cs.galleryLayout === "wide" ? (
            <MediaGrid media={cs.gallery} label={`${cs.title} gallery`} columns={1} />
          ) : (
            <MediaMasonry media={cs.gallery} label={`${cs.title} gallery`} />
          )}
        </section>
      ) : null}

      {/* Sub-sections, each with its own mixed-media gallery */}
      {cs.sections?.length ? (
        <div className="container-x mt-24 sm:mt-32">
          <CaseSections sections={cs.sections} />
        </div>
      ) : null}

      {/* Next project */}
      <section className="mt-28 sm:mt-40">
        <Link href={`/work/${next.slug}`} data-cursor="Next" className="container-x group flex flex-col gap-4 py-16 sm:py-24">
          <SectionLabel as="span" className="self-start">Next project — {next.index}</SectionLabel>
          <span className="type-display transition-colors duration-500 group-hover:text-coral">
            {next.title}
          </span>
        </Link>
      </section>

      <footer className="container-x flex flex-col justify-between gap-4 py-8 sm:flex-row">
        <Link href="/work" className="link-underline font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted hover:text-coral">
          ← All work
        </Link>
        <Link href="/contact" className="link-underline font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted hover:text-coral">
          Start a project →
        </Link>
      </footer>
    </main>
      </PageTransition>
  );
}
