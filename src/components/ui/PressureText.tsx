"use client";

import { memo, useEffect, useRef, type PointerEvent } from "react";
import { gsap, MOTION_MEDIA_QUERIES } from "@/lib/gsap";

interface PressureTextProps {
  readonly lines: readonly string[];
  readonly as?: "h1" | "h2";
  readonly interactive?: boolean;
  readonly className?: string;
}

interface CharRecord {
  el: HTMLSpanElement;
  cx: number;
  cy: number;
  quickY: gsap.QuickToFunc;
  quickScaleX: gsap.QuickToFunc;
  quickScaleY: gsap.QuickToFunc;
  isHot: boolean;
}

const BASE_RGB = [244, 246, 248] as const; // #F4F6F8 Ice White
const M_SKY_RGB = [0, 174, 239] as const; // #00AEEF M Light Blue
const M_DEEP_RGB = [0, 80, 164] as const; // #0050A4 M Deep Blue
const M_RED_RGB = [226, 39, 46] as const; // #E2272E M Motorsport Red

function mixRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function sampleMGradient(u: number, intensity: number): string {
  const clampedU = Math.max(0, Math.min(1, u));
  const brandColor =
    clampedU < 0.48
      ? mixRgb(M_SKY_RGB, M_DEEP_RGB, clampedU / 0.48)
      : mixRgb(M_DEEP_RGB, M_RED_RGB, (clampedU - 0.48) / 0.52);

  // Boost luminance smoothly so M Deep Blue remains vibrant over Carbon Black
  const boosted = mixRgb(brandColor, [255, 255, 255], 0.14);
  const finalRgb = mixRgb(BASE_RGB, boosted, Math.min(1, intensity * 1.15));
  return `rgb(${finalRgb[0]}, ${finalRgb[1]}, ${finalRgb[2]})`;
}

/**
 * Editorial headline renderer with kinetic character entrance masks and a
 * layout-read-free cursor-proximity "pressure" deformation swept smoothly
 * across the BMW M brand gradient (#00AEEF -> #0050A4 -> #E2272E).
 */
export const PressureText = memo(function PressureText({
  lines,
  as = "h1",
  interactive = true,
  className = "",
}: PressureTextProps) {
  const Tag = as;
  const containerRef = useRef<HTMLHeadingElement>(null);
  const recordsRef = useRef<CharRecord[]>([]);
  const canHoverRef = useRef(false);
  const boundsDirtyRef = useRef(true);
  const rafIdRef = useRef<number | null>(null);
  const pointerPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia(MOTION_MEDIA_QUERIES.anyMotion);

    const syncCapabilities = () => {
      canHoverRef.current = hoverQuery.matches && motionQuery.matches;
    };
    const markDirty = () => {
      boundsDirtyRef.current = true;
    };

    syncCapabilities();
    hoverQuery.addEventListener("change", syncCapabilities);
    motionQuery.addEventListener("change", syncCapabilities);
    window.addEventListener("resize", markDirty, { passive: true });
    window.addEventListener("scroll", markDirty, { passive: true });

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      hoverQuery.removeEventListener("change", syncCapabilities);
      motionQuery.removeEventListener("change", syncCapabilities);
      window.removeEventListener("resize", markDirty);
      window.removeEventListener("scroll", markDirty);
    };
  }, []);

  const ensureRecords = () => {
    if (!containerRef.current) return [];
    if (recordsRef.current.length === 0) {
      const charEls = Array.from(
        containerRef.current.querySelectorAll<HTMLSpanElement>("[data-hero-char]")
      );
      recordsRef.current = charEls.map((el) => ({
        el,
        cx: 0,
        cy: 0,
        quickY: gsap.quickTo(el, "y", { duration: 0.22, ease: "power3.out" }),
        quickScaleX: gsap.quickTo(el, "scaleX", {
          duration: 0.22,
          ease: "power3.out",
        }),
        quickScaleY: gsap.quickTo(el, "scaleY", {
          duration: 0.22,
          ease: "power3.out",
        }),
        isHot: false,
      }));
      boundsDirtyRef.current = true;
    }

    if (boundsDirtyRef.current) {
      recordsRef.current.forEach((rec) => {
        const rect = rec.el.getBoundingClientRect();
        rec.cx = rect.left + rect.width / 2;
        rec.cy = rect.top + rect.height / 2;
      });
      boundsDirtyRef.current = false;
    }

    return recordsRef.current;
  };

  const applyPressureFrame = () => {
    rafIdRef.current = null;
    const records = ensureRecords();
    if (records.length === 0) return;

    const { x: px, y: py } = pointerPosRef.current;
    const radius = 148;
    const maxDist = radius * 1.45;
    const sigmaSq = 2 * (radius * 0.52) ** 2;

    records.forEach((rec) => {
      const dx = rec.cx - px;
      const dy = rec.cy - py;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        if (rec.isHot) {
          rec.quickScaleY(1);
          rec.quickScaleX(1);
          rec.quickY(0);
          rec.el.style.color = "";
          rec.isHot = false;
        }
        return;
      }

      const falloff = Math.exp(-(dist * dist) / sigmaSq);
      rec.quickScaleY(1 - 0.16 * falloff);
      rec.quickScaleX(1 + 0.14 * falloff);
      rec.quickY(3.5 * falloff);
      rec.isHot = true;

      // Map horizontal offset relative to cursor across Light Blue -> Deep Blue -> Red
      const gradientPos = (dx / radius + 1) * 0.5;
      rec.el.style.color = sampleMGradient(gradientPos, falloff);
    });
  };

  const handlePointerEnter = () => {
    boundsDirtyRef.current = true;
  };

  const handlePointerMove = (event: PointerEvent<HTMLHeadingElement>) => {
    if (!interactive || !canHoverRef.current) return;
    pointerPosRef.current.x = event.clientX;
    pointerPosRef.current.y = event.clientY;

    if (rafIdRef.current === null) {
      rafIdRef.current = window.requestAnimationFrame(applyPressureFrame);
    }
  };

  const handlePointerLeave = () => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (!interactive || !canHoverRef.current) return;

    recordsRef.current.forEach((rec) => {
      rec.quickScaleY(1);
      rec.quickScaleX(1);
      rec.quickY(0);
      rec.el.style.color = "";
      rec.isHot = false;
    });
  };

  const accessibleText = lines.join(" ");

  return (
    <Tag
      ref={containerRef}
      data-cursor="pressure"
      aria-label={accessibleText}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`select-none ${className}`}
    >
      {lines.map((line, lineIdx) => (
        <span
          key={line}
          aria-hidden="true"
          className="block overflow-hidden pb-[0.1em] last:pb-0"
        >
          <span data-hero-line className="inline-block will-change-transform">
            {line.split(" ").map((word, wordIdx, words) => (
              <span
                key={`${lineIdx}-${wordIdx}-${word}`}
                className="inline-block whitespace-nowrap"
                data-hero-accent={
                  lineIdx === lines.length - 1 && wordIdx >= words.length - 2
                    ? word
                    : undefined
                }
              >
                {Array.from(word).map((char, charIdx) => (
                  <span
                    key={`${lineIdx}-${wordIdx}-${charIdx}-${char}`}
                    data-hero-char
                    className="inline-block origin-center will-change-transform transition-colors duration-150"
                  >
                    {char}
                  </span>
                ))}
                {wordIdx < words.length - 1 ? "\u00A0" : null}
              </span>
            ))}
          </span>
        </span>
      ))}
    </Tag>
  );
});
