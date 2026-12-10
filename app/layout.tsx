import { MEDIA_ORIGIN } from "@/lib/media";
import type { Metadata, Viewport } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import { color } from "@/lib/tokens";
import { SiteProvider } from "@/components/providers/SiteProvider";
import { Cursor } from "@/components/ui/Cursor";
import { Navbar } from "@/components/sections/Navbar";
import { profile, siteUrl, socials } from "@/lib/content";
import "./globals.css";

// Two families only: Playfair Display (display / editorial) and
// Montserrat (body, navigation, buttons, labels, metadata, forms).
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const title = `${profile.fullName} — ${profile.role}`;
const description =
  "Portfolio of Tanmoy Chakraborty, a Senior Graphic Designer specialising in brand identity, marketing campaigns, motion graphics, video editing and UI/UX design. 500+ creatives across healthcare, retail, corporate, real estate and education.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s — ${profile.fullName}` },
  description,
  applicationName: `${profile.fullName} Portfolio`,
  authors: [{ name: profile.fullName }],
  creator: profile.fullName,
  keywords: [
    "Tanmoy Chakraborty",
    "Graphic Designer",
    "Senior Graphic Designer",
    "Brand Identity",
    "Motion Graphics",
    "Video Editing",
    "UI/UX Design",
    "Social Media Creatives",
    "Tripura",
    "India",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title,
    description,
    siteName: profile.fullName,
    images: [{ url: `${MEDIA_ORIGIN}/assets/work/vinayaka/cover.png`, width: 1536, height: 1024, alt: "Selected work by Tanmoy Chakraborty" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [`${MEDIA_ORIGIN}/assets/work/vinayaka/cover.png`],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: color.background,
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.fullName,
  jobTitle: profile.role,
  email: `mailto:${profile.email}`,
  url: siteUrl,
  address: { "@type": "PostalAddress", addressRegion: "Tripura", addressCountry: "IN" },
  alumniOf: "RR Institute of Technology",
  knowsAbout: ["Brand identity", "Graphic design", "Motion graphics", "Video editing", "UI/UX design"],
  sameAs: socials.flatMap((s) => (s.href ? [s.href] : [])),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${montserrat.variable} is-loading`}
      suppressHydrationWarning
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <noscript>
          <style>{`html.is-loading,html.is-loading body{overflow:auto}[style*="visibility: hidden"]{visibility:visible!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="btn btn-primary sr-only z-[200] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteProvider>
          <Navbar />
          {children}
          <Cursor />
        </SiteProvider>
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
