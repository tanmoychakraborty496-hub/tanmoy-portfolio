/**
 * The one section label used across the site: a thin outlined capsule with a
 * small dot and uppercase text (originally the FAQ pill).
 *
 * `as` keeps the right semantics: section labels that name their section are
 * headings (h2/h3, with `id` for aria-labelledby); decorative kickers are <p>
 * or <span>. `tone="live"` swaps the coral dot for the pulsing green
 * availability dot.
 *
 * `fit` (for long, variable text such as case-study categories) keeps the
 * label on one line on phones: below `sm` the padding and letter-spacing
 * tighten and the font size scales to the text's measured width and the width
 * of the nearest `@container`, never above the standard 0.68rem. From `sm` up it is
 * the standard pill.
 */
type Tag = "h1" | "h2" | "h3" | "p" | "span";

/** Montserrat 600 uppercase advance widths (1/1000 em), for `fit` labels. */
const GLYPH: Record<string, number> = {"0":673,"1":381,"2":582,"3":578,"4":679,"5":580,"6":627,"7":608,"8":652,"9":627,"A":762,"B":761,"C":693,"D":826,"E":670,"F":637,"G":772,"H":810,"I":319,"J":527,"K":729,"L":599,"M":955,"N":810,"O":842,"P":719,"Q":842,"R":731,"S":629,"T":609,"U":789,"V":729,"W":1144,"X":682,"Y":693,"Z":663," ":276,"·":285,"&":703,"/":318,",":244,".":244,"-":386,"—":1000,"'":254,"(":347,")":348,"+":591};
const FIT_TRACKING = 0.06; // em, phones only

/** Rendered width of `text` in em (uppercase, FIT_TRACKING), with 3% headroom. */
function emWidth(text: string) {
  let w = 0;
  for (const ch of text.toUpperCase()) w += (GLYPH[ch] ?? 760) / 1000 + FIT_TRACKING;
  return Math.ceil(w * 1.03 * 100) / 100;
}

export function SectionLabel({
  children,
  as: As = "p",
  id,
  tone = "coral",
  fit = false,
  className = "",
}: {
  children: React.ReactNode;
  as?: Tag;
  id?: string;
  tone?: "coral" | "live";
  fit?: boolean;
  className?: string;
}) {
  const em = fit && typeof children === "string" ? emWidth(children) : 0;
  const base =
    "inline-flex max-w-full items-center rounded-full border border-line-strong py-1.5 font-sans font-semibold uppercase leading-[1.5] text-paper/85";
  const sizing = em
    ? // Phones: font size = available width ÷ text width in em; 38px = padding + dot + gap + border + safety.
      "gap-1.5 px-2.5 whitespace-nowrap tracking-[0.06em] text-[length:clamp(0.5rem,calc((100cqi_-_38px)_/_var(--label-em)),0.68rem)] sm:gap-2 sm:px-3.5 sm:tracking-[var(--tracking-label)] sm:text-[0.68rem]"
    : "gap-2 px-3.5 text-[0.68rem] tracking-[var(--tracking-label)]";
  return (
    <As
      id={id}
      className={`${base} ${sizing} ${className}`}
      style={em ? ({ "--label-em": em } as React.CSSProperties) : undefined}
    >
      {tone === "live" ? (
        <span aria-hidden className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
        </span>
      ) : (
        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
      )}
      <span className="min-w-0">{children}</span>
    </As>
  );
}
