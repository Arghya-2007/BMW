"use client";

import { useAudioContext } from "@/components/audio/AudioProvider";
import type { AudioController } from "@/types/audio";

export function useAudio(): AudioController {
  return useAudioContext();
}
