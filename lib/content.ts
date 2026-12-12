import { MEDIA_ORIGIN } from "@/lib/media";
import { compareNewestFirst, formatPeriod, spanOf, type ProjectDate } from "./dates";
import { color as palette } from "@/lib/tokens";

/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONTENT — single source of truth
 * ─────────────────────────────────────────────────────────────
 *  Everything on the site (copy, links, images, case studies)
 *  is read from this file. To update the portfolio, edit here.
 *
 *  Sources:
 *   • CV  → referece/Tanmoy_Chakraborty_Senior_Graphic_Designer_CV.pdf
 *   • Framer site → https://tanmoy.framer.media (assets in /public/assets)
 *
 *  Rules followed:
 *   • No invented statistics. Only CV‑verified facts are used.
 *   • Missing links are `null` and render as "coming soon".
 *   • Missing media uses { placeholder: "…" } and renders a designed
 *     placeholder. Replace with { src, width, height } when ready.
 * ─────────────────────────────────────────────────────────────
 */

export type Media =
  | {
      kind: "image";
      src: string;
      width: number;
      height: number;
      alt: string;
    }
  | {
      kind: "video";
      src: string;
      poster?: string;
      width: number;
      height: number;
      alt: string;
      /**
       * true = click-to-play with sound and native controls (no autoplay,
       * no loop, nothing downloaded until played). Default: muted ambient loop.
       */
      controls?: boolean;
    }
  | {
      /** Designed placeholder until the real asset is provided. */
      kind: "placeholder";
      label: string;
      /** Aspect ratio as width / height, e.g. 4 / 5 */
      ratio: number;
      /** "image" | "video" — changes the placeholder's icon */
      type?: "image" | "video";
    };

/**
 * A titled group of media inside a case study (e.g. "Video editing").
 * Drop images / videos into `media` — empty sections show only their text.
 */
export type CaseSection = {
  id: string;
  title: string;
  /** Small label above the title, e.g. "Political media page". */
  kicker?: string;
  description?: string;
  /** What you contributed to this part (shown as tags). */
  services?: string[];
  /** Its own CV date, when it has one. */
  date?: ProjectDate;
  media: Media[];
  /**
   * Gallery layout. Default "masonry" (1 / 2 / 3 columns). "grid-2" = an even
   * 1 / 2‑column grid, e.g. four vertical videos as a clean 2×2 on desktop.
   */
  layout?: "masonry" | "grid-2";
  links?: { label: string; href: string }[];
};

/** Filters on the /work page. Add a new one here, then tag projects with it. */
export const workCategories = [
  "Brand Identity",
  "Graphic Design",
  "Packaging Design",
  "UI/UX Design",
  "DadsInTown",
] as const;
export type WorkCategory = (typeof workCategories)[number];

/** A project as you write it below. Order and numbering are computed. */
export type CaseStudyEntry = {
  slug: string;
  title: string;
  client: string;
  /** Parent company of the client, credited alongside it (optional). */
  parent?: string;
  /** Short descriptive line shown under the title. */
  category: string;
  /** Optional shorter category for the case-study pill on phones (< 640px). Same meaning, fewer words. */
  categoryShort?: string;
  /** Which /work filters this project appears under. */
  categories: WorkCategory[];
  /**
   * From the CV. `null` = no verified date yet → shown in the
   * "Additional projects" group after the timeline, never guessed.
   */
  /**
   * "from-sections" = the overall range of the dated sections below.
   */
  date: ProjectDate | null | "from-sections";
  summary: string;
  services: string[];
  tags: string[];
  /** null = typographic cover until a visual is added. */
  cover: Media | null;
  /** Main gallery (mixed images / videos), shown before any sections. */
  gallery: Media[];
  /**
   * Main gallery layout. Default "masonry" (1 / 2 / 3 columns). "wide" = one
   * centred column, capped on desktop — e.g. a single 16:9 video.
   */
  galleryLayout?: "masonry" | "wide";
  /** Optional sub‑sections, each with its own mixed‑media gallery. */
  sections?: CaseSection[];
  /** Optional external links (live sites, client pages). */
  links?: { label: string; href: string }[];
  /**
   * Measurable results — intentionally empty.
   * Add verified numbers here later, e.g.
   * { value: "2.4×", label: "Engagement vs. previous quarter" }
   */
  results: { value: string; label: string }[];
  /** Short, verified bullet points describing the work. */
  highlights: string[];
};

/** A project as the site uses it — sorted, numbered and labelled. */
export type CaseStudy = Omit<CaseStudyEntry, "date"> & {
  date: ProjectDate | null;
  /** "01", "02"… follows the display order automatically. */
  index: string;
  /** "Sep 2026 — Present", or null when undated. */
  period: string | null;
  group: "dated" | "undated";
};

const img = (
  src: string,
  width: number,
  height: number,
  alt: string,
): Media => ({ kind: "image", src, width, height, alt });

/** This portfolio's own screens, exported from its Figma file. */
const UI = `${MEDIA_ORIGIN}/assets/work/ui-design/tanmoy-portfolio`;

/** Vinayaka Eye Care asset root. */
const V = `${MEDIA_ORIGIN}/assets/work/vinayaka`;
/** Per-project asset roots. */
const FL = `${MEDIA_ORIGIN}/assets/work/florance`;
const SP = `${MEDIA_ORIGIN}/assets/work/summentor-pro`;
const BFM = `${MEDIA_ORIGIN}/assets/work/bharat-future-minds`;
const VV = `${MEDIA_ORIGIN}/assets/work/vedicvox`;
const DIT = `${MEDIA_ORIGIN}/assets/work/dadsintown`;
const AC = `${MEDIA_ORIGIN}/assets/work/apogee-chemistry`;
const SL = `${MEDIA_ORIGIN}/assets/work/sanjivani-laboratory`;
const IEC = `${MEDIA_ORIGIN}/assets/work/government-iec`;

/** Click-to-play video with sound and controls, shown with its poster. */
const vid = (
  src: string,
  poster: string,
  width: number,
  height: number,
  alt: string,
): Media => ({ kind: "video", src, poster, width, height, alt, controls: true });

const ph = (
  label: string,
  ratio: number,
  type: "image" | "video" = "image",
): Media => ({ kind: "placeholder", label, ratio, type });

/* ───────────────────────── Profile ───────────────────────── */

export const profile = {
  firstName: "Tanmoy",
  lastName: "Chakraborty",
  fullName: "Tanmoy Chakraborty",
  initials: "TC",
  role: "Senior Graphic Designer",
  roles: ["Graphic Designer", "Motion Artist", "Visual Storyteller"],
  location: "Tripura, India",
  availability: "Open to remote opportunities and relocation",
  email: "tanmoychakraborty496@gmail.com",
  /** From the CV. International format, digits only (used for wa.me links). */
  whatsapp: "919612134190",
  whatsappDisplay: "+91 96121 34190",
  cv: "/cv.pdf",
  intro:
    "Senior Graphic Designer crafting brand identities, campaign creatives and motion content that help businesses stand out.",
  about: [
    "I'm a Senior Graphic Designer with 3+ years of experience across branding, marketing campaigns, social media, print, outdoor, motion graphics, video editing, illustration and web design.",
    "I've created 500+ marketing creatives for healthcare, retail, corporate, real estate, education and public‑awareness clients — and contributed to a Government of Tripura awareness campaign in collaboration with IPE Global Ltd.",
    "With a background in Computer Science & Engineering, I pair strong visual execution with efficient, AI‑assisted production workflows.",
  ],
  photos: {
    portrait: img(
      `${MEDIA_ORIGIN}/assets/about/tanmoy-portrait.jpg`,
      899,
      1599,
      "Tanmoy Chakraborty, portrait",
    ),
    nature: img(
      `${MEDIA_ORIGIN}/assets/about/tanmoy-nature.jpg`,
      4032,
      3024,
      "Tanmoy Chakraborty on a motorbike in the hills",
    ),
  },
};

/** CV‑verified highlights. Do not add unverified numbers. */
export const stats = [
  { value: 3, suffix: "+", label: "Years of experience" },
  { value: 500, suffix: "+", label: "Marketing creatives delivered" },
  { value: 6, suffix: "", label: "Industries served" },
  { value: 1, suffix: "", label: "Government awareness campaign" },
];

