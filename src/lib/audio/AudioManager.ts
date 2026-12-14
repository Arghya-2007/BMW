import {
  AUDIO_ASSETS,
  AUDIO_STORAGE_KEY,
  AUDIO_TIMING,
  clampVolume,
  DEFAULT_AUDIO_VOLUMES,
  SFX_ASSET_IDS,
  volumeToLinearGain,
} from "@/lib/audio/audioConfig";
import type {
  AudioAssetId,
  AudioBusId,
  AudioLoadStatus,
  AudioSnapshot,
  AudioVolumes,
  SfxId,
} from "@/types/audio";

interface ActiveVoice {
  readonly source: AudioBufferSourceNode;
  readonly gain: GainNode;
  readonly startedAt: number;
}

interface LoopBounds {
  readonly startSec: number;
  readonly endSec: number;
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function buildEqualPowerCurve(direction: "in" | "out", steps = 64): Float32Array {
  const curve = new Float32Array(steps);
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    const angle = t * (Math.PI / 2);
    curve[i] = direction === "in" ? Math.sin(angle) : Math.cos(angle);
  }
  return curve;
}

const FADE_IN_CURVE = buildEqualPowerCurve("in");
const FADE_OUT_CURVE = buildEqualPowerCurve("out");

/**
 * Singleton Web Audio engine with dedicated Master, Ambience, and SFX buses,
 * gapless dual-voice ambient crossfade looping, lazy asset caching,
 * autoplay-policy resilience, and smooth AudioParam gain ramping.
 */
export class AudioManager {
  private static instance: AudioManager | null = null;

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceEnvelopeGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private isEnabled = true;
  private isHydrated = false;
  private isAmbientPlaying = false;
  private isAudioSupported = true;
  private isAutoplayBlocked = false;
  private loadStatus: AudioLoadStatus = "idle";
  private volumes: AudioVolumes = DEFAULT_AUDIO_VOLUMES;

  private readonly rawBuffers = new Map<AudioAssetId, ArrayBuffer>();
  private readonly rawInFlight = new Map<AudioAssetId, Promise<ArrayBuffer | null>>();
  private readonly buffers = new Map<AudioAssetId, AudioBuffer>();
  private readonly loopBoundsMap = new Map<AudioAssetId, LoopBounds>();
  private readonly inFlight = new Map<AudioAssetId, Promise<AudioBuffer | null>>();
  private readonly failedAssets = new Set<AudioAssetId>();
  private readonly lastPlayedAt = new Map<SfxId, number>();

  private readonly activeAmbienceVoices = new Set<ActiveVoice>();
  private readonly activeSfxVoices = new Set<ActiveVoice>();
  private readonly listeners = new Set<() => void>();

  private loopScheduleTimer: number | null = null;
  private fadeOutStopTimer: number | null = null;
  private visibilitySuspendTimer: number | null = null;
  private nextCrossfadeCtxTime = 0;
  private enableTimestampMs = 0;
  private lastTransitionCueMs = 0;
  private enableSessionToken = 0;
  private clientInitialized = false;
  private preloadStarted = false;
  private pausedByVisibility = false;
  private snapshotCache: AudioSnapshot;

