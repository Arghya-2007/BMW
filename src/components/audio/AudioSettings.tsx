"use client";

import { useEffect, useId, useRef, type CSSProperties, type RefObject } from "react";
import { RotateCcw, X } from "lucide-react";
import { useAudio } from "@/hooks/useAudio";
import type { AudioBusId } from "@/types/audio";

interface AudioSettingsProps {
  readonly isOpen?: boolean;
  readonly onClose?: () => void;
  readonly triggerRef?: RefObject<HTMLButtonElement | null>;
  readonly anchorRightPx?: number;
  readonly variant?: "popover" | "inline";
  readonly id?: string;
}

interface BusControlSpec {
  readonly bus: AudioBusId;
  readonly label: string;
  readonly sublabel: string;
}

const BUS_CONTROLS: readonly BusControlSpec[] = [
  {
    bus: "master",
    label: "Master Output",
    sublabel: "Global ceiling",
  },
  {
    bus: "ambience",
    label: "Engine Ambience",
    sublabel: "Atmospheric bed",
  },
  {
    bus: "sfx",
    label: "Interface Effects",
    sublabel: "Tactile cues",
  },
];

function VolumeSlidersContent({ idPrefix }: { readonly idPrefix: string }) {
  const { volumes, setVolume, playSfx } = useAudio();

  return (
    <div className="space-y-3.5">
      {BUS_CONTROLS.map((item) => {
        const pct = Math.round(volumes[item.bus] * 100);
        const inputId = `${idPrefix}-${item.bus}`;
        const sliderStyle = {
          "--slider-pct": `${pct}%`,
        } as CSSProperties;

        return (
          <div key={item.bus} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor={inputId}
                className="flex items-baseline gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ice"
              >
                <span>{item.label}</span>
                <span className="hidden text-[10px] font-normal tracking-[0.06em] text-muted sm:inline">
                  {item.sublabel}
                </span>
              </label>

              <span className="font-mono text-[11px] text-m-sky tabular-nums">
                {pct}%
              </span>
            </div>

            <input
              id={inputId}
              type="range"
              min={0}
              max={100}
              step={1}
              value={pct}
              style={sliderStyle}
              aria-label={item.label}
              aria-valuetext={`${pct} percent`}
              onChange={(event) => {
                setVolume(item.bus, Number(event.target.value) / 100);
              }}
              onPointerUp={(event) => {
                if (event.pointerType === "mouse" && item.bus === "sfx") {
                  playSfx("ui-click");
                }
              }}
              className="m-audio-slider"
            />
          </div>
        );
      })}
    </div>
  );
}

export function AudioSettings({
  isOpen = false,
  onClose,
  triggerRef,
  anchorRightPx,
  variant = "popover",
  id = "audio-settings-popover",
}: AudioSettingsProps) {
  const {
    isEnabled,
    isAudioSupported,
    isAutoplayBlocked,
    loadStatus,
    volumes,
    resetVolumes,
    playSfx,
    enableSound,
  } = useAudio();

  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const baseId = useId();

  useEffect(() => {
    if (variant !== "popover" || !isOpen) return;

    const rafId = window.requestAnimationFrame(() => {
      const firstSlider = panelRef.current?.querySelector<HTMLInputElement>(
        'input[type="range"]'
      );
      firstSlider?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
        triggerRef?.current?.focus({ preventScroll: true });
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      if (triggerRef?.current?.contains(target)) return;
      onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, onClose, triggerRef, variant]);

  if (variant === "inline") {
    return (
      <div
        id={id}
        className="rounded-[4px] border border-hairline bg-carbon/75 p-4"
      >
        <div className="mb-3 flex items-center justify-between gap-3 border-b border-hairline pb-2.5">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isEnabled && volumes.master > 0.001
                  ? "bg-m-sky"
                  : "bg-white/25"
              }`}
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-titanium">
              Audio Mix Console
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx("ui-click");
              resetVolumes();
            }}
            aria-label="Reset audio mix volumes to defaults"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ice"
          >
            <RotateCcw className="h-3 w-3 stroke-[1.6]" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <VolumeSlidersContent idPrefix={baseId} />
      </div>
    );
  }

  if (!isOpen) return null;

  const statusText = !isAudioSupported || loadStatus === "unavailable"
    ? "UNAVAILABLE"
    : isAutoplayBlocked
      ? "GESTURE REQUIRED"
      : isEnabled && volumes.master > 0.001
        ? "ACTIVE"
        : isEnabled
          ? "MASTER MUTED"
          : "STANDBY";

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-label="BMW M audio volume settings"
      style={
        typeof anchorRightPx === "number"
          ? { right: `${Math.max(12, anchorRightPx)}px` }
          : undefined
      }
      className="pointer-events-auto absolute top-full right-4 z-50 mt-2.5 w-[min(calc(100vw-1.5rem),308px)] origin-top-right overflow-hidden rounded-[6px] border border-white/15 bg-graphite/96 p-4 shadow-[0_24px_64px_rgba(7,9,12,0.88),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-200 sm:right-6"
    >
      {/* Top subtle BMW M tri-color hairline */}
      <div
        aria-hidden="true"
        className="m-tri-hairline absolute inset-x-0 top-0 h-[1.5px] opacity-85"
      />

      {/* Header */}
      <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-hairline pb-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            Sound Architecture
          </p>
          <div className="mt-0.5 flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isEnabled && volumes.master > 0.001
                  ? "bg-m-sky"
                  : "bg-white/25"
              }`}
            />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ice">
              {statusText}
            </span>
          </div>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={() => {
            playSfx("ui-click");
            onClose?.();
            triggerRef?.current?.focus({ preventScroll: true });
          }}
          aria-label="Close audio settings"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-white/12 bg-carbon/80 text-titanium transition-colors hover:border-m-sky/60 hover:text-ice"
        >
          <X className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
        </button>
      </div>

      {/* Sliders */}
      <VolumeSlidersContent idPrefix={baseId} />

      {/* Footer utility bar */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-hairline pt-3">
        {(!isEnabled || isAutoplayBlocked) &&
        isAudioSupported &&
        loadStatus !== "unavailable" ? (
          <button
            type="button"
            onClick={() => {
              void enableSound();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-m-sky/35 bg-m-sky/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-m-sky transition-colors hover:bg-m-sky/20"
          >
            {isAutoplayBlocked ? "Activate sound" : "Enable sound"}
          </button>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {loadStatus === "degraded"
              ? "Partial fallback"
              : "3-Bus Web Audio"}
          </span>
        )}

        <button
          type="button"
          onClick={() => {
            playSfx("ui-click");
            resetVolumes();
          }}
          aria-label="Reset volumes to default mix"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-titanium transition-colors hover:bg-white/[0.05] hover:text-ice"
        >
          <RotateCcw className="h-3 w-3 stroke-[1.6]" aria-hidden="true" />
          <span>Default</span>
        </button>
      </div>
    </div>
  );
}
