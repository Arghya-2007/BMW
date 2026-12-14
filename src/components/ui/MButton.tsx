"use client";

import type { PointerEvent, ReactNode } from "react";
import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { useAudio } from "@/hooks/useAudio";
import type { SfxId } from "@/types/audio";

type MButtonVariant = "primary" | "secondary";
type MButtonSize = "sm" | "md";
type MButtonIcon = "arrow-up-right" | "move-right" | "gauge" | "none";
type MButtonSoundRole = "auto" | "cta" | "secondary" | "none";

interface MButtonProps {
  readonly children: ReactNode;
  readonly href?: string;
  readonly onClick?: () => void;
  readonly variant?: MButtonVariant;
  readonly size?: MButtonSize;
  readonly icon?: MButtonIcon;
  readonly pill?: boolean;
  readonly className?: string;
  readonly ariaLabel?: string;
  readonly dataAttr?: string;
  readonly soundRole?: MButtonSoundRole;
}

const VARIANT_CLASSES: Record<MButtonVariant, string> = {
  primary:
    "border border-ice/90 bg-ice text-carbon shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_8px_24px_rgba(7,9,12,0.45)] group-hover:border-transparent",
  secondary:
    "border border-white/20 bg-graphite/60 text-ice backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_8px_24px_rgba(7,9,12,0.4)] group-hover:border-transparent",
};

const SIZE_CLASSES: Record<MButtonSize, string> = {
  sm: "h-9 px-4 text-[11px] tracking-[0.16em]",
  md: "h-12 px-7 text-xs tracking-[0.16em]",
};

/**
 * Engineered BMW M action button featuring an outer-only animated BMW M
 * tri-color gradient perimeter border on hover (zero inner fill intrusion)
 * paired with animated dark-mode vector micro-icons.
 */
export function MButton({
  children,
  href,
  onClick,
  variant = "primary",
  size = "md",
  icon = "move-right",
  pill = false,
  className = "",
  ariaLabel,
  dataAttr,
  soundRole = "auto",
}: MButtonProps) {
  const { playSfx } = useAudio();
  const radiusClass = pill ? "rounded-full" : "rounded-[4px]";

  const resolvedClickSfx: SfxId | null =
    soundRole === "none"
      ? null
      : soundRole === "cta"
        ? "ui-cta"
        : soundRole === "secondary"
          ? "ui-click"
          : variant === "primary"
            ? "ui-cta"
            : "ui-click";

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && soundRole !== "none") {
      playSfx("ui-hover");
    }
  };

  const handleClick = () => {
    if (resolvedClickSfx) {
      playSfx(resolvedClickSfx);
    }
    onClick?.();
  };

  const wrapperClasses = [
    "group relative inline-flex cursor-pointer items-center justify-center transition-transform duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.99]",
    className,
  ].join(" ");

  const surfaceClasses = [
    "relative z-10 inline-flex w-full items-center justify-center gap-2.5 font-semibold uppercase transition-colors duration-300",
    radiusClass,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
  ].join(" ");

  const renderIcon = () => {
    if (icon === "none") return null;
    if (icon === "arrow-up-right") {
      return <AnimatedIcon name="arrow-up-right" className="h-4 w-4" />;
    }
    if (icon === "gauge") {
      return <AnimatedIcon name="gauge" className="h-4 w-4" />;
    }
    return <AnimatedIcon name="move-right" className="h-4 w-4" />;
  };

  const innerContent = (
    <>
      {/* Outer-only BMW M tri-color animated gradient perimeter border on hover */}
      <span
        aria-hidden="true"
        className={`m-outer-gradient-ring pointer-events-none absolute -inset-[2px] z-20 overflow-hidden opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 ${radiusClass}`}
      >
        <span className="m-border-spinner m-conic-gradient absolute top-1/2 left-1/2 block w-[260%] aspect-square -translate-x-1/2 -translate-y-1/2" />
      </span>

      <span className={surfaceClasses}>
        <span>{children}</span>
        {renderIcon()}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        onPointerEnter={handlePointerEnter}
        onClick={handleClick}
        aria-label={ariaLabel}
        data-hero-cta={dataAttr === "hero-cta" ? "" : undefined}
        data-nav-cta={dataAttr === "nav-cta" ? "" : undefined}
        className={wrapperClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type="button"
      onPointerEnter={handlePointerEnter}
      onClick={handleClick}
      aria-label={ariaLabel}
      data-hero-cta={dataAttr === "hero-cta" ? "" : undefined}
      data-nav-cta={dataAttr === "nav-cta" ? "" : undefined}
      className={wrapperClasses}
    >
      {innerContent}
    </button>
  );
}