  private constructor() {
    this.snapshotCache = this.buildSnapshot();
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private buildSnapshot(): AudioSnapshot {
    return {
      isEnabled: this.isEnabled,
      isHydrated: this.isHydrated,
      isAmbientPlaying: this.isAmbientPlaying,
      isAudioSupported: this.isAudioSupported,
      isAutoplayBlocked: this.isAutoplayBlocked,
      loadStatus: this.loadStatus,
      failedAssets: Array.from(this.failedAssets),
      volumes: this.volumes,
    };
  }

  private emit(): void {
    this.snapshotCache = this.buildSnapshot();
    this.listeners.forEach((listener) => listener());
  }

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public getSnapshot = (): AudioSnapshot => {
    return this.snapshotCache;
  };

  public initClient(): () => void {
    if (typeof window === "undefined") {
      return () => {};
    }

    if (!this.clientInitialized) {
      this.clientInitialized = true;
      this.isAudioSupported = getAudioContextConstructor() !== null;
      if (!this.isAudioSupported) {
        this.loadStatus = "unavailable";
      }
      this.restoreSavedVolumes();
      this.isHydrated = true;
      this.emit();
    }

    const handleVisibilityChange = () => {
      this.handleVisibilityChange();
    };
    const handleGestureUnlock = (event: Event) => {
      this.tryUnlockOnGesture(event);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pointerdown", handleGestureUnlock, {
      capture: true,
      passive: true,
    });
    window.addEventListener("touchstart", handleGestureUnlock, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", handleGestureUnlock, {
      capture: true,
      passive: true,
    });

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointerdown", handleGestureUnlock, {
        capture: true,
      });
      window.removeEventListener("touchstart", handleGestureUnlock, {
        capture: true,
      });
      window.removeEventListener("keydown", handleGestureUnlock, {
        capture: true,
      });
    };
  }

  private restoreSavedVolumes(): void {
    try {
      const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AudioVolumes> | null;
      if (!parsed || typeof parsed !== "object") return;

      this.volumes = {
        master:
          typeof parsed.master === "number"
            ? clampVolume(parsed.master)
            : DEFAULT_AUDIO_VOLUMES.master,
        ambience:
          typeof parsed.ambience === "number"
            ? clampVolume(parsed.ambience)
            : DEFAULT_AUDIO_VOLUMES.ambience,
        sfx:
          typeof parsed.sfx === "number"
            ? clampVolume(parsed.sfx)
            : DEFAULT_AUDIO_VOLUMES.sfx,
      };
    } catch {
      // Ignore storage access errors in private browsing or restricted contexts
    }
  }

  private persistVolumes(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify(this.volumes)
      );
    } catch {
      // Non-fatal when localStorage is blocked
    }
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx && this.masterGain && this.ambienceGain && this.sfxGain) {
      return this.ctx;
    }

    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) {
      this.isAudioSupported = false;
      this.loadStatus = "unavailable";
      this.emit();
      return null;
    }

    try {
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      const ambienceGain = ctx.createGain();
      const ambienceEnvelopeGain = ctx.createGain();
      const sfxGain = ctx.createGain();

      masterGain.gain.value = volumeToLinearGain(this.volumes.master);
      ambienceGain.gain.value = volumeToLinearGain(
        this.volumes.ambience,
        AUDIO_ASSETS.ambience.baseGain
      );
      ambienceEnvelopeGain.gain.value = 0;
      sfxGain.gain.value = volumeToLinearGain(this.volumes.sfx);

      ambienceEnvelopeGain.connect(ambienceGain);
      ambienceGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      ctx.onstatechange = () => {
        if (
          this.isEnabled &&
          ctx.state === "suspended" &&
          typeof document !== "undefined" &&
          !document.hidden
        ) {
          this.isAutoplayBlocked = true;
          this.emit();
        }
      };

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.ambienceGain = ambienceGain;
      this.ambienceEnvelopeGain = ambienceEnvelopeGain;
      this.sfxGain = sfxGain;
      return ctx;
    } catch {
      this.isAudioSupported = false;
      this.loadStatus = "unavailable";
      this.emit();
      return null;
    }
  }

  public async preloadAllAssets(onAssetSettled?: () => void): Promise<void> {
    if (typeof window === "undefined") return;
    if (this.preloadStarted) {
      const allIds: readonly AudioAssetId[] = ["ambience", ...SFX_ASSET_IDS];
      allIds.forEach(() => onAssetSettled?.());
      return;
    }

    this.preloadStarted = true;
    this.isAudioSupported = getAudioContextConstructor() !== null;
    if (!this.isAudioSupported) {
      this.loadStatus = "unavailable";
      this.emit();
      const allIds: readonly AudioAssetId[] = ["ambience", ...SFX_ASSET_IDS];
      allIds.forEach(() => onAssetSettled?.());
      return;
    }

    if (this.loadStatus === "idle") {
      this.loadStatus = "loading";
      this.emit();
    }

    const allIds: readonly AudioAssetId[] = ["ambience", ...SFX_ASSET_IDS];
    await Promise.all(
      allIds.map(async (id) => {
        try {
          await this.fetchRawAsset(id);
          await this.loadAsset(id);
        } finally {
          onAssetSettled?.();
        }
      })
    );

    this.refreshLoadStatus();
    this.emit();
  }

  public async activateDefaultOnLoad(): Promise<void> {
    if (!this.isEnabled || this.loadStatus === "unavailable") return;
    await this.enableSound({ keepEnabledOnBlock: true });
  }

  public async enableSound(options?: {
    readonly keepEnabledOnBlock?: boolean;
  }): Promise<void> {
    if (typeof window === "undefined") return;
    if (this.loadStatus === "unavailable") return;
    const ctx = this.ensureAudioGraph();
    if (!ctx) return;

    this.clearFadeOutTimer();
    const token = ++this.enableSessionToken;
    const keepEnabledOnBlock = options?.keepEnabledOnBlock ?? false;

    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
    } catch {
      this.isAutoplayBlocked = true;
      this.isEnabled = keepEnabledOnBlock;
      this.isAmbientPlaying = false;
      this.emit();
      return;
    }

    if (ctx.state !== "running") {
      this.isAutoplayBlocked = true;
      this.isEnabled = keepEnabledOnBlock;
      this.isAmbientPlaying = false;
      this.emit();
      return;
    }

    if (token !== this.enableSessionToken) return;

    this.isAutoplayBlocked = false;
    this.isEnabled = true;
    this.pausedByVisibility = false;
    this.enableTimestampMs = performance.now();

    if (this.loadStatus === "idle") {
      this.loadStatus = "loading";
    }
    this.emit();

    // Restore master gain cleanly if previously lowered by visibility suspension
    this.rampGainTarget(
      this.masterGain,
      volumeToLinearGain(this.volumes.master),
      AUDIO_TIMING.sliderSmoothingSec
    );

    const ambiencePromise = this.loadAsset("ambience");
    this.preloadSfxAssets();

    const ambienceBuffer = await ambiencePromise;
    if (
      token !== this.enableSessionToken ||
      !this.isEnabled ||
      (typeof document !== "undefined" && document.hidden)
    ) {
      return;
    }

    if (ambienceBuffer) {
      if (this.activeAmbienceVoices.size === 0 || !this.isAmbientPlaying) {
        if (this.ambienceEnvelopeGain && this.ctx) {
          const now = this.ctx.currentTime;
          this.ambienceEnvelopeGain.gain.cancelScheduledValues(now);
          this.ambienceEnvelopeGain.gain.setValueAtTime(0, now);
        }
        this.startAmbienceLoop(ambienceBuffer);
        this.fadeAmbienceEnvelope(1, AUDIO_TIMING.ambienceFadeInSec);
        this.isAmbientPlaying = true;
      }
    } else {
      this.isAmbientPlaying = false;
    }

    this.refreshLoadStatus();
    this.emit();
  }

  public disableSound(): void {
    this.enableSessionToken += 1;
    this.isEnabled = false;
    this.isAmbientPlaying = false;
    this.isAutoplayBlocked = false;
    this.pausedByVisibility = false;
    this.clearLoopTimer();
    this.clearFadeOutTimer();

    if (this.ctx && this.ambienceEnvelopeGain) {
      this.fadeAmbienceEnvelope(0, AUDIO_TIMING.ambienceFadeOutSec);
      this.fadeOutStopTimer = window.setTimeout(() => {
        this.fadeOutStopTimer = null;
        if (!this.isEnabled) {
          this.stopAllAmbienceVoices();
        }
      }, Math.round((AUDIO_TIMING.ambienceFadeOutSec + 0.06) * 1000));
    } else {
      this.stopAllAmbienceVoices();
    }

    this.stopAllSfxVoices();
    this.emit();
  }

  public async toggleSound(): Promise<void> {
    const playbackNeedsActivation =
      this.isAutoplayBlocked ||
      !this.isAmbientPlaying ||
      this.ctx?.state !== "running";

    if (this.isEnabled && playbackNeedsActivation) {
      await this.enableSound();
      return;
    }
    if (this.isEnabled) {
      this.disableSound();
    } else {
      await this.enableSound();
    }
  }

  public setVolume(bus: AudioBusId, rawValue: number): void {
    const value = clampVolume(rawValue);
    if (this.volumes[bus] === value) return;

    this.volumes = {
      ...this.volumes,
      [bus]: value,
    };
    this.persistVolumes();

    if (this.ctx && this.ctx.state === "running") {
      if (bus === "master") {
        this.rampGainTarget(
          this.masterGain,
          this.pausedByVisibility ? 0 : volumeToLinearGain(value),
          AUDIO_TIMING.sliderSmoothingSec
        );
      } else if (bus === "ambience") {
        this.rampGainTarget(
          this.ambienceGain,
          volumeToLinearGain(value, AUDIO_ASSETS.ambience.baseGain),
          AUDIO_TIMING.sliderSmoothingSec
        );
      } else if (bus === "sfx") {
        this.rampGainTarget(
          this.sfxGain,
          volumeToLinearGain(value),
          AUDIO_TIMING.sliderSmoothingSec
        );
      }
    }

    this.emit();
  }

  public resetVolumes(): void {
    this.volumes = DEFAULT_AUDIO_VOLUMES;
    this.persistVolumes();

    if (this.ctx && this.ctx.state === "running") {
      this.rampGainTarget(
        this.masterGain,
        this.pausedByVisibility ? 0 : volumeToLinearGain(this.volumes.master),
        AUDIO_TIMING.sliderSmoothingSec
      );
      this.rampGainTarget(
        this.ambienceGain,
        volumeToLinearGain(
          this.volumes.ambience,
          AUDIO_ASSETS.ambience.baseGain
        ),
        AUDIO_TIMING.sliderSmoothingSec
      );
      this.rampGainTarget(
        this.sfxGain,
        volumeToLinearGain(this.volumes.sfx),
        AUDIO_TIMING.sliderSmoothingSec
      );
    }

    this.emit();
  }

  public playSfx(id: SfxId): void {
    if (typeof window === "undefined") return;
    if (!this.isEnabled || !this.ctx || !this.sfxGain) return;
    if (typeof document !== "undefined" && document.hidden) return;

    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
      return;
    }

    if (this.ctx.state !== "running") return;
    if (this.volumes.master <= 0.001 || this.volumes.sfx <= 0.001) return;

    const descriptor = AUDIO_ASSETS[id];
    const nowMs = performance.now();
    const lastMs = this.lastPlayedAt.get(id) ?? 0;
    if (nowMs - lastMs < descriptor.cooldownMs) {
      return;
    }
    this.lastPlayedAt.set(id, nowMs);

    const cached = this.buffers.get(id);
    if (cached) {
      this.triggerSfxBuffer(id, cached, descriptor.baseGain);
      return;
    }

    if (this.failedAssets.has(id)) return;

    const requestMs = nowMs;
    void this.loadAsset(id).then((buf) => {
      if (!buf || !this.isEnabled || !this.ctx || this.ctx.state !== "running") {
        return;
      }
      if (performance.now() - requestMs > 320) return;
      this.triggerSfxBuffer(id, buf, descriptor.baseGain);
    });
  }

  public playTransitionCue(): void {
    if (!this.isEnabled) return;
    const nowMs = performance.now();
    if (
      nowMs - this.enableTimestampMs <
      AUDIO_TIMING.transitionSuppressionAfterEnableMs
    ) {
      return;
    }
    if (
      nowMs - this.lastTransitionCueMs <
      AUDIO_TIMING.transitionCooldownMs
    ) {
      return;
    }
    this.lastTransitionCueMs = nowMs;
    this.playSfx("transition-sweep");
  }

  private triggerSfxBuffer(
    _id: SfxId,
    buffer: AudioBuffer,
    baseGain: number
  ): void {
    const ctx = this.ctx;
    const sfxGain = this.sfxGain;
    if (!ctx || !sfxGain) return;

    // Cap simultaneous SFX voices to avoid overlapping clutter
    if (this.activeSfxVoices.size >= AUDIO_TIMING.maxSimultaneousSfx) {
      let oldest: ActiveVoice | null = null;
      for (const voice of this.activeSfxVoices) {
        if (!oldest || voice.startedAt < oldest.startedAt) {
          oldest = voice;
        }
      }
      if (oldest) {
        this.disposeVoice(oldest, this.activeSfxVoices);
      }
    }

    const source = ctx.createBufferSource();
    const voiceGain = ctx.createGain();
    source.buffer = buffer;
    voiceGain.gain.value = baseGain;

    source.connect(voiceGain);
    voiceGain.connect(sfxGain);

    const voice: ActiveVoice = {
      source,
      gain: voiceGain,
      startedAt: performance.now(),
    };
    this.activeSfxVoices.add(voice);

    source.onended = () => {
      this.disposeVoice(voice, this.activeSfxVoices);
    };

    try {
      source.start(ctx.currentTime);
    } catch {
      this.disposeVoice(voice, this.activeSfxVoices);
    }
  }

  private preloadSfxAssets(): void {
    const allSfxCached = SFX_ASSET_IDS.every(
      (id) => this.buffers.has(id) || this.failedAssets.has(id)
    );
    if (allSfxCached) return;

    const triggerPreload = () => {
      if (!this.isEnabled) return;
      void Promise.all(SFX_ASSET_IDS.map((id) => this.loadAsset(id))).then(
        () => {
          this.refreshLoadStatus();
          this.emit();
        }
      );
    };

    if (typeof window === "undefined") return;
    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number }
      ) => number;
    };
    if (typeof win.requestIdleCallback === "function") {
      win.requestIdleCallback(triggerPreload, { timeout: 600 });
    } else {
      window.setTimeout(triggerPreload, 60);
    }
  }

  private async fetchRawAsset(id: AudioAssetId): Promise<ArrayBuffer | null> {
    const cachedRaw = this.rawBuffers.get(id);
    if (cachedRaw) return cachedRaw;
    if (this.failedAssets.has(id)) return null;

    const existingRaw = this.rawInFlight.get(id);
    if (existingRaw) return existingRaw;

    const descriptor = AUDIO_ASSETS[id];
    const promise = (async (): Promise<ArrayBuffer | null> => {
      try {
        const response = await fetch(descriptor.src, {
          credentials: "same-origin",
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} loading ${descriptor.src}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        this.rawBuffers.set(id, arrayBuffer);
        return arrayBuffer;
      } catch {
        this.failedAssets.add(id);
        return null;
      } finally {
        this.rawInFlight.delete(id);
      }
    })();

    this.rawInFlight.set(id, promise);
    return promise;
  }

  private async loadAsset(id: AudioAssetId): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(id);
    if (cached) return cached;
    if (this.failedAssets.has(id)) return null;

    const existingPromise = this.inFlight.get(id);
    if (existingPromise) return existingPromise;

    const ctx = this.ensureAudioGraph();
    if (!ctx) return null;

    const promise = (async (): Promise<AudioBuffer | null> => {
      try {
        const arrayBuffer = await this.fetchRawAsset(id);
        if (!arrayBuffer) return null;
        // Pass slice(0) because decodeAudioData detaches the input ArrayBuffer
        const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
        this.buffers.set(id, decoded);
        if (id === "ambience") {
          this.loopBoundsMap.set(id, this.detectTrimBounds(decoded));
        }
        return decoded;
      } catch {
        this.failedAssets.add(id);
        return null;
      } finally {
        this.inFlight.delete(id);
      }
    })();

    this.inFlight.set(id, promise);
    return promise;
  }

  /**
   * Detects MP3 encoder padding silence at buffer edges so dual-voice
   * crossfade loops remain sample-tight and gapless across browsers.
   */
  private detectTrimBounds(buffer: AudioBuffer): LoopBounds {
    const sr = buffer.sampleRate;
    const len = buffer.length;
    const ch0 = buffer.getChannelData(0);
    const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : ch0;
    const scanSamples = Math.min(Math.floor(0.25 * sr), Math.floor(len / 4));
    const threshold = 0.0004;

    let startSample = 0;
    for (let i = 0; i < scanSamples; i += 1) {
      if (Math.abs(ch0[i]) > threshold || Math.abs(ch1[i]) > threshold) {
        startSample = i;
        break;
      }
    }

    let endSample = len;
    for (let i = len - 1; i >= len - scanSamples; i -= 1) {
      if (Math.abs(ch0[i]) > threshold || Math.abs(ch1[i]) > threshold) {
        endSample = i + 1;
        break;
      }
    }

    const startSec = startSample / sr;
    const endSec = Math.max(startSec + 1.5, endSample / sr);
    return { startSec, endSec };
  }

  private startAmbienceLoop(buffer: AudioBuffer): void {
    this.clearLoopTimer();
    this.stopAllAmbienceVoices();

    const ctx = this.ctx;
    if (!ctx || !this.ambienceEnvelopeGain) return;

    const bounds = this.loopBoundsMap.get("ambience") ?? {
      startSec: 0,
      endSec: buffer.duration,
    };
    const activeDuration = Math.max(2.0, bounds.endSec - bounds.startSec);
    const crossfadeSec = Math.min(
      AUDIO_TIMING.loopCrossfadeSec,
      activeDuration * 0.25
    );

    const scheduleVoice = (startAtCtxTime: number, applyFadeIn: boolean) => {
      if (!this.isEnabled || !this.ctx || !this.ambienceEnvelopeGain) return;
      if (this.pausedByVisibility) return;

      const source = this.ctx.createBufferSource();
      const voiceGain = this.ctx.createGain();
      source.buffer = buffer;

      if (applyFadeIn) {
        voiceGain.gain.setValueAtTime(0, startAtCtxTime);
        voiceGain.gain.setValueCurveAtTime(
          FADE_IN_CURVE,
          startAtCtxTime,
          crossfadeSec
        );
      } else {
        voiceGain.gain.setValueAtTime(1, startAtCtxTime);
      }

      const fadeOutAt = startAtCtxTime + activeDuration - crossfadeSec;
      voiceGain.gain.setValueCurveAtTime(
        FADE_OUT_CURVE,
        fadeOutAt,
        crossfadeSec
      );

      source.connect(voiceGain);
      voiceGain.connect(this.ambienceEnvelopeGain);

      const voice: ActiveVoice = {
        source,
        gain: voiceGain,
        startedAt: performance.now(),
      };
      this.activeAmbienceVoices.add(voice);

      source.onended = () => {
        this.disposeVoice(voice, this.activeAmbienceVoices);
      };

      try {
        source.start(startAtCtxTime, bounds.startSec, activeDuration);
      } catch {
        this.disposeVoice(voice, this.activeAmbienceVoices);
        return;
      }

      this.nextCrossfadeCtxTime = fadeOutAt;
      this.armLoopTimer(buffer, scheduleVoice);
    };

    scheduleVoice(ctx.currentTime + 0.02, false);
  }

  private armLoopTimer(
    buffer: AudioBuffer,
    scheduleVoice: (startAtCtxTime: number, applyFadeIn: boolean) => void
  ): void {
    this.clearLoopTimer();
    if (!this.ctx || !this.isEnabled || this.pausedByVisibility) return;

    const msUntilSchedule = Math.max(
      100,
      (this.nextCrossfadeCtxTime -
        this.ctx.currentTime -
        AUDIO_TIMING.loopLookaheadSec) *
        1000
    );

    this.loopScheduleTimer = window.setTimeout(() => {
      this.loopScheduleTimer = null;
      if (!this.isEnabled || this.pausedByVisibility || !this.ctx) return;
      if (!this.buffers.has("ambience") || this.buffers.get("ambience") !== buffer) return;
      const safeStart = Math.max(
        this.ctx.currentTime + 0.02,
        this.nextCrossfadeCtxTime
      );
      scheduleVoice(safeStart, true);
    }, msUntilSchedule);
  }

  private fadeAmbienceEnvelope(target: number, durationSec: number): void {
    const ctx = this.ctx;
    const node = this.ambienceEnvelopeGain;
    if (!ctx || !node) return;
    const now = ctx.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setValueAtTime(node.gain.value, now);
    node.gain.linearRampToValueAtTime(target, now + durationSec);
  }

  private rampGainTarget(
    node: GainNode | null,
    target: number,
    smoothingSec: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || !node) return;
    const now = ctx.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(target, now, smoothingSec);
  }

  private handleVisibilityChange(): void {
    if (typeof document === "undefined" || !this.ctx) return;

    if (document.hidden) {
      if (!this.isEnabled) return;
      this.pausedByVisibility = true;
      this.clearLoopTimer();
      if (this.visibilitySuspendTimer !== null) {
        window.clearTimeout(this.visibilitySuspendTimer);
      }
      this.rampGainTarget(
        this.masterGain,
        0,
        AUDIO_TIMING.visibilityFadeSec / 3
      );
      this.visibilitySuspendTimer = window.setTimeout(() => {
        this.visibilitySuspendTimer = null;
        if (
          typeof document !== "undefined" &&
          document.hidden &&
          this.ctx &&
          this.ctx.state === "running"
        ) {
          void this.ctx.suspend().catch(() => {});
        }
      }, Math.round(AUDIO_TIMING.visibilityFadeSec * 1000));
      return;
    }

    // Tab became visible again
    if (this.visibilitySuspendTimer !== null) {
      window.clearTimeout(this.visibilitySuspendTimer);
      this.visibilitySuspendTimer = null;
    }
    if (!this.isEnabled || !this.pausedByVisibility) return;
    this.pausedByVisibility = false;
    void this.resumeFromVisibility();
  }

  private async resumeFromVisibility(): Promise<void> {
    if (!this.ctx || !this.isEnabled) return;
    try {
      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }
      if (this.ctx.state !== "running") {
        this.isAutoplayBlocked = true;
        this.isAmbientPlaying = false;
        this.emit();
        return;
      }

      this.isAutoplayBlocked = false;
      this.rampGainTarget(
        this.masterGain,
        volumeToLinearGain(this.volumes.master),
        AUDIO_TIMING.visibilityFadeSec / 2
      );

      const ambienceBuffer = this.buffers.get("ambience");
      if (ambienceBuffer) {
        // Restart loop cleanly from 0 envelope so crossfade scheduling is freshly armed
        if (this.ambienceEnvelopeGain) {
          const now = this.ctx.currentTime;
          this.ambienceEnvelopeGain.gain.cancelScheduledValues(now);
          this.ambienceEnvelopeGain.gain.setValueAtTime(0, now);
        }
        this.startAmbienceLoop(ambienceBuffer);
        this.fadeAmbienceEnvelope(1, AUDIO_TIMING.ambienceFadeInSec * 0.5);
        this.isAmbientPlaying = true;
      }
      this.emit();
    } catch {
      this.isAutoplayBlocked = true;
      this.isAmbientPlaying = false;
      this.emit();
    }
  }

  private tryUnlockOnGesture(event: Event): void {
    if (!this.isEnabled) return;
    if (event.target instanceof Element && event.target.closest("[data-audio-toggle='true']")) {
      return;
    }
    if (this.ctx && this.ctx.state === "running" && this.isAmbientPlaying && !this.isAutoplayBlocked) {
      return;
    }
    if (this.pausedByVisibility && this.ctx) {
      void this.resumeFromVisibility();
      return;
    }
    void this.enableSound({ keepEnabledOnBlock: true });
  }

  private refreshLoadStatus(): void {
    if (!this.isAudioSupported) {
      this.loadStatus = "unavailable";
      return;
    }

    const totalAssets = 1 + SFX_ASSET_IDS.length;
    if (this.failedAssets.size >= totalAssets) {
      this.loadStatus = "unavailable";
      return;
    }
    if (this.failedAssets.size > 0) {
      this.loadStatus = "degraded";
      return;
    }
    if (this.buffers.has("ambience")) {
      this.loadStatus = "ready";
    }
  }

  private disposeVoice(voice: ActiveVoice, registry: Set<ActiveVoice>): void {
    registry.delete(voice);
    voice.source.onended = null;
    try {
      voice.source.stop();
    } catch {
      // Already stopped
    }
    try {
      voice.source.disconnect();
    } catch {
      // Already disconnected
    }
    try {
      voice.gain.disconnect();
    } catch {
      // Already disconnected
    }
  }

  private stopAllAmbienceVoices(): void {
    Array.from(this.activeAmbienceVoices).forEach((voice) =>
      this.disposeVoice(voice, this.activeAmbienceVoices)
    );
  }

  private stopAllSfxVoices(): void {
    Array.from(this.activeSfxVoices).forEach((voice) =>
      this.disposeVoice(voice, this.activeSfxVoices)
    );
  }

  private clearLoopTimer(): void {
    if (this.loopScheduleTimer !== null) {
      window.clearTimeout(this.loopScheduleTimer);
      this.loopScheduleTimer = null;
    }
  }

  private clearFadeOutTimer(): void {
    if (this.fadeOutStopTimer !== null) {
      window.clearTimeout(this.fadeOutStopTimer);
      this.fadeOutStopTimer = null;
    }
  }
}

export function getAudioManager(): AudioManager {
  return AudioManager.getInstance();
}
