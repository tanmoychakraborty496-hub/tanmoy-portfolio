import { MEDIA_ORIGIN } from "@/lib/media";
import type { Metadata } from "next";
import { MarkReady } from "@/components/providers/MarkReady";
import { WorkHero } from "@/components/work/WorkHero";
import { WorkGallery } from "@/components/work/WorkGallery";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { caseStudies, profile, siteUrl } from "@/lib/content";
import { PageTransition } from "@/components/ui/PageTransition";

const title = "Selected Work";
const description = `Case studies by ${profile.fullName}, ${profile.role} — brand identity, graphic design, packaging, UI/UX and motion for healthcare, retail, real estate, education and business brands.`;
const ogImage = { url: `${MEDIA_ORIGIN}/assets/work/vinayaka/cover.png`, width: 1536, height: 1024, alt: `Selected work by ${profile.fullName}` };

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/work" },
  openGraph: { title: `${title} — ${profile.fullName}`, description, url: "/work", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title: `${title} — ${profile.fullName}`, description, images: [ogImage.url] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: `${title} — ${profile.fullName}`,
  description,
  url: `${siteUrl}/work`,
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: caseStudies.length,
    itemListElement: caseStudies.map((cs, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${siteUrl}/work/${cs.slug}`,
      name: cs.title,
    })),
  },
};

export default function WorkPage() {
  return (
    <>
      <PageTransition>
      <main id="main" className="page-top">
        <MarkReady />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <WorkHero total={caseStudies.length} />
        <section className="mt-16 sm:mt-20" aria-label="Project list">
          <WorkGallery projects={caseStudies} />
        </section>
      </main>
      </PageTransition>
      <SiteFooter />
    </>
  );
}
