# Tanmoy Chakraborty — Portfolio

Next.js 16 · React 19 · Tailwind CSS 4 · GSAP (ScrollTrigger, SplitText, Draggable) · Lenis · React Three Fiber · Rapier

```bash
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # serve the production build
```

## Where things live

| What | File |
| --- | --- |
| **All content** — copy, links, case studies, career, tools | `lib/content.ts` |
| Design tokens (colour, type, spacing, radii) + shared component styles | `app/globals.css` |
| Token mirror for WebGL / e-mail / meta | `lib/tokens.ts` |
| Shared UI (section label, stats, achievements, reveals, page transition) | `components/ui/` |
| Page order | `app/page.tsx` |
| Work page (all projects + filters) | `app/work/page.tsx`, `components/work/WorkGallery.tsx` |
| Case study pages | `app/work/[slug]/page.tsx` |
| Contact page / form logic | `app/contact/page.tsx`, `app/contact/actions.ts`, `lib/contact.ts` |
| 3D hero avatar (depth relief of your render) | `components/three/PhotoAvatar.tsx` |
| 3D hero scene / GLB swap | `components/three/HeroScene.tsx` |
| Avatar texture + depth map | `public/images/tanmoy-avatar.webp`, `public/images/tanmoy-avatar-depth.png` |
| Images | `public/assets/…` |
| Downloadable CV | `public/cv/Tanmoy_Chakraborty_CV.pdf` |

## Design system — Controlled Colour

All tokens live in the `@theme` block of `app/globals.css`; components never use raw hex values.

| Token | Value | Use |
| --- | --- | --- |
| `--color-background` (`ink`) | `#202321` | page background (dominant) |
| `--color-surface` / `-elevated` | `#292C29` / `#323530` | cards, panels, media frames |
| `--color-text` (`paper`) | `#F2EBDD` | primary type |
| `--color-text-secondary` (`muted`) | `#A5A69E` | body copy, labels |
| `--color-border` (`line`) | `rgba(242,235,221,.14)` | dividers, outlines |
| `--color-coral` | `#FF765E` | primary accent |
| `--color-lime` | `#B9E769` | occasional highlights only — availability, success |
| `--color-blue` | `#77B9E8` | keyboard focus ring only |

- **Type — two families only:** Playfair Display (`font-display`, weights 500–700) for hero, section, page and
  project titles; Montserrat (`font-sans`, weights 400–700) for body, navigation, buttons, labels, tags, metadata
  and forms. Loaded in `app/layout.tsx` via `next/font/google`. Heading sizes come from `type-display-xl`,
  `type-display`, `type-section`, `type-title`; labels use `eyebrow`. Role weights and tracking are tokens
  (`--weight-display`, `--weight-title`, `--weight-label`, `--tracking-display`, `--tracking-label`).
- **Spacing:** `--space-section` (between sections, via `section-y`), `--space-block`, `--space-stack`,
  `--space-page-top` (via `page-top`); one content width `--max` (1440px) via `container-x`.
- **Radii:** `rounded-chip` (pills), `rounded-card` (1rem), `rounded-media` (1.5rem).
- **Components:** `btn` + `btn-primary` / `btn-outline`, `tag`, `chip-overlay`, `link-underline`.
- **Motion:** text reveals use SplitText masks (`.split-*-mask`) with a built-in allowance so glyphs are never
  clipped; route changes cross-fade via `components/ui/PageTransition.tsx`. All motion respects
  `prefers-reduced-motion`. If you change a colour in `globals.css`, change it in `lib/tokens.ts` too.

## Common updates

**Replace a placeholder with a real image or video** — in `lib/content.ts`, swap a
`ph("…", ratio)` entry for one of:

```ts
img("/assets/work/dadsintown/home.png", 1920, 1200, "DadsInTown homepage")
{ kind: "video", src: "/assets/work/motion/reel-01.mp4", poster: "/assets/work/motion/reel-01.jpg", width: 1080, height: 1920, alt: "Product reel" }
```

