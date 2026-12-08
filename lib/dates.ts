/**
 * Project dates — written exactly as precise as the source (the CV).
 *
 *   "2026-09"   month known  → shown as "Sep 2026"
 *   "2025"      year only    → shown as "2025"
 *   "present"   ongoing      → shown as "Present" (end only)
 *
 * Never guess a month: if the CV says "2025", write "2025".
 */
export type DateStamp = `${number}` | `${number}-${number}`;

export type ProjectDate = {
  start: DateStamp;
  end: DateStamp | "present";
  /** Where the date comes from, so it can be re-checked later. */
  source: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parse(stamp: DateStamp) {
  const [y, m] = stamp.split("-").map(Number);
  if (!Number.isInteger(y) || (m !== undefined && (m < 1 || m > 12))) {
    throw new Error(`Invalid project date "${stamp}" — use "YYYY" or "YYYY-MM".`);
  }
  return { y, m };
}

function label(stamp: DateStamp | "present") {
  if (stamp === "present") return "Present";
  const { y, m } = parse(stamp);
  return m ? `${MONTHS[m - 1]} ${y}` : String(y);
}

/** "Sep 2026 — Present", "2025 — Nov 2026", "2024 — 2025". */
export function formatPeriod(d: ProjectDate) {
  return `${label(d.start)} — ${label(d.end)}`;
}

/**
 * Sortable number. Year-only dates count as January of that year — the
 * earliest they could be — so a known month never loses to a guess.
 */
function rank(stamp: DateStamp | "present") {
  if (stamp === "present") return Number.POSITIVE_INFINITY;
  const { y, m } = parse(stamp);
  return y * 12 + ((m ?? 1) - 1);
}

/**
 * Reverse chronological: newest start first; when two start together,
 * the one that ran later (ongoing first) wins; then alphabetical.
 */
export function compareNewestFirst(
  a: { date: ProjectDate; title: string },
  b: { date: ProjectDate; title: string },
) {
  return (
    rank(b.date.start) - rank(a.date.start) ||
    rank(b.date.end) - rank(a.date.end) ||
    a.title.localeCompare(b.title)
  );
}

/**
 * The overall range covered by several dated parts: earliest start to
 * latest end. Used when a project's date comes from its sub‑sections.
 */
export function spanOf(dates: ProjectDate[]): ProjectDate | null {
  if (!dates.length) return null;
  const start = dates.reduce((a, b) => (rank(b.start) < rank(a.start) ? b : a)).start;
  const end = dates.reduce((a, b) => (rank(b.end) > rank(a.end) ? b : a)).end;
  return { start, end, source: "Derived from dated sub‑sections" };
}
