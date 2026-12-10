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

/** Vinayaka Eye Care asset root. */
const V = "/assets/work/vinayaka";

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
      "/assets/about/tanmoy-portrait.jpg",
      899,
      1599,
      "Tanmoy Chakraborty, portrait",
    ),
    nature: img(
      "/assets/about/tanmoy-nature.jpg",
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
 * names are fine — next/image encodes them). `tone` sets the card's ambient
 * light: neutral, coral (cinematic) or green (digital studio).
 *
 * Note: "Brand Identity.png" contains the laptop/phone website mock-up and
 * "Digital & Web.png" the green stationery set, so each is used on the card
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
      src: "/images/Digital & Web.png",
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
      src: "/images/Motion & Video.png",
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
      src: "/images/Brand Identity.png",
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
    cover: null,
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
        media: [],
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
        media: [],
      },
    ],
  },
  {
    slug: "summentor-pro",
    title: "Summentor Pro",
    client: "Summentor Pro",
    category: "Business consulting · Branding & Video",
    categoryShort: "Consulting · Branding & Video",
    categories: ["Brand Identity", "Graphic Design"],
    date: { start: "2026-05", end: "present", source: "CV — Professional Experience" },
    summary:
      "Corporate branding, pitch decks and digital communication for MSME and business clients — with promotional and corporate video for presentations and campaigns.",
    services: [
      "Corporate Branding",
      "Visual Identity",
      "Pitch Decks",
      "Digital Communication",
      "Corporate Video",
    ],
    tags: ["Branding", "MSME", "Pitch decks", "Video"],
    cover: img(
      "/assets/work/summentor/cover.png",
      1536,
      1024,
      "Summentor Pro brand cover",
    ),
    gallery: [
      img(
        "/assets/work/summentor/grow-together.png",
        2160,
        2700,
        "Summentor Pro — Business don't grow alone",
      ),
      img(
        "/assets/work/summentor/msme-network.png",
        1080,
        1350,
        "Summentor Pro — Most MSMEs don't have a growth problem",
      ),
      img(
        "/assets/work/summentor/funding-gap.png",
        1080,
        1350,
        "Summentor Pro — India's ₹30 lakh crore MSME challenge",
      ),
      img(
        "/assets/work/summentor/government-schemes.png",
        1080,
        1350,
        "Summentor Pro — 7 government schemes every MSME owner should know",
      ),
      img(
        "/assets/work/summentor/textile-women.png",
        1080,
        1350,
        "Summentor Pro — Textile & women empowerment initiative",
      ),
      img(
        "/assets/work/summentor/msme-day.png",
        1080,
        1350,
        "Summentor Pro — Happy MSME Day",
      ),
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
      "Promotional and corporate videos for presentations and digital marketing campaigns.",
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
    cover: img(
      "/assets/work/karmatalks/cover.png",
      2048,
      1365,
      "KarmaTalks — Guidance for a better tomorrow, brand cover",
    ),
    gallery: [
      img(
        "/assets/work/karmatalks/app-launch.jpeg",
        1080,
        1080,
        "KarmaTalks — app launch creative",
      ),
      img(
        "/assets/work/karmatalks/akashic-reading.jpeg",
        1572,
        808,
        "KarmaTalks — Trusted Akashic reading experts",
      ),
      img(
        "/assets/work/karmatalks/aura-scan.jpeg",
        1080,
        1080,
        "KarmaTalks — Scan your aura from home",
      ),
      img(
        "/assets/work/karmatalks/black-magic-removal.jpeg",
        1200,
        1500,
        "KarmaTalks — Black magic removal app creative",
      ),
      img(
        "/assets/work/karmatalks/naukri-story.jpeg",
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
    cover: img(
      "/assets/work/brands/vedicvox.png",
      2048,
      1365,
      "VedicVox — Value matters, brand cover",
    ),
    gallery: [
      ph("YouTube thumbnails", 16 / 9),
      ph("Educational visual content", 4 / 5),
      ph("Digital storytelling asset", 16 / 9),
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
    cover: ph("IEC campaign — cover visual coming soon", 16 / 9, "video"),
    gallery: [
      ph("Awareness campaign video", 16 / 9, "video"),
      ph("Awareness campaign video — vertical", 9 / 16, "video"),
      ph("Visual communication content", 4 / 5),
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
    cover: img(
      "/assets/work/vinayaka/cover.png",
      1536,
      1024,
      "Vinayaka Eye Care logo — See better. Live better.",
    ),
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
    cover: img(
      "/assets/work/florance/cover.png",
      1035,
      730,
      "Florance logo on a clinic wall",
    ),
    gallery: [
      img(
        "/assets/work/florance/top-specialists.jpeg",
        905,
        1280,
        "Florance — Top specialist doctors now in Teliamura",
      ),
      img(
        "/assets/work/florance/knee-campaign.jpeg",
        1200,
        1500,
        "Florance — Bengali knee‑pain awareness creative",
      ),
      img(
        "/assets/work/florance/teliamura-inauguration.jpeg",
        1080,
        1350,
        "Florance — Diagnostic centre inauguration news update",
      ),
      img(
        "/assets/work/florance/doctors-banner.jpeg",
        1440,
        720,
        "Florance — Specialist doctors banner",
      ),
      img(
        "/assets/work/florance/services-banner.jpeg",
        1491,
        558,
        "Florance — Services and specialities banner",
      ),
      ph("Educational carousel — coming soon", 4 / 5),
      ph("Patient‑awareness video — coming soon", 9 / 16, "video"),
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
    cover: img(
      "/assets/work/summentor/cover.png",
      1536,
      1024,
      "Summentor Pro brand cover",
    ),
    gallery: [
      img(
        "/assets/work/karmatalks/cover.png",
        2048,
        1365,
        "KarmaTalks — Guidance for a better tomorrow, brand cover",
      ),
      img(
        "/assets/work/brands/vedicvox.png",
        2048,
        1365,
        "VedicVox — Value matters, brand cover",
      ),
      img(
        "/assets/work/brands/apogee-chemistry.png",
        1022,
        542,
        "Apogee Chemistry Classes logo",
      ),
      img(
        "/assets/work/brands/freelancing-gfx.png",
        1672,
        941,
        "Freelancing GFX brand banner",
      ),
      img(
        "/assets/work/summentor/grow-together.png",
        2160,
        2700,
        "Summentor Pro — Business don't grow alone",
      ),
      img(
        "/assets/work/summentor/msme-network.png",
        1080,
        1350,
        "Summentor Pro — Most MSMEs don't have a growth problem",
      ),
      img(
        "/assets/work/summentor/funding-gap.png",
        1080,
        1350,
        "Summentor Pro — India's ₹30 lakh crore MSME challenge",
      ),
      img(
        "/assets/work/karmatalks/app-launch.jpeg",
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
    cover: null,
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
        description: "Social media campaigns and property marketing creatives.",
        media: [],
      },
      {
        id: "brand-identity",
        title: "Brand identity",
        media: [],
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
        media: [],
      },
    ],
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
    cover: null,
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
    cover: null,
    gallery: [],
    results: [],
    highlights: [
      "Wireframing, prototyping and responsive layouts in Figma and Framer.",
    ],
    sections: [
      { id: "websites", title: "Website interfaces", media: [] },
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
    "/assets/work/karmatalks/akashic-reading.jpeg",
    1572,
    808,
    "KarmaTalks — Trusted Akashic reading experts",
  ),
  img(
    "/assets/work/vinayaka/images/social-media/spider-man-day.webp",
    1200,
    1500,
    "Spider‑Man Day eyewear creative",
  ),
  img(
    "/assets/work/karmatalks/aura-scan.jpeg",
    1080,
    1080,
    "KarmaTalks — Scan your aura from home",
  ),
  img(
    "/assets/work/summentor/textile-women.png",
    1080,
    1350,
    "Summentor Pro — Textile & women empowerment initiative",
  ),
  img(
    "/assets/work/karmatalks/black-magic-removal.jpeg",
    1200,
    1500,
    "KarmaTalks — Black magic removal app creative",
  ),
  img(
    "/assets/work/summentor/government-schemes.png",
    1080,
    1350,
    "Summentor Pro — 7 government schemes every MSME owner should know",
  ),
  img(
    "/assets/work/karmatalks/naukri-story.jpeg",
    900,
    1600,
    "KarmaTalks — Naukri kab milegi story creative",
  ),
  img(
    "/assets/work/summentor/msme-day.png",
    1080,
    1350,
    "Summentor Pro — Happy MSME Day",
  ),
  img(
    "/assets/work/vinayaka/images/social-media/ganesh-chaturthi-3d-clear-vision.webp",
    1080,
    1350,
    "Vinayaka Eye Care — 3D vision festive creative",
  ),
  ph("Illustration / caricature — coming soon", 1),
  ph("Experimental animation — coming soon", 4 / 5, "video"),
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
    photo: { src: "/assets/testimonials/prateek.jpg", width: 1080, height: 1080, position: "50% 30%" },
  },
  {
    quote:
      "Working with Tanmoy was a great experience. His thumbnail designs captured the essence of my travel stories and helped create a stronger visual identity for my channel.",
    name: "Avanish",
    role: "Travel Content Creator",
    photo: { src: "/assets/testimonials/avanish.png", width: 1069, height: 1471, position: "50% 32%" },
  },
  {
    quote:
      "Tanmoy has an excellent eye for design and branding. Every creative was delivered on time, aligned with my requirements.",
    name: "Ananya",
    role: "Marketing Consultant",
    photo: { src: "/assets/testimonials/ananya.png", width: 946, height: 1146, position: "55% 22%" },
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
