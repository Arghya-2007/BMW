"use client";

import type { RefObject } from "react";
import { SlidersHorizontal, Volume2, VolumeX } from "lucide-react";
import { useAudio } from "@/hooks/useAudio";

interface SoundToggleProps {
  readonly pill?: boolean;
  readonly compactOnMobile?: boolean;
  readonly settingsOpen?: boolean;
  readonly onToggleSettings?: () => void;
  readonly settingsTriggerRef?: RefObject<HTMLButtonElement | null>;
  readonly settingsControlsId?: string;
  readonly showSettingsButton?: boolean;
  readonly hideSettingsOnMobile?: boolean;
  readonly dataAttr?: string;
  readonly className?: string;
}

const WAVE_BARS = [
  { delay: "0ms", staticHeight: "40%" },
  { delay: "170ms", staticHeight: "85%" },
  { delay: "340ms", staticHeight: "60%" },
  { delay: "110ms", staticHeight: "95%" },
] as const;

export function SoundToggle({
  pill = false,
  compactOnMobile = false,
  settingsOpen = false,
  onToggleSettings,
  settingsTriggerRef,
  settingsControlsId = "audio-settings-popover",
  showSettingsButton = true,
  hideSettingsOnMobile = false,
  dataAttr,
  className = "",
}: SoundToggleProps) {
  const {
    isEnabled,
    isAmbientPlaying,
    isAudioSupported,
    isAutoplayBlocked,
    loadStatus,
    volumes,
    toggleSound,
    playSfx,
  } = useAudio();

  const isUnavailable = !isAudioSupported || loadStatus === "unavailable";
  const isAudiblyActive =
    isEnabled &&
    isAmbientPlaying &&
    !isAutoplayBlocked &&
    volumes.master > 0.001 &&
    volumes.ambience > 0.001;
  const isMuted = volumes.master <= 0.001 || volumes.ambience <= 0.001;
  const isStarting =
    isEnabled && !isAutoplayBlocked && loadStatus === "loading";
  const needsGesture =
    isEnabled &&
    (isAutoplayBlocked || (!isAudiblyActive && !isStarting && !isMuted));
  const radiusClass = pill ? "rounded-full" : "rounded-[4px]";

  const handleToggleClick = () => {
    if (isUnavailable) return;
    void toggleSound();
  };

  const handleSettingsClick = () => {
    playSfx("ui-click");
    onToggleSettings?.();
  };

  const statusLabel = isUnavailable
    ? "SOUND N/A"
    : !isEnabled
      ? "SOUND OFF"
      : needsGesture
        ? "TAP FOR SOUND"
        : isMuted
          ? "SOUND MUTED"
          : isAudiblyActive
            ? "SOUND ON"
            : isStarting
              ? "SOUND LOADING"
              : "TAP FOR SOUND";

  const accessibleToggleLabel = isUnavailable
    ? "Audio playback unavailable in this browser"
    : needsGesture
      ? "Browser paused autoplay — activate website audio"
      : isEnabled
        ? "Turn website audio off"
        : "Turn website audio on";

  const compactShortLabel =
    isUnavailable
      ? "N/A"
      : !isEnabled
        ? "OFF"
        : needsGesture
          ? "TAP"
          : isMuted
            ? "MUTED"
            : isAudiblyActive
              ? "ON"
              : "LOAD";

  return (
    <div
      data-nav-audio={dataAttr === "nav-audio" ? "" : undefined}
      className={`inline-flex items-center border transition-all duration-300 ${radiusClass} ${
        isAudiblyActive
          ? "border-m-sky/45 bg-graphite/75 shadow-[0_0_0_1px_rgba(0,174,239,0.12)]"
          : "border-white/15 bg-graphite/60"
      } backdrop-blur-md ${className}`}
    >
      <button
        type="button"
        data-audio-toggle="true"
        onClick={handleToggleClick}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            playSfx("ui-hover");
          }
        }}
        disabled={isUnavailable}
        aria-pressed={isAudiblyActive}
        aria-label={accessibleToggleLabel}
        title={
          isUnavailable
            ? "Audio unavailable"
            : needsGesture
              ? "Click anywhere or press here to start background audio"
              : accessibleToggleLabel
        }
        className={`group inline-flex cursor-pointer items-center gap-2 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${
          compactOnMobile ? "h-11 px-3 sm:h-9 sm:px-3.5" : "h-9 px-3.5"
        } ${
          isAudiblyActive ? "text-ice" : "text-titanium hover:text-ice"
        }`}
      >
        {isAudiblyActive ? (
          <Volume2
            className={`h-3.5 w-3.5 shrink-0 stroke-[1.75] transition-colors ${
              isAudiblyActive ? "text-m-sky" : "text-titanium"
            }`}
            aria-hidden="true"
          />
        ) : (
          <VolumeX
            className="h-3.5 w-3.5 shrink-0 stroke-[1.6] text-titanium transition-colors group-hover:text-ice"
            aria-hidden="true"
          />
        )}

        {/* Subtle precision waveform indicator while sound is active */}
        {isAudiblyActive ? (
          <span
            aria-hidden="true"
            className="inline-flex h-3 items-end gap-[2px]"
          >
            {WAVE_BARS.map((bar, idx) => (
              <span
                key={idx}
                style={{
                  height: isAudiblyActive ? bar.staticHeight : "30%",
                  animationDelay: bar.delay,
                }}
                className={`w-[2px] rounded-full transition-opacity ${
                  isAudiblyActive
                    ? "m-wave-bar bg-m-sky"
                    : "bg-white/35 opacity-60"
                }`}
              />
            ))}
          </span>
        ) : null}

        {compactOnMobile ? (
          <>
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] whitespace-nowrap sm:hidden">
              {compactShortLabel}
            </span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.15em] whitespace-nowrap sm:inline">
              {statusLabel}
            </span>
          </>
        ) : (
          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] whitespace-nowrap">
            {statusLabel}
          </span>
        )}
      </button>

      {showSettingsButton ? (
        <div
          className={
            hideSettingsOnMobile
              ? "hidden sm:inline-flex sm:items-center"
              : "inline-flex items-center"
          }
        >
          <span aria-hidden="true" className="h-4 w-px bg-white/12" />
          <button
            ref={settingsTriggerRef}
            type="button"
            onClick={handleSettingsClick}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") {
                playSfx("ui-hover");
              }
            }}
            aria-expanded={settingsOpen}
            aria-haspopup="dialog"
            aria-controls={settingsControlsId}
            aria-label="Open audio volume settings"
            className={`inline-flex h-9 w-8 cursor-pointer items-center justify-center transition-colors duration-200 ${
              settingsOpen
                ? "text-m-sky"
                : "text-titanium hover:text-ice"
            }`}
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 stroke-[1.6]"
              aria-hidden="true"
            />
          </button>
        </div>
      ) : null}
    </div>
  );
}
