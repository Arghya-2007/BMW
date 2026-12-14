"use client";

import Link from "next/link";
import { useAudio } from "@/hooks/useAudio";

interface BrandMarkProps {
  readonly href?: string;
  readonly showSeriesLabel?: boolean;
  readonly className?: string;
}

/**
 * Minimal BMW M text-based brand identifier with an abstract three-color
 * motorsport hairline detail. Intentionally avoids recreating proprietary
 * circular emblems.
 */
export function BrandMark({
  href = "#hero",
  showSeriesLabel = true,
  className = "",
}: BrandMarkProps) {
  const { playSfx } = useAudio();

  return (
    <Link
      href={href}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          playSfx("ui-hover");
        }
      }}
      onClick={() => playSfx("ui-click")}
      aria-label="BMW M Performance Division — Return to top"
      className={`group inline-flex items-center gap-3 py-1.5 text-ice transition-colors duration-200 ${className}`}
    >
      {/* Abstract slanted three-stripe M-inspired precision mark */}
      <svg
        width="26"
        height="14"
        viewBox="0 0 26 14"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
      >
        <path d="M5.2 14H0.4L5.6 0H10.4L5.2 14Z" fill="#00AEEF" />
        <path d="M11.6 14H6.8L12 0H16.8L11.6 14Z" fill="#0050A4" />
        <path d="M18 14H13.2L18.4 0H23.2L18 14Z" fill="#E2272E" />
      </svg>

      <span className="flex items-baseline gap-2.5">
        <span className="font-display text-lg font-bold uppercase tracking-[0.14em] text-ice sm:text-xl">
          BMW <span className="text-m-sky">M</span>
        </span>
        {showSeriesLabel ? (
          <>
            <span
              className="hidden h-3 w-px bg-white/15 sm:inline-block"
              aria-hidden="true"
            />
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-titanium sm:inline-block">
              M4 Competition
            </span>
          </>
        ) : null}
      </span>
    </Link>
  );
}
