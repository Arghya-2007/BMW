"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getAudioManager } from "@/lib/audio/AudioManager";
import { DEFAULT_AUDIO_VOLUMES } from "@/lib/audio/audioConfig";
import { registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";
import type {
  AudioBusId,
  AudioController,
  AudioSnapshot,
  SfxId,
} from "@/types/audio";

const SERVER_SNAPSHOT: AudioSnapshot = {
  isEnabled: true,
  isHydrated: false,
  isAmbientPlaying: false,
  isAudioSupported: true,
  isAutoplayBlocked: false,
  loadStatus: "idle",
  failedAssets: [],
  volumes: DEFAULT_AUDIO_VOLUMES,
};

const NOOP = () => {};
const ASYNC_NOOP = async () => {};

const AudioContext = createContext<AudioController>({
  ...SERVER_SNAPSHOT,
  toggleSound: ASYNC_NOOP,
  enableSound: ASYNC_NOOP,
  disableSound: NOOP,
  setVolume: NOOP,
  resetVolumes: NOOP,
  playSfx: NOOP,
  playTransitionCue: NOOP,
});

const SECTION_CUE_IDS = ["design-philosophy", "performance", "gallery"] as const;

export function AudioProvider({ children }: { readonly children: ReactNode }) {
  const manager = getAudioManager();

  const snapshot = useSyncExternalStore(
    manager.subscribe,
    manager.getSnapshot,
    () => SERVER_SNAPSHOT
  );

  useEffect(() => {
    const cleanup = manager.initClient();
    return cleanup;
  }, [manager]);

  // Milestone-only ScrollTrigger cues for major cinematic chapters (never scrub/onUpdate)
  useEffect(() => {
    registerGsapPlugins();
    const triggers: ScrollTrigger[] = [];

    SECTION_CUE_IDS.forEach((sectionId) => {
      const el = document.getElementById(sectionId);
      if (!el) return;

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 62%",
        onEnter: () => {
          manager.playTransitionCue();
        },
      });
      triggers.push(st);
    });

    return () => {
      triggers.forEach((st) => st.kill());
    };
  }, [manager]);

  const toggleSound = useCallback(() => manager.toggleSound(), [manager]);
  const enableSound = useCallback(() => manager.enableSound(), [manager]);
  const disableSound = useCallback(() => manager.disableSound(), [manager]);
  const setVolume = useCallback(
    (bus: AudioBusId, value: number) => manager.setVolume(bus, value),
    [manager]
  );
  const resetVolumes = useCallback(() => manager.resetVolumes(), [manager]);
  const playSfx = useCallback((id: SfxId) => manager.playSfx(id), [manager]);
  const playTransitionCue = useCallback(
    () => manager.playTransitionCue(),
    [manager]
  );

  const value = useMemo<AudioController>(
    () => ({
      ...snapshot,
      toggleSound,
      enableSound,
      disableSound,
      setVolume,
      resetVolumes,
      playSfx,
      playTransitionCue,
    }),
    [
      snapshot,
      toggleSound,
      enableSound,
      disableSound,
      setVolume,
      resetVolumes,
      playSfx,
      playTransitionCue,
    ]
  );

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

export function useAudioContext(): AudioController {
  return useContext(AudioContext);
}
