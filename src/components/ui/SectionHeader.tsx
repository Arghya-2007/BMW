import type { ReactNode } from "react";

interface SectionHeaderProps {
  readonly indexLabel: string;
  readonly lines: readonly string[];
  readonly lead?: string;
  readonly className?: string;
  readonly headingAs?: "h2" | "h3";
  readonly id?: string;
  readonly children?: ReactNode;
}

export function SectionHeader({
  indexLabel,
  lines,
  lead,
  className = "",
  headingAs = "h2",
  id,
  children,
}: SectionHeaderProps) {
  const HeadingTag = headingAs;

  return (
    <div className={className}>
      <p
        data-reveal
        className="mb-5 font-mono text-xs tracking-[0.04em] text-muted"
      >
        {indexLabel}
      </p>

      <HeadingTag
        id={id}
        data-reveal
        className="font-display text-4xl font-semibold tracking-[-0.03em] leading-[0.98] text-warm sm:text-5xl md:text-6xl"
      >
        {lines.map((line, idx) => (
          <span key={line} className="block">
            {line}
            {idx < lines.length - 1 ? <span className="sr-only"> </span> : null}
          </span>
        ))}
      </HeadingTag>

      {lead ? (
        <p
          data-reveal
          className="mt-6 max-w-xl text-base leading-relaxed text-silver sm:text-lg"
        >
          {lead}
        </p>
      ) : null}

      {children}
    </div>
  );
}
