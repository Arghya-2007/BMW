export type SfxId =
  | "ui-hover"
  | "ui-click"
  | "ui-cta"
  | "menu-open"
  | "menu-close"
  | "transition-sweep"
  | "selection";

export type AudioAssetId = "ambience" | SfxId;

export type AudioBusId = "master" | "ambience" | "sfx";

export interface AudioVolumes {
  readonly master: number;
  readonly ambience: number;
  readonly sfx: number;
}

export type AudioLoadStatus =
  | "idle"
  | "loading"
  | "ready"
  | "degraded"
  | "unavailable";

export interface AudioAssetDescriptor {
  readonly id: AudioAssetId;
  readonly src: string;
  readonly bus: "ambience" | "sfx";
  readonly baseGain: number;
  readonly cooldownMs: number;
  readonly preloadOnEnable: boolean;
}

export interface AudioSnapshot {
  readonly isEnabled: boolean;
  readonly isHydrated: boolean;
  readonly isAmbientPlaying: boolean;
  readonly isAudioSupported: boolean;
  readonly isAutoplayBlocked: boolean;
  readonly loadStatus: AudioLoadStatus;
  readonly failedAssets: readonly AudioAssetId[];
  readonly volumes: AudioVolumes;
}

export interface AudioController extends AudioSnapshot {
  readonly toggleSound: () => Promise<void>;
  readonly enableSound: () => Promise<void>;
  readonly disableSound: () => void;
  readonly setVolume: (bus: AudioBusId, value: number) => void;
  readonly resetVolumes: () => void;
  readonly playSfx: (id: SfxId) => void;
  readonly playTransitionCue: () => void;
}
