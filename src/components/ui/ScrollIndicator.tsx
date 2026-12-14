"use client";

import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { useAudio } from "@/hooks/useAudio";

interface ScrollIndicatorProps {
  readonly href?: string;
  readonly label?: string;
}

/**
 * Restrained vertical scroll cue paired with an animated dark-mode vector
 * chevron and clean hover border response.
 */
export function ScrollIndicator({
  href = "#brand-introduction",
  label = "Scroll to explore",
}: ScrollIndicatorProps) {
  const { playSfx } = useAudio();

  return (
    <a
      href={href}
      data-hero-meta
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          playSfx("ui-hover");
        }
      }}
      onClick={() => playSfx("ui-click")}
      aria-label={`${label} — Jump to Brand Introduction`}
      className="group inline-flex items-center gap-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-titanium transition-[colors,transform] duration-200 hover:scale-[1.02] hover:text-ice"
    >
      <span className="hidden sm:inline">{label}</span>
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-carbon/50 transition-colors duration-300 group-hover:border-m-sky/80">
        <AnimatedIcon
          name="scroll-down"
          className="h-4 w-4 text-titanium transition-colors duration-300 group-hover:text-m-sky"
        />
      </span>
    </a>
  );
}
