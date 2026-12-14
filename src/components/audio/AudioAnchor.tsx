"use client";

import type { ReactNode } from "react";
import { useAudio } from "@/hooks/useAudio";
import type { SfxId } from "@/types/audio";

interface AudioAnchorProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly className?: string;
  readonly clickSfx?: SfxId;
}

export function AudioAnchor({
  href,
  children,
  className = "",
  clickSfx = "ui-click",
}: AudioAnchorProps) {
  const { playSfx } = useAudio();

  return (
    <a
      href={href}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          playSfx("ui-hover");
        }
      }}
      onClick={() => playSfx(clickSfx)}
      className={className}
    >
      {children}
    </a>
  );
}
