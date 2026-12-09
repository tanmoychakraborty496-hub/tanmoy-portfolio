import type { CaseStudy } from "@/lib/content";
import { SectionLabel } from "@/components/ui/SectionLabel";

/**
 * Measurable results for a case study.
 * • With data → renders an "Impact" grid.
 * • Without data → renders nothing in production, and a dashed reminder
 *   in development so it's obvious where verified numbers can go.
 * Add results in lib/content.ts → caseStudies[n].results.
 */
export function ResultsSlot({ results }: { results: CaseStudy["results"] }) {
  if (results.length) {
    return (
      <div className="mt-12">
        <SectionLabel as="h2" className="mb-5">Impact</SectionLabel>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
          {results.map((r) => (
            <div key={r.label} className="bg-ink p-6">
              <p className="font-display text-4xl font-semibold text-coral">{r.value}</p>
              <p className="mt-2 text-sm text-muted">{r.label}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (process.env.NODE_ENV !== "production") {
    return (
      <div className="mt-12 rounded-card border border-dashed border-coral/40 p-6 text-sm text-muted">
        <span className="font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-coral">Dev note · </span>
        Space reserved for verified, measurable results. Add them in{" "}
        <code className="text-paper">lib/content.ts → results</code>. (Hidden in production.)
      </div>
    );
  }

  return null;
}