export const achievements = [
  {
    title: "Government of Tripura — IEC Awareness Campaign",
    detail:
      "In collaboration with IPE Global Ltd. Created AI‑generated awareness campaign videos and visual communication content for a public‑awareness initiative.",
  },
  {
    title: "DadsInTown.in & DadsInTownProperties.in",
    detail:
      "Designed both websites end to end, including interface layouts and supporting visual assets.",
  },
  {
    title: "500+ marketing creatives",
    detail:
      "Across healthcare, retail, corporate, real estate, education and public‑awareness clients.",
  },
];

/* ───────────────────────── Socials ─────────────────────────
 * `null` = not provided yet → rendered as "coming soon".
 * LinkedIn is from the CV; Instagram is from the Framer site.   */

export const socials: { label: string; href: string | null }[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/tanmoy-chakraborty-7475b51a7/",
  },
  { label: "Instagram", href: "https://www.instagram.com/metex_4_" },
  { label: "Behance", href: null },
  { label: "Dribbble", href: null },
];

/* ───────────────────────── Services ───────────────────────── */

/**
 * Card visual for a service. Files live in public/images/ (spaces in the
 * names are fine — next/image encodes them — but avoid "&": the image
 * optimizer can't fetch such files and returns 404). `tone` sets the card's ambient
 * light: neutral, coral (cinematic) or green (digital studio).
 *
 * Note: "Brand Identity.png" contains the laptop/phone website mock-up and
 * "digital-and-web.png" the green stationery set, so each is used on the card
 * whose subject it shows. Swap the two `src` lines to follow the file names.
 */
export type ServiceVisual = {
  src: string;
  width: number;
  height: number;
  alt: string;
  tone: "neutral" | "coral" | "green";
};

export const services: {
  title: string;
  kicker: string;
  description: string;
  tags: string[];
  visual: ServiceVisual;
}[] = [
  {
    title: "Brand & Graphic",
    kicker: "Identity",
    visual: {
      src: `${MEDIA_ORIGIN}/images/digital-and-web.png`,
      width: 1290,
      height: 860,
      alt: "Dark green stationery set with gold-foil crest — folder, cards, envelopes and wax seal",
      tone: "neutral",
    },
    description:
      "Visual identity systems, logos and campaign creatives that keep a brand consistent across every channel — from social feeds to outdoor banners.",
    tags: [
      "Brand identity",
      "Logo design",
      "Typography",
      "Social media creatives",
      "Print & packaging",
      "Outdoor & posters",
      "Pitch decks",
    ],
  },
  {
    title: "Motion & Video",
    kicker: "Movement",
    visual: {
      src: `${MEDIA_ORIGIN}/images/motion-and-video.png`,
      width: 824,
      height: 774,
      alt: "Video editing desk with a timeline on screen, monitors and warm studio lighting",
      tone: "coral",
    },
    description:
      "Promotional videos, reels and motion graphics — storyboarded, edited and colour‑graded to carry a message in seconds.",
    tags: [
      "Video editing",
      "Motion graphics",
      "Storyboarding",
      "Colour grading",
      "Kinetic typography",
      "Short‑form video",
    ],
  },
  {
    title: "Digital & Web",
    kicker: "Interface",
    visual: {
      src: `${MEDIA_ORIGIN}/images/Brand Identity.png`,
      width: 1024,
      height: 995,
      alt: "Website design shown on a laptop and a smartphone",
      tone: "green",
    },
    description:
      "Website and UI design with responsive layouts, wireframes and prototypes — backed by a Computer Science & Engineering degree.",
    tags: [
      "UI/UX design",
      "Website design",
      "Wireframing",
      "Prototyping",
      "Responsive layouts",
      "AI‑assisted design",
    ],
  },
];

/* ───────────────────────── Case studies ───────────────────────── */

/**
 * Add projects in any order — the site sorts them newest first by `date`,
 * numbers them, and puts undated ones in a separate group at the end.
 */
