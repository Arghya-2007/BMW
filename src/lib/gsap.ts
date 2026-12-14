"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

let isRegistered = false;

export function registerGsapPlugins(): void {
  if (typeof window === "undefined" || isRegistered) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({
    ease: "power3.out",
    duration: 0.9,
  });
  ScrollTrigger.config({
    ignoreMobileResize: true,
  });
  isRegistered = true;
}

export const MOTION_MEDIA_QUERIES = {
  desktopMotion: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  mobileMotion: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  anyMotion: "(prefers-reduced-motion: no-preference)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const;

export const MOTION_EASE = {
  reveal: "power4.out",
  editorial: "power3.out",
  cinematic: "expo.out",
  precise: "power3.inOut",
  scrub: "none",
  exit: "power2.inOut",
} as const;

export const MOTION_TIMING = {
  mediaEntrance: 1.35,
  eyebrowReveal: 0.68,
  headlineLine: 0.92,
  headlineStagger: 0.11,
  copyReveal: 0.65,
  ctaReveal: 0.58,
  navReveal: 0.6,
} as const;

export { gsap, ScrollTrigger, useGSAP };
