/** Numbered section header, e.g. "01 — About me". */
export function SectionLabel({
  index,
  title,
  id,
  className = "",
}: {
  index: string;
  title: string;
  id?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="font-sans text-xs font-semibold tabular-nums text-coral">{index}</span>
      <span className="h-px w-10 bg-line-strong" />
      <h2 id={id} className="eyebrow !text-paper">
        {title}
      </h2>
    </div>
  );
}