const caseStudyEntries: CaseStudyEntry[] = [
  {
    slug: "bharat-futureminds",
    title: "Bharat Future Minds",
    client: "Bharat Future Minds",
    parent: "Jarvis Consultancy",
    category: "Political & news media · Social, Motion & Video",
    categoryShort: "Political & news · Social & Video",
    categories: ["Graphic Design", "Brand Identity"],
    date: { start: "2026-09", end: "present", source: "CV — Professional Experience" },
    summary:
      "Creative work for Bharat Future Minds, a Jarvis Consultancy company — social media graphics, motion graphics, reels, posters, logos and caricatures across two political media pages and a news media page.",
    services: [
      "Social Media Graphics",
      "Motion Graphics",
      "Reels & Video Editing",
      "Posters & Banners",
      "Logo Design",
      "Caricatures",
    ],
    tags: ["Political media", "News media", "Social", "Motion"],
    cover: img(`${BFM}/cover-logo.jpg`, 2400, 1500, "Bharat Future Minds logo on a red board, surrounded by its political media posters"),
    gallery: [],
    results: [],
    highlights: [
      "Social media graphics for two political media pages and a news media page.",
      "Motion graphics, reels and video editing in Premiere Pro and DaVinci Resolve.",
      "Posters, banners, logo design and caricatures; artwork retouched and composited in Photoshop.",
    ],
    sections: [
      {
        id: "viksit-tripurar-barta",
        title: "Viksit Tripura’r Barta",
        kicker: "Political media page",
        services: [
          "Social Media Graphics",
          "Motion Graphics",
          "Reels & Video Editing",
          "Posters & Banners",
          "Logo Design",
          "Caricatures",
        ],
        media: [
          img(`${BFM}/images/social-media/hornbill-festival-tripura-culture.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali post on Tripura’s tribal communities at the 27th Hornbill Festival, with an illustrated hornbill"),
          img(`${BFM}/images/social-media/women-empowerment-new-direction.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali post listing women‑empowerment measures, with a crowd of women"),
          img(`${BFM}/images/social-media/tripura-flavours-saras-food-festival.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali post on Tripura’s women entrepreneurs at the SARAS food festival in Delhi"),
          img(`${BFM}/images/social-media/unakoti-hiv-aids-national-recognition.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali post on Unakoti district’s national recognition for HIV‑AIDS prevention"),
          img(`${BFM}/images/social-media/padma-shri-thanga-darlong-tribute.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali death‑anniversary tribute to Padma Shri Thanga Darlong"),
          img(`${BFM}/images/social-media/vote-first-then-refreshments.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali typographic voting poster: “Vote first, then refreshments”"),
          img(`${BFM}/images/social-media/civic-polls-women-representation.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali post on women’s representation after the civic body elections"),
          img(`${BFM}/images/social-media/cm-pm-meeting-development-demands.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali post on the Chief Minister’s meeting with the Prime Minister and Tripura’s development demands"),
          img(`${BFM}/images/social-media/indian-navy-day-wish.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali Indian Navy Day greeting with a warship at sea"),
          img(`${BFM}/images/social-media/pm-modi-76th-birthday-wish.webp`, 1080, 1350, "Viksit Tripura’r Barta — Bengali birthday greeting for Prime Minister Narendra Modi"),
          vid(`${BFM}/videos/maha-ashtami-wish-card.mp4`, `${BFM}/videos/posters/maha-ashtami-wish-card.webp`, 1080, 1350, "Viksit Tripura’r Barta — animated Bengali Maha Ashtami greeting card"),
        ],
      },
      {
        id: "athashe-abar-modi",
        title: "Athashe Abar Modi",
        kicker: "Political media page",
        services: ["Social Media Graphics"],
        media: [],
      },
      {
        id: "dakbarta",
        title: "Dakbarta",
        kicker: "News media page",
        services: ["Social Media Graphics"],
        media: [
          vid(`${BFM}/videos/dakbarta-mahalaya-greeting.mp4`, `${BFM}/videos/posters/dakbarta-mahalaya-greeting.webp`, 1080, 1880, "Dakbarta — animated Bengali Mahalaya greeting with a vintage radio and Durga mask"),
        ],
      },
    ],
  },
  {
    slug: "summentor-pro",
    title: "Summentor Pro",
    client: "Summentor Pro",
    category: "Business consulting · Branding & Social",
    categoryShort: "Consulting · Branding & Social",
    categories: ["Brand Identity", "Graphic Design"],
    date: { start: "2026-05", end: "present", source: "CV — Professional Experience" },
    summary:
      "Corporate branding, pitch decks and digital communication for MSME and business clients.",
    services: [
      "Corporate Branding",
      "Visual Identity",
      "Pitch Decks",
      "Digital Communication",
    ],
    tags: ["Branding", "MSME", "Pitch decks"],
    cover: img(`${SP}/cover-logo.jpg`, 2400, 1500, "Summentor Pro logo on a green board, surrounded by its social posts"),
    gallery: [
      img(`${SP}/images/social-media/grow-together.webp`, 2160, 2700, "Summentor Pro — Business don't grow alone"),
      img(`${SP}/images/social-media/msme-network.webp`, 1080, 1350, "Summentor Pro — Most MSMEs don't have a growth problem"),
      img(`${SP}/images/social-media/funding-gap.webp`, 1080, 1350, "Summentor Pro — India's ₹30 lakh crore MSME challenge"),
      img(`${SP}/images/social-media/government-schemes.webp`, 1080, 1350, "Summentor Pro — 7 government schemes every MSME owner should know"),
      img(`${SP}/images/social-media/textile-women.webp`, 1080, 1350, "Summentor Pro — Textile & women empowerment initiative"),
      img(`${SP}/images/social-media/msme-day.webp`, 1080, 1350, "Summentor Pro — Happy MSME Day"),
      img(`${SP}/images/social-media/why-msmes-struggle-for-funding.webp`, 1080, 1350, "MSME Startup Innovation Summit — Why do so many MSMEs still struggle to get funding?"),
      img(`${SP}/images/social-media/government-connections.webp`, 1080, 1350, "Summentor Pro — Government connections: why MSMEs need them"),
      img(`${SP}/images/social-media/one-right-connection.webp`, 1080, 1350, "Summentor Pro — One right connection. Multiple possibilities."),
      img(`${SP}/images/social-media/your-business-right-connections.webp`, 1080, 1350, "Summentor Pro — Your business. The right connections. More opportunities."),
      img(`${SP}/images/social-media/csr-initiative-farmers-balasore.webp`, 1080, 1350, "Summentor Pro — CSR initiative for farmers in Balasore, Odisha"),
      img(`${SP}/images/social-media/explore-strategic-engagement.webp`, 1080, 1350, "Summentor Pro — Explore strategic engagement"),
    ],
    links: [
      {
        label: "Summentor Pro",
        href: "https://www.linkedin.com/company/summentor-pro-business-consultants/",
      },
    ],
    results: [],
    highlights: [
      "Corporate branding, pitch decks and digital communication materials for MSME and business clients.",
      "Visual identity systems that keep branding consistent across marketing channels.",
    ],
  },
  {
    slug: "karmatalks",
    title: "KarmaTalks",
    client: "KarmaTalks",
    category: "Wellness platform · Branding & Campaigns",
    categoryShort: "Wellness · Branding & Campaigns",
    categories: ["Brand Identity", "Graphic Design"],
    date: { start: "2025", end: "2026", source: "CV — Professional Experience" },
    summary:
      "Branding assets, website visuals and social campaigns for a wellness and spirituality platform — plus campaign planning and creative strategy.",
    services: [
      "Branding Assets",
      "Website Visuals",
      "Social Campaigns",
      "Campaign Planning",
      "Creative Strategy",
    ],
    tags: ["Branding", "Web visuals", "Social", "Strategy"],
    cover: img(`${MEDIA_ORIGIN}/assets/work/karmatalks/cover-logo.jpg`, 2400, 1500, "KarmaTalks logo on a black board, surrounded by its app and astrology posts"),
    gallery: [
      img(
        `${MEDIA_ORIGIN}/assets/work/karmatalks/app-launch.jpeg`,
        1080,
        1080,
        "KarmaTalks — app launch creative",
      ),
      img(
        `${MEDIA_ORIGIN}/assets/work/karmatalks/akashic-reading.jpeg`,
        1572,
        808,
        "KarmaTalks — Trusted Akashic reading experts",
      ),
      img(
        `${MEDIA_ORIGIN}/assets/work/karmatalks/aura-scan.jpeg`,
        1080,
        1080,
        "KarmaTalks — Scan your aura from home",
      ),
      img(
        `${MEDIA_ORIGIN}/assets/work/karmatalks/black-magic-removal.jpeg`,
        1200,
        1500,
        "KarmaTalks — Black magic removal app creative",
      ),
      img(
        `${MEDIA_ORIGIN}/assets/work/karmatalks/naukri-story.jpeg`,
        900,
        1600,
        "KarmaTalks — Naukri kab milegi story creative",
      ),
    ],
    links: [{ label: "KarmaTalks", href: "https://ekagratakarmatalks.com/" }],
    results: [],
    highlights: [
      "Branding assets, website visuals and social campaigns.",
      "Contributed to campaign planning and creative strategy.",
    ],
  },
  {
    slug: "vedicvox",
    title: "VedicVox",
    client: "VedicVox",
    category: "Education content · YouTube & Storytelling",
    categoryShort: "Education · YouTube & Storytelling",
    categories: ["Graphic Design"],
    date: { start: "2024", end: "2025", source: "CV — Professional Experience" },
    summary:
      "YouTube thumbnails, educational visual content and digital storytelling assets for VedicVox.",
    services: ["YouTube Thumbnails", "Educational Visuals", "Digital Storytelling"],
    tags: ["YouTube", "Thumbnails", "Education"],
    cover: img(`${VV}/cover-logo.jpg`, 2400, 1500, "VedicVox round logo sign, surrounded by its YouTube thumbnails"),
    gallery: [
      img(`${VV}/images/youtube-thumbnails/indian-scientist-challenged-stephen-hawking.webp`, 1024, 576, "VedicVox Mystic Insights YouTube thumbnail — Indian scientist challenged Stephen Hawking"),
      img(`${VV}/images/youtube-thumbnails/ramayan-unknown-facts.webp`, 1024, 576, "VedicVox YouTube thumbnail — Ramayan unknown facts in 19 minutes"),
      img(`${VV}/images/youtube-thumbnails/spiritual-secrets-of-naag.webp`, 1024, 576, "VedicVox YouTube thumbnail — Spiritual secrets of Naag"),
      img(`${VV}/images/youtube-thumbnails/live-in-relationship-brahmacharya-shiv.webp`, 1024, 576, "VedicVox Mystic Insights YouTube thumbnail — live‑in relationship, brahmacharya and Shiv (Hindi)"),
      img(`${VV}/images/youtube-thumbnails/nasa-threat-vedic-scientist.webp`, 1024, 576, "VedicVox YouTube thumbnail — NASA threatened a Vedic scientist? (Hindi)"),
    ],
    results: [],
    highlights: [
      "Created YouTube thumbnails, educational visual content and digital storytelling assets.",
    ],
  },
  {
    slug: "government-of-tripura-iec",
    title: "Government of Tripura — IEC Awareness Campaign",
    client: "Government of Tripura, with IPE Global Ltd.",
    category: "Public awareness · AI video & Visual communication",
    categoryShort: "Public awareness · AI video & Visuals",
    categories: ["Graphic Design"],
    // The CV lists this under Selected Projects without dates.
    date: null,
    summary:
      "AI‑generated awareness campaign videos and visual communication content for a Government of Tripura public‑awareness initiative, in collaboration with IPE Global Ltd.",
    services: [
      "AI‑generated Video",
      "Visual Communication",
      "Public Awareness Campaign",
    ],
    tags: ["Government", "Awareness", "AI video"],
    cover: img(`${IEC}/cover-logo.jpg`, 2400, 1500, "Government of Tripura IEC campaign board with the TRESP, IPE Global and TRLM logos, surrounded by film stills"),
    galleryLayout: "wide",
    gallery: [
      vid(
        `${IEC}/videos/meena-didi-savings-story.mp4`,
        `${IEC}/videos/posters/meena-didi-savings-story.webp`,
        1280,
        720,
        "AI‑generated Bengali awareness video — “The day Meena Didi understood the importance of savings”",
      ),
    ],
    results: [],
    highlights: [
      "Created AI‑generated awareness campaign videos for a public‑awareness initiative.",
      "Produced visual communication content in collaboration with IPE Global Ltd.",
    ],
  },
  {
    slug: "vinayaka-eye-care",
    title: "Vinayaka Eye Care",
    client: "Vinayaka Eye Care",
    category: "Optical retail · Brand & Campaigns",
    categories: ["Brand Identity", "Graphic Design"],
    date: { start: "2026-07", end: "present", source: "CV — Professional Experience" },
    summary:
      "A complete brand transformation and social media design project for Vinayaka Eye Care, focused on creating a premium digital presence through modern visuals, strategic branding and engaging marketing creatives.",
    services: [
      "Brand Identity",
      "Social Media Design",
      "Marketing Creatives",
      "Campaign Design",
      "Print Design",
      "Motion Graphics",
      "Video Editing",
    ],
    tags: ["Brand identity", "Social", "Campaigns", "Video"],
    cover: img(`${V}/cover-logo.jpg`, 2400, 1500, "Vinayaka Eye Care logo on a navy board, surrounded by its social posts and a phone"),
    gallery: [],
    sections: [
      {
        id: "social-media-creatives",
        title: "Social Media Creatives",
        kicker: "Instagram & Facebook",
        description:
          "Festive, topical and awareness campaigns — from an Independence Day “Freedom means…” series to Raksha Bandhan countdowns and myopia awareness.",
        services: ["Social Media Design", "Campaign Design", "Marketing Creatives"],
        media: [
          img(
            `${V}/images/social-media/independence-day-freedom-explore.webp`,
            1080,
            1350,
            "Independence Day post: a woman in sunglasses and a purple scarf by a blue coastline — “Freedom means going out and seeing the world.”",
          ),
          img(
            `${V}/images/social-media/independence-day-freedom-goal.webp`,
            1080,
            1350,
            "Independence Day post: a woman in spectacles smiling as she writes at a desk — “Freedom means seeing your goal clearly.”",
          ),
          img(
            `${V}/images/social-media/independence-day-freedom-cricket.webp`,
            1080,
            1350,
            "Independence Day post: a cricketer in sports sunglasses diving to take a catch — “Freedom means staying focused on the game.”",
          ),
          img(
            `${V}/images/social-media/independence-day-see-clearly-live-freely.webp`,
            1080,
            1350,
            "Campaign finale: four people in eyewear — a cricketer, a writer, a traveller and a hiker — under the headline “See clearly. Live freely.”",
          ),
          img(
            `${V}/images/social-media/rakhi-tag-the-sibling.webp`,
            1080,
            1350,
            "Raksha Bandhan countdown post: a brother and sister laughing on a sofa — “Tag the sibling who always steals your glasses. 6 days to go.”",
          ),
          img(
            `${V}/images/social-media/rakhi-who-knows-better-contest.webp`,
            1080,
            1350,
            "Raksha Bandhan contest post: two polaroid photos of siblings in eyewear beside a rakhi — “Who knows better? Win a pair of sunglasses. 4 days to go.”",
          ),
          img(
            `${V}/images/social-media/ganesh-chaturthi-3d-clear-vision.webp`,
            1080,
            1350,
            "Ganesh Chaturthi post: Lord Ganesha wearing 3D glasses in a cinema — “They got the 3D experience, you get the clear vision.”",
          ),
          img(
            `${V}/images/social-media/myopia-awareness.webp`,
            1080,
            1350,
            "Myopia awareness post: a father throws a ball that a child misses — “He didn’t miss the ball by chance, he just couldn’t see it clearly.”",
          ),
          img(
            `${V}/images/social-media/spider-man-day.webp`,
            1200,
            1500,
            "Spider‑Man Day post: Spider‑Man crouching on a street outside the Vinayaka Eye Care store, holding out oversized black spectacles.",
          ),
        ],
      },
      {
        id: "print-media",
        title: "Print Media",
        kicker: "In‑store & outreach",
        description:
          "Vouchers, seasonal offers and the “Netra Sathi” eye‑care programme for auto‑rickshaw drivers — designed for print in English and Bengali.",
        services: ["Print Design", "Campaign Design"],
        media: [
          img(
            `${V}/images/print-media/rakhi-voucher-front.webp`,
            2400,
            1029,
            "Raksha Bandhan discount voucher, front: “Tie the bond, frame the moment” with three spend‑and‑save tiers (₹500, ₹750 and ₹1,000 off) and a brother and sister in eyewear.",
          ),
          img(
            `${V}/images/print-media/rakhi-voucher-back.webp`,
            2400,
            1029,
            "Raksha Bandhan voucher, back: terms and conditions and the two Agartala store addresses.",
          ),
          img(
            `${V}/images/print-media/christmas-buy-one-get-one.webp`,
            1728,
            1728,
            "December offer: a woman holding up two pairs of frames beside a gift box of spectacles and a Christmas tree — “Buy 1, Get 1 Free. See more, spend less.”",
          ),
          img(
            `${V}/images/print-media/durga-puja-sharodiya.webp`,
            1672,
            1672,
            "Durga Puja (Sharodiya) greeting in Bengali: five women in spectacles at home, at work, at puja, at the gym and outdoors — “Style in every moment, confidence in every glance.”",
          ),
          img(
            `${V}/images/print-media/netra-sathi-banner.webp`,
            1016,
            638,
            "“Netra Sathi” banner in Bengali for auto‑rickshaw drivers: three drivers in front of auto‑rickshaws — “We’re with you. See well, stay well.”",
          ),
          img(
            `${V}/images/print-media/netra-sathi-member-card.webp`,
            1016,
            638,
            "Netra Sathi member ID card in Bengali, with fields for driver details and benefits such as free eye check‑ups, cataract screening and discounts on spectacles.",
          ),
        ],
      },
      {
        id: "promotional-videos",
        title: "Promotional Videos",
        kicker: "Reels & motion",
        description:
          "Vertical reels for social media — the clinic’s optometrist explaining eye conditions and lens choices, cut together with motion graphics. Tap to play with sound.",
        services: ["Motion Graphics", "Video Editing"],
        layout: "grid-2",
        media: [
          vid(
            `${V}/videos/eye-conditions-explainer.mp4`,
            `${V}/videos/posters/eye-conditions-explainer.webp`,
            720,
            1280,
            "Reel: the optometrist explains common eye conditions — myopia, hypermetropia, astigmatism, dry eye and cataract — with animated eye diagrams.",
          ),
          vid(
            `${V}/videos/lens-materials-explainer.mp4`,
            `${V}/videos/posters/lens-materials-explainer.webp`,
            720,
            1280,
            "Reel: the optometrist compares polycarbonate and high‑index lenses, with motion graphics on lightweight, impact‑resistant lenses for children.",
          ),
          vid(
            `${V}/videos/vision-explainer-space-animation.mp4`,
            `${V}/videos/posters/vision-explainer-space-animation.webp`,
            720,
            1280,
            "Reel: an animated satellite‑and‑rocket story leads into the optometrist explaining near and distance vision.",
          ),
          vid(
            `${V}/videos/anti-glare-blue-cut-lenses.mp4`,
            `${V}/videos/posters/anti-glare-blue-cut-lenses.webp`,
            720,
            1280,
            "Reel: the optometrist in the Vinayaka Eye Care store explains anti‑glare and blue‑cut lenses, with animations of lens reflections and blue‑violet light.",
          ),
        ],
      },
    ],
    links: [
      { label: "Instagram", href: "https://www.instagram.com/vinayakaeyecare" },
    ],
    results: [],
    highlights: [
      "Premium brand creatives, product advertising and seasonal promotional campaigns for an optical retail brand.",
      "Product and promotional videos for social media and in‑store digital campaigns.",
      "Visual concepts for eyewear collections and retail brand communication.",
    ],
  },
  {
    slug: "florance-multispeciality-centre",
    title: "Florance Multispeciality Centre",
    client: "Florance Fertility & Multispeciality Centre",
    category: "Healthcare · Branding & Campaigns",
    categories: ["Graphic Design", "Brand Identity"],
    date: { start: "2025", end: "2026-11", source: "CV — Professional Experience" },
    summary:
      "Healthcare branding, social media campaigns, doctor profiles, awareness posts and digital marketing materials for Florance — clear, trustworthy communication for patients.",
    services: [
      "Healthcare Branding",
      "Doctor Campaigns",
      "Educational Carousels",
      "Video Creatives",
    ],
    tags: ["Healthcare", "Doctor campaigns", "Education", "Video"],
    cover: img(`${FL}/cover-logo.jpg`, 2400, 1500, "Florance logo on a board, surrounded by its health awareness posts and a phone"),
    gallery: [],
    sections: [
      {
        id: "social-media-creatives",
        title: "Social Media Creatives",
        media: [
          img(`${FL}/images/social-media/knee-pain-awareness-dr-rajib-kumar-das.webp`, 1200, 1500, "Florance — Bengali knee‑pain awareness creative with orthopaedic surgeon Dr. Rajib Kumar Das"),
          img(`${FL}/images/social-media/diagnostic-centre-inauguration-teliamura.webp`, 1080, 1350, "Florance — Diagnostic centre inaugurated in Teliamura, news update"),
          img(`${FL}/images/social-media/world-brain-tumor-day.webp`, 1350, 1688, "Florance — World Brain Tumor Day: “Tumors are treatable, with hope and early diagnosis”"),
          img(`${FL}/images/social-media/ivf-never-become-a-mother.webp`, 1080, 1419, "Florance IVF — illustrated post: “How do I explain this feeling to someone who has never become a mother?”"),
          img(`${FL}/images/social-media/migraine-awareness-dr-arijit-pal.webp`, 1080, 1350, "Florance — Bengali migraine‑awareness post with neurologist Dr. Arijit Pal"),
          img(`${FL}/images/social-media/pediatric-cardiologist-dr-debasree-gangopadhyay.webp`, 1080, 1350, "Florance — Bengali post announcing paediatric cardiologist Dr. Debasree Gangopadhyay"),
          img(`${FL}/images/social-media/doctor-talks-neurologist-dr-arijit-paul.webp`, 899, 1599, "Florance — “Doctor Talks” one‑on‑one with neurologist Dr. Arijit Paul, story creative"),
          img(`${FL}/images/social-media/janmashtami-ivf.webp`, 1080, 1350, "Florance IVF — Happy Janmashtami family creative"),
          img(`${FL}/images/social-media/teachers-day-mother-first-teacher.webp`, 1080, 1350, "Florance IVF — Bengali Teachers’ Day post: a mother is a child’s first teacher"),
          img(`${FL}/images/social-media/crowded-market-bengali-creative.webp`, 1080, 1350, "Florance — Bengali post: a man at a crowded fish market, “Uff! What a crowd at the market today!”"),
        ],
      },
      {
        id: "print-media",
        title: "Print Media",
        media: [
          img(`${FL}/images/print-media/top-specialists-teliamura-poster.webp`, 905, 1280, "Florance — “Top specialist doctors now in Teliamura” poster"),
          img(`${FL}/images/print-media/specialist-doctors-banner.webp`, 1440, 720, "Florance — specialist doctors banner"),
          img(`${FL}/images/print-media/services-and-specialities-banner.webp`, 1491, 558, "Florance — services and specialities banner"),
        ],
      },
      {
        id: "promotional-videos",
        title: "Promotional Videos",
        media: [
          vid(`${FL}/videos/diagnostic-centre-specialist-consultation.mp4`, `${FL}/videos/posters/diagnostic-centre-specialist-consultation.webp`, 720, 1280, "Florance Diagnostic Centre — Bengali promo video: specialist doctor consultations, now in Teliamura"),
          vid(`${FL}/videos/diagnostic-unit-tests-promo.mp4`, `${FL}/videos/posters/diagnostic-unit-tests-promo.webp`, 720, 1280, "Florance diagnostic unit — Bengali promo video: all the tests you need, book now"),
          vid(`${FL}/videos/diagnostic-package-discount.mp4`, `${FL}/videos/posters/diagnostic-package-discount.webp`, 1080, 1350, "Florance — Bengali video: putting off health check‑ups because of cost? Special discount on diagnostic packages"),
        ],
      },
    ],
    links: [
      {
        label: "Instagram",
        href: "https://www.instagram.com/florance_healthcare",
      },
    ],
    results: [],
    highlights: [
      "Healthcare marketing creatives, brochures, promotional graphics and social media campaigns.",
      "Edited and colour‑graded promotional videos; storyboarded motion content for patient‑awareness campaigns.",
      "Built AI‑assisted creative workflows that shortened content turnaround while keeping branding consistent.",
    ],
  },
  {
    slug: "brand-identity",
    title: "Brand Identity & Graphic Design",
    client: "Selected clients",
    category: "Identity · Branding · Campaigns",
    categories: ["Brand Identity", "Graphic Design"],
    // A collection across clients rather than one dated engagement.
    date: null,
    summary:
      "Logo design, brand identity, visual identity systems, corporate branding and graphic design campaigns for consulting, wellness, education and media brands.",
    services: [
      "Logo Design",
      "Brand Identity",
      "Visual Identity Systems",
      "Corporate Branding",
      "Graphic Design Campaigns",
      "Pitch Decks",
      "Social Media Design",
    ],
    tags: ["Logos", "Identity", "Corporate", "Campaigns"],
    cover: img(`${MEDIA_ORIGIN}/assets/work/brand-identity/cover-logo.jpg`, 2400, 1500, "TC. brand identity board, surrounded by client logo cards"),
    gallery: [
      img(`${SP}/cover.png`, 1536, 1024, "Summentor Pro brand cover"),
      img(
        `${MEDIA_ORIGIN}/assets/work/karmatalks/cover.png`,
        2048,
        1365,
        "KarmaTalks — Guidance for a better tomorrow, brand cover",
      ),
      img(
        `${VV}/cover.png`,
        2048,
        1365,
        "VedicVox — Value matters, brand cover",
      ),
      img(
        `${AC}/cover.png`,
        1022,
        542,
        "Apogee Chemistry Classes logo",
      ),
      img(
        `${MEDIA_ORIGIN}/assets/work/freelancing-gfx/freelancing-gfx-banner.webp`,
        1672,
        941,
        "Freelancing GFX brand banner",
      ),
      img(
        `${SP}/images/social-media/grow-together.webp`,
        2160,
        2700,
        "Summentor Pro — Business don't grow alone",
      ),
      img(
        `${SP}/images/social-media/msme-network.webp`,
        1080,
        1350,
        "Summentor Pro — Most MSMEs don't have a growth problem",
      ),
      img(
        `${SP}/images/social-media/funding-gap.webp`,
        1080,
        1350,
        "Summentor Pro — India's ₹30 lakh crore MSME challenge",
      ),
      img(
        `${MEDIA_ORIGIN}/assets/work/karmatalks/app-launch.jpeg`,
        1080,
        1080,
        "KarmaTalks — app launch creative",
      ),
    ],
    links: [
      {
        label: "Summentor Pro",
        href: "https://www.linkedin.com/company/summentor-pro-business-consultants/",
      },
      { label: "KarmaTalks", href: "https://ekagratakarmatalks.com/" },
    ],
    results: [],
    highlights: [
      "Corporate branding, pitch decks and digital communication materials for MSME and business clients (Summentor Pro).",
      "Branding assets, website visuals and social campaigns for a wellness and spirituality platform (KarmaTalks).",
      "Visual identity systems that keep branding consistent across marketing channels.",
    ],
  },
  {
    slug: "dadsintown",
    title: "DadsInTown — Creative & Digital Projects",
    client: "DadsInTown, DadsInTown Properties & freelance clients",
    category: "Brand · Web · Social · Motion",
    categories: ["DadsInTown", "UI/UX Design", "Graphic Design", "Brand Identity"],
    // Overall range of the dated sections below (only "Other freelance &
    // multi‑client work" has a CV date). Add section dates and it updates.
    date: "from-sections",
    summary:
      "A master case study bringing together DadsInTown brand and agency work, DadsInTown Properties, and freelance multi‑client creative work — websites, UI/UX, social campaigns, brand identity, motion graphics, video editing and reels.",
    services: [
      "Website Design",
      "UI/UX",
      "Real Estate Branding",
      "Property Marketing",
      "Social Media Campaigns",
      "Brand Identity",
      "Motion Graphics",
      "Video Editing",
      "Colour Grading",
      "Reels & Ads",
    ],
    tags: ["Web & UI/UX", "Social", "Motion", "Video"],
    cover: img(`${DIT}/cover-logo.jpg`, 2400, 1500, "DadsInTown logo on a board, surrounded by its agency work"),
    gallery: [],
    links: [
      { label: "dadsintown.in", href: "https://dadsintown.in" },
      {
        label: "dadsintownproperties.in",
        href: "https://dadsintownproperties.in",
      },
    ],
    results: [],
    highlights: [
      "Designed dadsintown.in and dadsintownproperties.in end to end — interface layouts and supporting visual assets, contributing UI/UX and graphic design.",
      "Real estate branding and property marketing creatives for social and outdoor campaigns.",
      "Manage concurrent creative accounts for healthcare, retail, corporate and edtech clients, from visual concepts and content production to final delivery.",
      "Promotional and corporate videos edited in Premiere Pro and DaVinci Resolve — motion graphics, titles and lower thirds, colour grading and short‑form video.",
    ],
    sections: [
      {
        id: "dadsintown-brand",
        title: "DadsInTown — brand & agency work",
        description: "Real estate branding and marketing creatives for DadsInTown.",
        media: [],
        links: [{ label: "dadsintown.in", href: "https://dadsintown.in" }],
      },
      {
        id: "dadsintown-properties",
        title: "DadsInTown Properties",
        description:
          "Property marketing creatives and the dadsintownproperties.in website.",
        media: [],
        links: [
          {
            label: "dadsintownproperties.in",
            href: "https://dadsintownproperties.in",
          },
        ],
      },
      {
        id: "websites",
        title: "Website design & development",
        description:
          "dadsintown.in and dadsintownproperties.in — designed end to end, from interface layouts to supporting visual assets.",
        media: [],
      },
      {
        id: "ui-ux",
        title: "UI/UX",
        description: "Interface layouts and user experience for both websites.",
        media: [],
      },
      {
        id: "social",
        title: "Social media creatives & campaigns",
        description: "Social media creatives for client brands — product features, occasion posts, congratulations and event announcements.",
        media: [
          img(`${DIT}/images/social-media/dolphin-valve-independence-day.webp`, 1500, 1500, "Dolphin multi‑port valve — Independence Day social creative"),
          img(`${DIT}/images/social-media/dolphin-valve-features.webp`, 1500, 1500, "Dolphin 25 NB multi‑port valve — product features creative"),
          img(`${DIT}/images/social-media/anuprav-fpc-football-congratulations.webp`, 1600, 1600, "Anuprav Farmer Producer Company — congratulations creative on India’s football victory"),
          img(`${DIT}/images/social-media/mass-drugs-disposal-programme.webp`, 1599, 899, "Mass drugs disposal programme — virtual inauguration announcement banner"),
        ],
      },
      {
        id: "brand-identity",
        title: "Brand identity",
        media: [
          img(`${DIT}/images/brand-identity/infrateck-letterhead-folder-mockup.webp`, 1600, 1200, "Infrateck letterhead design, shown in a folder mockup"),
          img(`${DIT}/images/brand-identity/infrateck-letterhead-desk-mockup.webp`, 1600, 1200, "Infrateck letterhead design, shown on a desk mockup"),
        ],
      },
      {
        id: "motion",
        title: "Motion graphics",
        description: "Animated content, titles and lower thirds, kinetic typography.",
        media: [],
      },
      {
        id: "video",
        title: "Video editing",
        description:
          "Promotional and corporate videos edited in Premiere Pro and DaVinci Resolve, with colour grading.",
        media: [],
      },
      {
        id: "reels-ads",
        title: "Reels & advertisements",
        description: "Short‑form reels and promotional video ads.",
        media: [],
      },
      {
        id: "multi-client",
        title: "Other freelance & multi‑client work",
        description:
          "Concurrent creative accounts for healthcare, retail, corporate and edtech clients — from visual concepts and content production to final delivery.",
        date: { start: "2024", end: "present", source: "CV — Professional Experience (Multi‑Client Agency Work)" },
        media: [
          img(`${DIT}/images/multi-client/youtube-thumbnail-kyoto-cherry-blossom.webp`, 1280, 720, "YouTube thumbnail — Exploring Kyoto: cherry blossom Kitano train"),
          img(`${DIT}/images/multi-client/youtube-thumbnail-mumbai-to-russia.webp`, 1280, 720, "YouTube thumbnail — Mumbai to Russia travel vlog"),
          img(`${DIT}/images/multi-client/youtube-thumbnail-dark-night-in-moscow-a.webp`, 1599, 899, "YouTube thumbnail — Dark night in Moscow: the night we never forgot"),
          img(`${DIT}/images/multi-client/youtube-thumbnail-dark-night-in-moscow-b.webp`, 1599, 899, "YouTube thumbnail — Dark night in Moscow, alternate layout"),
          img(`${DIT}/images/multi-client/youtube-thumbnail-who-is-better-a.webp`, 1599, 899, "YouTube thumbnail — Who is better? chess players"),
          img(`${DIT}/images/multi-client/youtube-thumbnail-who-is-better-b.webp`, 1599, 899, "YouTube thumbnail — Who is better? chess players, alternate design"),
          img(`${DIT}/images/multi-client/dolphin-valve-technical-specifications.webp`, 1125, 1401, "Dolphin 25 NB multi‑port valve — technical specifications sheet"),
          img(`${DIT}/images/multi-client/sagar-product-catalogue-2023-ro.webp`, 1131, 1599, "Sagar product catalogue 2023 cover — RO water purifier"),
          img(`${DIT}/images/multi-client/sagar-product-catalogue-2023-kitchen.webp`, 1131, 1599, "Sagar product catalogue 2023 cover — kitchen chimney"),
        ],
      },
    ],
  },
  {
    slug: "apogee-chemistry",
    title: "Apogee Chemistry",
    client: "Apogee Chemistry",
    category: "Chemistry coaching · Social & Print",
    categoryShort: "Coaching · Social & Print",
    categories: ["Graphic Design"],
    // No verified date yet.
    date: null,
    summary:
      "Social media creatives and print mockups for Apogee Chemistry Classes, a chemistry coaching institute for JEE aspirants — exam‑season messages, results and topper congratulations, faculty promotion and outdoor advertising.",
    services: ["Social Media Creatives", "Print & Outdoor Mockups"],
    tags: ["Education", "Social", "Print"],
    cover: img(`${AC}/cover-logo.jpg`, 2400, 1500, "Apogee Chemistry Classes round logo sign, surrounded by its posts and billboard"),
    gallery: [],
    sections: [
      {
        id: "social-media-creatives",
        title: "Social Media Creatives",
        layout: "grid-2",
        media: [
          img(`${AC}/images/social-media/jee-results-95-percentile.webp`, 2400, 2400, "Apogee Chemistry Classes — “1 in every 3 students secured 95%ile+” JEE results creative with student photos"),
          img(`${AC}/images/social-media/topper-sudipta-debnath-99-59.webp`, 1200, 1200, "Apogee Chemistry Classes — congratulations to Sudipta Debnath, 99.59 percentile in chemistry, JEE Mains 2025"),
          img(`${AC}/images/social-media/knowledge-is-your-superpower.webp`, 1200, 1200, "Apogee Chemistry Classes — “Knowledge is your only superpower” faculty creative"),
          img(`${AC}/images/social-media/exam-wish-yudh-ki-taiyari.webp`, 2400, 2400, "Apogee Chemistry Classes — “Yudh ki taiyari karo Parth” exam‑season wish"),
        ],
      },
      {
        id: "print-media",
        title: "Print Media",
        layout: "grid-2",
        media: [
          img(`${AC}/images/print-media/testimonial-card-mockup.webp`, 2400, 1802, "Apogee Chemistry Classes — printed card mockup with a message from the faculty"),
          img(`${AC}/images/print-media/billboard-crack-your-dream-exam.webp`, 736, 414, "Apogee Chemistry Classes — “Crack your dream exam” billboard mockup"),
        ],
      },
    ],
    results: [],
    highlights: [],
  },
  {
    slug: "sanjivani-laboratory",
    title: "Sanjivani Laboratory",
    client: "Sanjivani Laboratory",
    category: "Healthcare · Social & Print",
    categories: ["Graphic Design"],
    // No verified date yet.
    date: null,
    summary:
      "Bengali health‑awareness creatives for Sanjivani Laboratory — heart, kidney and liver care posts, a specialist consultation announcement and an anti‑drug, HIV‑prevention poster.",
    services: ["Social Media Creatives", "Print Poster"],
    tags: ["Healthcare", "Awareness", "Social"],
    cover: img(`${SL}/cover-logo.jpg`, 2400, 1500, "Sanjeevani Laboratory logo sign, surrounded by its lab designs"),
    gallery: [],
    sections: [
      {
        id: "social-media-creatives",
        title: "Social Media Creatives",
        media: [
          img(`${SL}/images/social-media/heart-disease-warning-signs.webp`, 1080, 1350, "Sanjivani Laboratory — Bengali post: 8 warning signs of heart disease"),
          img(`${SL}/images/social-media/healthy-heart-tips.webp`, 1080, 1350, "Sanjivani Laboratory — Bengali post: 8 ways to keep your heart healthy"),
          img(`${SL}/images/social-media/kidney-disease-symptoms.webp`, 1080, 1350, "Sanjivani Laboratory — Bengali post: symptoms of kidney problems"),
          img(`${SL}/images/social-media/healthy-kidney-tips.webp`, 1080, 1350, "Sanjivani Laboratory — Bengali post: 10 ways to keep your kidneys healthy"),
          img(`${SL}/images/social-media/liver-warning-signs.webp`, 1080, 1350, "Sanjivani Laboratory — Bengali post: warning signs of liver disease"),
          img(`${SL}/images/social-media/healthy-liver-tips.webp`, 1080, 1350, "Sanjivani Laboratory — Bengali post: 8 ways to keep your liver healthy"),
          img(`${SL}/images/social-media/neurologist-dr-abir-lal-nath.webp`, 1080, 1350, "Sanjivani Laboratory — Bengali post on nerve disorders, consult neurologist Dr. Abir Lal Nath"),
        ],
      },
      {
        id: "print-media",
        title: "Print Media",
        media: [
          img(`${SL}/images/print-media/stop-drugs-prevent-hiv-poster.webp`, 2000, 2990, "Sanjivani Laboratory — “Stop drugs. Prevent HIV.” Bengali awareness poster"),
        ],
      },
    ],
    results: [],
    highlights: [],
  },
  {
    slug: "packaging-design",
    title: "Packaging Design",
    client: "Selected clients",
    category: "Packaging · Labels · Product visuals",
    categories: ["Packaging Design"],
    // No verified date yet.
    date: null,
    summary: "Packaging designs, labels, product visuals and mockups.",
    services: ["Packaging Design", "Label Design", "Product Visuals", "Mockups"],
    tags: ["Packaging", "Labels", "Mockups"],
    cover: img(`${MEDIA_ORIGIN}/assets/work/packaging-design/cover-logo.jpg`, 2400, 1500, "TC. packaging design label on a kraft box, surrounded by plain boxes and a round tin"),
    gallery: [],
    results: [],
    highlights: [],
    sections: [
      { id: "packaging", title: "Packaging designs", media: [] },
      { id: "labels", title: "Labels", media: [] },
      { id: "product-visuals", title: "Product visuals", media: [] },
      { id: "mockups", title: "Mockups", media: [] },
    ],
  },
  {
    slug: "ui-design",
    title: "UI Design & Digital Experiences",
    client: "Selected clients",
    category: "UI/UX · Web · Product",
    categories: ["UI/UX Design"],
    // No verified date yet.
    date: null,
    summary:
      "Website interfaces, landing pages, dashboards and UI/UX explorations — from wireframes and prototypes to responsive layouts.",
    services: [
      "UI/UX Design",
      "Website Design",
      "Landing Pages",
      "Dashboards",
      "Wireframing",
      "Prototyping",
      "Responsive Layouts",
    ],
    tags: ["UI/UX", "Web", "Dashboards"],
    cover: img(`${MEDIA_ORIGIN}/assets/work/ui-design/cover-logo.jpg`, 2400, 1500, "TC. UI design board, surrounded by tablets and phones showing this portfolio"),
    gallery: [],
    results: [],
    highlights: [
      "Wireframing, prototyping and responsive layouts in Figma and Framer.",
    ],
    sections: [
      {
        id: "websites",
        title: "Website interfaces",
        description:
          "The design of this portfolio, laid out in Figma — desktop and mobile screens built on shared colours and text styles.",
        media: [
          img(`${UI}/home-desktop-hero.webp`, 1440, 900, "Portfolio website, desktop home page — hero with name, portrait and navigation"),
          img(`${UI}/home-mobile-hero.webp`, 628, 1359, "Portfolio website, mobile home page — hero with portrait and Download CV button"),
          img(`${UI}/home-desktop-services.webp`, 1440, 900, "Portfolio website, desktop — What I Do section with three service cards"),
          img(`${UI}/home-desktop-case-studies.webp`, 1440, 900, "Portfolio website, desktop — Case Studies section with project cards"),
          img(`${UI}/home-mobile-case-studies.webp`, 628, 1359, "Portfolio website, mobile — Case Studies section with stacked project cards"),
          img(`${UI}/home-desktop-playground.webp`, 1440, 1140, "Portfolio website, desktop — Playground section with scattered posters and creatives"),
          img(`${UI}/contact-page-desktop.webp`, 1440, 900, "Portfolio website, desktop contact page — Let's create something meaningful"),
          img(`${UI}/home-mobile-playground.webp`, 628, 1359, "Portfolio website, mobile — Playground section in two columns"),
          img(`${UI}/work-page-desktop.webp`, 1440, 1700, "Portfolio website, desktop work page — Selected Work title, filters and first project"),
        ],
      },
      { id: "landing-pages", title: "Landing pages", media: [] },
      { id: "dashboards", title: "Dashboards", media: [] },
      { id: "explorations", title: "UI/UX explorations", media: [] },
    ],
  },
];

/** Which media types a project actually has (placeholders don't count). */
export function mediaKinds(cs: Pick<CaseStudyEntry, "cover" | "gallery" | "sections">) {
  const all = [cs.cover, ...cs.gallery, ...(cs.sections ?? []).flatMap((x) => x.media)];
  const images = all.filter((m) => m?.kind === "image").length;
  const videos = all.filter((m) => m?.kind === "video").length;
  const label =
    images && videos ? "Graphics + Video" : images ? "Graphics" : videos ? "Video" : null;
  return { images, videos, label };
}

/** Real (non-placeholder) media item. */
export type RealMedia = Extract<Media, { kind: "image" | "video" }>;

/**
 * The best real visual to preview a project with: the cover, else the first
 * real image/video in the gallery or sections. null when there is none yet.
 */
export function previewMedia(
  cs: Pick<CaseStudyEntry, "cover" | "gallery" | "sections">,
): RealMedia | null {
  const all = [cs.cover, ...cs.gallery, ...(cs.sections ?? []).flatMap((x) => x.media)];
  return (all.find((m) => m?.kind === "image" || m?.kind === "video") as RealMedia | undefined) ?? null;
}

/**
 * Display order: dated projects newest first, then undated ones in the
 * order written above. Numbers and period labels are derived — never typed.
 */
export const caseStudies: CaseStudy[] = (() => {
  const resolved = caseStudyEntries.map((e) => ({
    ...e,
    date:
      e.date === "from-sections"
        ? spanOf((e.sections ?? []).flatMap((x) => (x.date ? [x.date] : [])))
        : e.date,
  }));
  const dated = resolved
    .filter((e): e is typeof e & { date: ProjectDate } => e.date !== null)
    .sort(compareNewestFirst);
  const undated = resolved.filter((e) => e.date === null);
  const slugs = new Set<string>();
  return [...dated, ...undated].map((e, i) => {
    if (slugs.has(e.slug)) throw new Error(`Duplicate case study slug "${e.slug}"`);
    slugs.add(e.slug);
    return {
      ...e,
      index: String(i + 1).padStart(2, "0"),
      period: e.date ? formatPeriod(e.date) : null,
      group: e.date ? ("dated" as const) : ("undated" as const),
    };
  });
})();

/* ───────────────────────── Playground ───────────────────────── */

export const playground: Media[] = [
  img(
    `${MEDIA_ORIGIN}/assets/work/karmatalks/akashic-reading.jpeg`,
    1572,
    808,
    "KarmaTalks — Trusted Akashic reading experts",
  ),
  img(
    `${MEDIA_ORIGIN}/assets/work/vinayaka/images/social-media/spider-man-day.webp`,
    1200,
    1500,
    "Spider‑Man Day eyewear creative",
  ),
  img(
    `${MEDIA_ORIGIN}/assets/work/karmatalks/aura-scan.jpeg`,
    1080,
    1080,
    "KarmaTalks — Scan your aura from home",
  ),
  img(
    `${SP}/images/social-media/textile-women.webp`,
    1080,
    1350,
    "Summentor Pro — Textile & women empowerment initiative",
  ),
  img(
    `${MEDIA_ORIGIN}/assets/work/karmatalks/black-magic-removal.jpeg`,
    1200,
    1500,
    "KarmaTalks — Black magic removal app creative",
  ),
  img(
    `${SP}/images/social-media/government-schemes.webp`,
    1080,
    1350,
    "Summentor Pro — 7 government schemes every MSME owner should know",
  ),
  img(
    `${MEDIA_ORIGIN}/assets/work/karmatalks/naukri-story.jpeg`,
    900,
    1600,
    "KarmaTalks — Naukri kab milegi story creative",
  ),
  img(
    `${SP}/images/social-media/msme-day.webp`,
    1080,
    1350,
    "Summentor Pro — Happy MSME Day",
  ),
  img(
    `${MEDIA_ORIGIN}/assets/work/vinayaka/images/social-media/ganesh-chaturthi-3d-clear-vision.webp`,
    1080,
    1350,
    "Vinayaka Eye Care — 3D vision festive creative",
  ),
  img(
    `${BFM}/images/social-media/ginger-sack-caricature.jpg`,
    560,
    520,
    "Viksit Tripura’r Barta — caricature of a man running off with a sack of ginger",
  ),
  vid(
    `${V}/videos/vision-explainer-space-animation.mp4`,
    `${V}/videos/posters/vision-explainer-space-animation.webp`,
    720,
    1280,
    "Vinayaka Eye Care — motion graphics reel: an animated satellite‑and‑rocket story about near and distance vision",
  ),
  img(
    `${FL}/images/social-media/ivf-never-become-a-mother.webp`,
    1080,
    1419,
    "Florance IVF — illustrated post on the feeling of becoming a mother",
  ),
  img(
    `${BFM}/images/social-media/hornbill-festival-tripura-culture.webp`,
    1080,
    1350,
    "Viksit Tripura’r Barta — Hornbill Festival post with an illustrated hornbill",
  ),
  img(
    `${AC}/images/social-media/exam-wish-yudh-ki-taiyari.webp`,
    2400,
    2400,
    "Apogee Chemistry Classes — “Yudh ki taiyari karo Parth” exam‑season wish",
  ),
  img(
    `${DIT}/images/multi-client/sagar-product-catalogue-2023-kitchen.webp`,
    1131,
    1599,
    "Sagar product catalogue 2023 cover — kitchen chimney",
  ),
  img(
    `${SL}/images/print-media/stop-drugs-prevent-hiv-poster.webp`,
    2000,
    2990,
    "Sanjivani Laboratory — “Stop drugs. Prevent HIV.” awareness poster",
  ),
  img(
    `${VV}/images/youtube-thumbnails/ramayan-unknown-facts.webp`,
    1024,
    576,
    "VedicVox — YouTube thumbnail: Ramayan unknown facts",
  ),
];

/* ───────────────────────── Career ───────────────────────── */

export const career = [
  {
    role: "Senior Graphic Designer",
    company: "Bharat Futureminds (under Jarvis.consulting)",
    period: "Sep 2026 — Present",
    detail:
      "Social media creatives, outdoor banners and posters for client campaigns; motion graphics and video editing; caricatures and logo design; designed dadsintown.in and dadsintownproperties.in.",
  },
  {
    role: "Graphic Designer & Video Editor",
    company: "Vinayaka Eye Care · Freelance",
    period: "Jul 2026 — Present",
    detail:
      "Premium brand creatives, product advertising and seasonal campaigns for an optical retail brand, plus product and promotional videos.",
  },
  {
    role: "Creative Graphic Designer & Video Editor",
    company: "Summentor Pro · Freelance",
    period: "May 2026 — Present",
    detail:
      "Corporate branding, pitch decks and digital communication for MSME and business clients; promotional and corporate video editing.",
  },
  {
    role: "Creative Graphic Designer & Video Editor",
    company: "Florance Healthcare · Freelance",
    period: "2025 — Nov 2026",
    detail:
      "Healthcare campaigns, brochures and social media; colour‑graded promotional videos; AI‑assisted creative workflows.",
  },
  {
    role: "Creative Designer & Visual Strategist",
    company: "KarmaTalks · Freelance",
    period: "2025 — 2026",
    detail:
      "Branding assets, website visuals and social campaigns; contributed to campaign planning and creative strategy.",
  },
  {
    role: "Creative Designer & Content Visual Specialist",
    company: "VedicVox · Freelance",
    period: "2024 — 2025",
    detail:
      "YouTube thumbnails, educational visual content and digital storytelling assets.",
  },
  {
    role: "Freelance Creative & Motion Graphics Designer",
    company: "Multi‑client agency work",
    period: "2024 — Present",
    detail:
      "Concurrent creative accounts for healthcare, retail, corporate and edtech clients — from concept to final delivery.",
  },
  {
    role: "B.Tech, Computer Science & Engineering",
    company: "RR Institute of Technology",
    period: "2020 — 2024",
    detail: "Engineering foundation behind the web and UI/UX work.",
  },
];

/* ───────────────────────── Toolkit ───────────────────────── */

/** Ball palette uses the design tokens: mostly coral / cream / charcoal,
 *  with lime as the one occasional highlight. */
const C = palette;
export const tools = [
  { short: "Ps", name: "Photoshop", color: C.background, bg: C.coral },
  { short: "Ai", name: "Illustrator", color: C.coral, bg: C.text },
  { short: "Pr", name: "Premiere Pro", color: C.text, bg: C.surfaceElevated },
  { short: "Ae", name: "After Effects", color: C.background, bg: C.lime },
  { short: "Dv", name: "DaVinci Resolve", color: C.coral, bg: C.text },
  { short: "Fi", name: "Figma", color: C.text, bg: C.surfaceElevated },
  { short: "Fr", name: "Framer", color: C.background, bg: C.coral },
  { short: "Cv", name: "Canva Pro", color: C.coral, bg: C.surface },
  { short: "AI", name: "AI tools", color: C.background, bg: C.text },
];

export const languages = ["English", "Bengali (native)", "Hindi", "Basic Japanese"];

/* ───────────────────────── Testimonials ─────────────────────────
 * Copied verbatim from the existing Framer site.                  */

/** Photos are from the original Framer site, beside each testimonial there. */
export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  photo: { src: string; width: number; height: number; position: string };
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Tanmoy understood our vision perfectly and translated it into a strong visual identity. The designs were creative, professional, and delivered on time.",
    name: "Prateek",
    role: "Founder, VedicVox",
    photo: { src: `${MEDIA_ORIGIN}/assets/testimonials/prateek.jpg`, width: 1080, height: 1080, position: "50% 30%" },
  },
  {
    quote:
      "Working with Tanmoy was a great experience. His thumbnail designs captured the essence of my travel stories and helped create a stronger visual identity for my channel.",
    name: "Avanish",
    role: "Travel Content Creator",
    photo: { src: `${MEDIA_ORIGIN}/assets/testimonials/avanish.png`, width: 1069, height: 1471, position: "50% 32%" },
  },
  {
    quote:
      "Tanmoy has an excellent eye for design and branding. Every creative was delivered on time, aligned with my requirements.",
    name: "Ananya",
    role: "Marketing Consultant",
    photo: { src: `${MEDIA_ORIGIN}/assets/testimonials/ananya.png`, width: 946, height: 1146, position: "55% 22%" },
  },
];

export const workflowSteps = [
  {
    title: "Brief & Direction",
    text: "Understanding the brand, goals, audience and creative direction to build a strong visual foundation.",
  },
  {
    title: "Research & Ideas",
    text: "Exploring references, trends, layouts and concepts that align with the brand identity.",
  },
  {
    title: "Design Creation",
    text: "Typography, colour, composition and storytelling — crafted to the project goals.",
  },
  {
    title: "Final Delivery",
    text: "Refined, polished and optimised for digital platforms, branding and promotion.",
  },
];

export const nav = [
  { label: "About", href: "#about" },
  { label: "Work", href: "/work" },
  { label: "Playground", href: "#playground" },
  { label: "Career", href: "#career" },
  { label: "Contact", href: "/contact" },
];

/** WhatsApp click-to-chat link with an optional pre-filled message. */
export const whatsappHref = (text = "Hi Tanmoy, I'd like to discuss a project.") =>
  `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`;

/** Shown on the contact page. */
export const availability = [
  { title: "Freelance projects", text: "Branding, campaigns, motion and web design for businesses of any size." },
  { title: "Collaborations", text: "Agencies, studios and creators who need a design and motion partner." },
  { title: "Full-time opportunities", text: "Open to remote roles and relocation." },
];

/** Set NEXT_PUBLIC_SITE_URL to the live domain when deploying (used for SEO). */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