Put the file in `public/assets/…`, and use its real pixel width/height so the original
aspect ratio is kept. Videos autoplay muted when in view.

**Add social links** — set `href` for Behance / Dribbble in `socials` (currently `null`,
shown as "soon").

**Add or re-date a project** — in `lib/content.ts`, add an entry anywhere in
`caseStudyEntries` with a `date` copied from the CV:

```ts
date: { start: "2026-09", end: "present", source: "CV — Professional Experience" }
```

Use `"YYYY-MM"` when the month is known and `"YYYY"` when only the year is (never guess
a month). The Work section sorts newest first automatically (ties: the one that ran
later, ongoing first), numbers the cards 01, 02… and builds labels like
"Sep 2026 — Present". Set `date: null` for anything without a verified date: it appears
after the timeline under "Additional projects". The detail page's "next project" link
follows the same order.

**Work page filters** — `/work` lists every project newest first with category filters.
Filters come from `workCategories` in `lib/content.ts`; tag each project with
`categories: [...]` (a project can sit in several). Each card shows a "Graphics",
"Video" or "Graphics + Video" badge worked out from the project's real media, so
nothing needs setting by hand. Video covers play on hover.

**Sub-sections & media** — a project can have `sections` (e.g. the DadsInTown master
case study: websites, UI/UX, social, motion, video, reels…). Each section takes its own
mixed `media` list (`img(...)`, `{ kind: "video", ... }`), so add files to
`public/assets/work/<project>/` and list them in the right section. A project with
`cover: null` shows a typographic cover until you add one. Sections may carry their own
CV `date`; `date: "from-sections"` makes the project span its dated sections.

**Add measurable results** — fill `results: []` on a case study, e.g.
`{ value: "2×", label: "Engagement vs. last quarter" }`. Only add verified numbers.
While empty, a dashed reminder shows in `npm run dev` only (hidden in production).

**Hero avatar** — the hero renders `tanmoy-avatar.webp` as real 3D geometry, displaced
by `tanmoy-avatar-depth.png` (white = near), with cursor parallax and a coral light
that re-lights the surface. If you change the image, regenerate the depth map with a
monocular depth model (e.g. Depth Anything V2) at the same aspect ratio, and update
`ASPECT` in `PhotoAvatar.tsx`.

**Fully modelled avatar** — export a rigged `.glb` (Avaturn, Ready Player Me, Tripo,
Meshy, or a 3D artist) to `public/models/`, then set `avatarModelUrl` in
`components/three/HeroScene.tsx`. It replaces the depth relief; a node or bone named
"Head" will follow the cursor automatically.

**Contact form email delivery** — the form on `/contact` sends through
[Resend](https://resend.com) (free tier is plenty). Set these in `.env.local` locally
and in your hosting environment:

```
RESEND_API_KEY=re_xxxxxxxx                          # required
CONTACT_TO_EMAIL=tanmoychakraborty496@gmail.com     # optional, defaults to profile.email
CONTACT_FROM_EMAIL="Portfolio <hello@your-domain.com>"  # optional, needs a verified domain
```

Without `CONTACT_FROM_EMAIL`, Resend's test sender is used, which only delivers to the
address that owns the Resend account. Without `RESEND_API_KEY` the form never fakes a
success: it tells the visitor it can't send yet and offers a pre-filled email / WhatsApp
message instead. Project types and budget ranges are edited in `lib/contact.ts`.

**Live domain (SEO)** — set `NEXT_PUBLIC_SITE_URL=https://your-domain.com` in your
hosting environment so canonical URLs, Open Graph and the sitemap use it.

## Asset sources

Project visuals in `public/assets/work` and photos in `public/assets/about` were
downloaded at original resolution from the existing Framer portfolio
(tanmoy.framer.media). DadsInTown and Motion/Video use designed placeholders until
real assets are supplied.
