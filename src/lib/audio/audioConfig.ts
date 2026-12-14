import type { AudioAssetDescriptor, AudioAssetId, AudioVolumes } from "@/types/audio";

export const AUDIO_STORAGE_KEY = "bmw-m-audio-prefs-v1";

/**
 * Default mix levels (normalized 0..1):
 * - Ambience starts restrained around 20% of master output
 * - Interface SFX sit crisp around 32% of master output
 */
export const DEFAULT_AUDIO_VOLUMES: AudioVolumes = {
  master: 0.85,
  ambience: 0.2,
  sfx: 0.32,
} as const;

export const AUDIO_TIMING = {
  ambienceFadeInSec: 1.35,
  ambienceFadeOutSec: 0.55,
  visibilityFadeSec: 0.3,
  sliderSmoothingSec: 0.018,
  loopCrossfadeSec: 1.25,
  loopLookaheadSec: 0.25,
  maxSimultaneousSfx: 5,
  transitionSuppressionAfterEnableMs: 900,
  transitionCooldownMs: 1600,
} as const;

export const AUDIO_ASSETS: Readonly<Record<AudioAssetId, AudioAssetDescriptor>> = {
  ambience: {
    id: "ambience",
    src: "/audio/ambience/m-ambient.mp3",
    bus: "ambience",
    baseGain: 1.65,
    cooldownMs: 0,
    preloadOnEnable: true,
  },
  "ui-hover": {
    id: "ui-hover",
    src: "/audio/sfx/ui-hover.mp3",
    bus: "sfx",
    baseGain: 0.72,
    cooldownMs: 85,
    preloadOnEnable: true,
  },
  "ui-click": {
    id: "ui-click",
    src: "/audio/sfx/ui-click.mp3",
    bus: "sfx",
    baseGain: 1.0,
    cooldownMs: 45,
    preloadOnEnable: true,
  },
  "ui-cta": {
    id: "ui-cta",
    src: "/audio/sfx/ui-cta.mp3",
    bus: "sfx",
    baseGain: 1.15,
    cooldownMs: 95,
    preloadOnEnable: true,
  },
  "menu-open": {
    id: "menu-open",
    src: "/audio/sfx/menu-open.mp3",
    bus: "sfx",
    baseGain: 1.05,
    cooldownMs: 180,
    preloadOnEnable: true,
  },
  "menu-close": {
    id: "menu-close",
    src: "/audio/sfx/menu-close.mp3",
    bus: "sfx",
    baseGain: 1.05,
    cooldownMs: 180,
    preloadOnEnable: true,
  },
  "transition-sweep": {
    id: "transition-sweep",
    src: "/audio/sfx/transition-sweep.mp3",
    bus: "sfx",
    baseGain: 0.95,
    cooldownMs: 600,
    preloadOnEnable: true,
  },
  selection: {
    id: "selection",
    src: "/audio/sfx/selection.mp3",
    bus: "sfx",
    baseGain: 1.05,
    cooldownMs: 70,
    preloadOnEnable: true,
  },
};

export const SFX_ASSET_IDS: readonly Exclude<AudioAssetId, "ambience">[] = [
  "ui-hover",
  "ui-click",
  "ui-cta",
  "menu-open",
  "menu-close",
  "transition-sweep",
  "selection",
];

/**
 * Perceptual gain taper for slider values (0..1) so low settings remain
 * finely controllable without feeling abrupt near zero.
 */
export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function volumeToLinearGain(volume: number, baseGain = 1): number {
  const clamped = clampVolume(volume);
  if (clamped <= 0.001) return 0;
  return Math.pow(clamped, 1.15) * baseGain;
}
