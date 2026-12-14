"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_MEDIA_QUERIES } from "@/lib/gsap";

type CursorMode = "default" | "text" | "action" | "media";

/**
 * Transparent optical liquid lens cursor with real velocity-driven motion blur
 * and contextual magnification across headings, body text, links, and media.
 * Zero fixed opaque color fills; zero React re-renders during pointer movement.
 */
export function LiquidCursor() {
  const coreRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia(MOTION_MEDIA_QUERIES.anyMotion);

    const core = coreRef.current;
    const blob = blobRef.current;
    const trail = trailRef.current;
    if (!core || !blob || !trail) return;

    let enabled = false;
    let isVisible = false;
    let isPressed = false;
    let mode: CursorMode = "default";

    const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const corePos = { x: pointer.x, y: pointer.y };
    const blobPos = { x: pointer.x, y: pointer.y };
    const trailPos = { x: pointer.x, y: pointer.y };

    const setVisibility = (visible: boolean) => {
      isVisible = visible;
      const opacity = visible ? 1 : 0;
      gsap.to([core, blob, trail], {
        opacity,
        duration: 0.24,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const applyModeStyles = (nextMode: CursorMode) => {
      if (mode === nextMode) return;
      mode = nextMode;

      if (nextMode === "action") {
        gsap.to(blob, {
          width: 78,
          height: 78,
          borderColor: "rgba(255, 255, 255, 0.72)",
          backdropFilter: "brightness(1.32) contrast(1.24) saturate(1.22)",
          duration: 0.28,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(trail, {
          width: 82,
          height: 82,
          borderColor: "rgba(255, 255, 255, 0.24)",
          duration: 0.34,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(core, {
          scale: 1.5,
          borderColor: "rgba(255, 255, 255, 0.95)",
          duration: 0.22,
          ease: "power3.out",
          overwrite: "auto",
        });
        return;
      }

      if (nextMode === "text") {
        gsap.to(blob, {
          width: 68,
          height: 68,
          borderColor: "rgba(255, 255, 255, 0.55)",
          backdropFilter: "brightness(1.26) contrast(1.2) saturate(1.16)",
          duration: 0.26,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(trail, {
          width: 72,
          height: 72,
          borderColor: "rgba(255, 255, 255, 0.2)",
          duration: 0.32,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(core, {
          scale: 0.85,
          duration: 0.22,
          ease: "power3.out",
          overwrite: "auto",
        });
        return;
      }

      if (nextMode === "media") {
        gsap.to(blob, {
          width: 88,
          height: 88,
          borderColor: "rgba(255, 255, 255, 0.5)",
          backdropFilter: "brightness(1.2) contrast(1.16) saturate(1.14)",
          duration: 0.3,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(trail, {
          width: 92,
          height: 92,
          borderColor: "rgba(255, 255, 255, 0.18)",
          duration: 0.36,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(core, {
          scale: 1.2,
          duration: 0.24,
          overwrite: "auto",
        });
        return;
      }

      gsap.to(blob, {
        width: 38,
        height: 38,
        borderColor: "rgba(255, 255, 255, 0.36)",
        backdropFilter: "brightness(1.16) contrast(1.12) saturate(1.08)",
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
      });
      gsap.to(trail, {
        width: 42,
        height: 42,
        borderColor: "rgba(255, 255, 255, 0.16)",
        duration: 0.36,
        ease: "power3.out",
        overwrite: "auto",
      });
      gsap.to(core, {
        scale: 1,
        borderColor: "rgba(255, 255, 255, 0.85)",
        duration: 0.22,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const resolveMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) return "default";
      if (
        target.closest(
          'a, button, [role="tab"], [role="button"], input, select'
        )
      ) {
        return "action";
      }
      if (
        target.closest(
          '[data-cursor="pressure"], h1, h2, h3, h4, p, dt, dd, li, figcaption, label, span'
        )
      ) {
        return "text";
      }
      if (target.closest('img, figure, [data-cursor="media"]')) {
        return "media";
      }
      return "default";
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!enabled) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!isVisible) setVisibility(true);
      applyModeStyles(resolveMode(e.target));
    };

    const handlePointerDown = () => {
      if (!enabled) return;
      isPressed = true;
    };

    const handlePointerUp = () => {
      if (!enabled) return;
      isPressed = false;
    };

    const handlePointerLeave = () => {
      if (!enabled) return;
      setVisibility(false);
    };

    const tick = () => {
      if (!enabled || !isVisible) return;

      const dt = Math.min(gsap.ticker.deltaRatio(60), 2.5);
      const coreEase = 1 - Math.pow(1 - 0.52, dt);
      const blobEase = 1 - Math.pow(1 - 0.21, dt);
      const trailEase = 1 - Math.pow(1 - 0.12, dt);

      corePos.x += (pointer.x - corePos.x) * coreEase;
      corePos.y += (pointer.y - corePos.y) * coreEase;

      const prevX = blobPos.x;
      const prevY = blobPos.y;
      blobPos.x += (pointer.x - blobPos.x) * blobEase;
      blobPos.y += (pointer.y - blobPos.y) * blobEase;

      trailPos.x += (pointer.x - trailPos.x) * trailEase;
      trailPos.y += (pointer.y - trailPos.y) * trailEase;

      const vx = blobPos.x - prevX;
      const vy = blobPos.y - prevY;
      const speed = Math.min(Math.hypot(vx, vy), 30);
      const normSpeed = speed / 30;
      const angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
      const stretch = normSpeed * 0.44;
      const pressScale = isPressed ? 0.85 : 1;

      const sx = (1 + stretch) * pressScale;
      const sy = (1 - stretch * 0.46) * pressScale;
      const blurPx = (normSpeed * 4.5).toFixed(2);

      // Liquid organic membrane curvature under directional velocity
      const r1 = Math.round(50 - stretch * 18);
      const r2 = Math.round(50 + stretch * 15);
      const borderRadius = `${r1}% ${r2}% ${r2}% ${r1}% / ${r2}% ${r1}% ${r2}% ${r1}%`;

      blob.style.borderRadius = borderRadius;
      trail.style.borderRadius = borderRadius;
      trail.style.filter = speed > 0.6 ? `blur(${blurPx}px)` : "none";

      core.style.transform = `translate3d(${corePos.x}px, ${corePos.y}px, 0) translate(-50%, -50%)`;
      blob.style.transform = `translate3d(${blobPos.x}px, ${blobPos.y}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      trail.style.transform = `translate3d(${trailPos.x}px, ${trailPos.y}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${(sx * 1.06).toFixed(3)}, ${(sy * 0.96).toFixed(3)})`;
    };

    const syncEnabled = () => {
      const nextEnabled = hoverQuery.matches && motionQuery.matches;
      if (nextEnabled === enabled) return;
      enabled = nextEnabled;

      if (enabled) {
        document.documentElement.classList.add("bmw-liquid-cursor-active");
        gsap.ticker.add(tick);
      } else {
        document.documentElement.classList.remove("bmw-liquid-cursor-active");
        gsap.ticker.remove(tick);
        setVisibility(false);
      }
    };

    syncEnabled();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    hoverQuery.addEventListener("change", syncEnabled);
    motionQuery.addEventListener("change", syncEnabled);

    return () => {
      document.documentElement.classList.remove("bmw-liquid-cursor-active");
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
      hoverQuery.removeEventListener("change", syncEnabled);
      motionQuery.removeEventListener("change", syncEnabled);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      {/* Motion-blurred transparent trailing wake */}
      <div
        ref={trailRef}
        className="fixed top-0 left-0 h-10 w-10 rounded-full border border-white/15 bg-white/[0.02] opacity-0 will-change-transform"
      />

      {/* Primary transparent refractive optical zoom lens */}
      <div
        ref={blobRef}
        className="fixed top-0 left-0 h-9 w-9 rounded-full border border-white/35 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.12),rgba(255,255,255,0.01)_64%,transparent)] opacity-0 backdrop-brightness-115 backdrop-contrast-110 will-change-transform"
      />

      {/* Hollow transparent mix-blend precision reticle (never fixed solid color) */}
      <div
        ref={coreRef}
        className="fixed top-0 left-0 h-2 w-2 rounded-full border-[1.5px] border-white/85 bg-transparent opacity-0 mix-blend-difference will-change-transform"
      />
    </div>
  );
}
