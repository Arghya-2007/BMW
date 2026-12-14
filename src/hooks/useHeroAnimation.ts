"use client";

import { useRef, type RefObject } from "react";
import { HERO_FRAMES } from "@/data/m4-content";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  MOTION_TIMING,
  registerGsapPlugins,
  ScrollTrigger,
  useGSAP,
} from "@/lib/gsap";

interface UseHeroAnimationOptions {
  readonly isRevealStarted: boolean;
  readonly sectionRef: RefObject<HTMLElement | null>;
  readonly mediaWrapperRef: RefObject<HTMLDivElement | null>;
  readonly overlayRef: RefObject<HTMLDivElement | null>;
  readonly copyStageRef: RefObject<HTMLDivElement | null>;
  readonly bottomBarRef: RefObject<HTMLDivElement | null>;
  readonly detailCaptionRef: RefObject<HTMLSpanElement | null>;
  readonly mobileFrameLabelRef: RefObject<HTMLSpanElement | null>;
  readonly scrollTriggerRef: RefObject<ScrollTrigger | null>;
  readonly onEntranceStart?: () => void;
  readonly onEntranceComplete: () => void;
}

/**
 * Coordinates the BMW M hero entrance timeline (synchronized with preloader reveal)
 * and smooth scroll-driven transitions across both vehicle photography and chapter copy.
 */
export function useHeroAnimation({
  isRevealStarted,
  sectionRef,
  mediaWrapperRef,
  overlayRef,
  copyStageRef,
  bottomBarRef,
  detailCaptionRef,
  mobileFrameLabelRef,
  scrollTriggerRef,
  onEntranceStart,
  onEntranceComplete,
}: UseHeroAnimationOptions) {
  const lastFrameIdxRef = useRef<number>(0);

  // Entrance choreography waiting cleanly for Preloader curtain reveal
  useGSAP(
    () => {
      registerGsapPlugins();

      const section = sectionRef.current;
      const mediaWrapper = mediaWrapperRef.current;
      const overlay = overlayRef.current;
      const copyStage = copyStageRef.current;
      const bottomBar = bottomBarRef.current;

      if (!section || !mediaWrapper || !copyStage) return;

      const primaryChapter = section.querySelector<HTMLElement>(
        '[data-hero-copy-chapter="0"]'
      );
      if (!primaryChapter) return;

      const mm = gsap.matchMedia();

      if (!isRevealStarted) {
        mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
          gsap.set(mediaWrapper, { scale: 1.11, opacity: 0.65 });
          gsap.set(primaryChapter.querySelectorAll("[data-hero-stripe]"), {
            scaleX: 0,
            transformOrigin: "left",
          });
          gsap.set(primaryChapter.querySelectorAll("[data-hero-eyebrow-text]"), {
            clipPath: "inset(0% 100% 0% 0%)",
            x: -10,
            opacity: 0,
          });
          gsap.set(primaryChapter.querySelectorAll("[data-hero-char]"), {
            yPercent: 115,
            skewY: 3,
            opacity: 0,
          });
          gsap.set(primaryChapter.querySelectorAll("[data-hero-copy]"), {
            clipPath: "inset(0% 0% 100% 0%)",
            y: 16,
            opacity: 0,
          });
          gsap.set("[data-hero-cta]", { y: 16, opacity: 0 });
          gsap.set("[data-hero-meta]", { y: 12, opacity: 0 });
        });
        return;
      }

      mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
        const tl = gsap.timeline({
          defaults: { ease: MOTION_EASE.reveal },
          onStart: () => {
            onEntranceStart?.();
          },
          onComplete: () => {
            onEntranceComplete();
          },
        });

        // Stage 01 — Visual entrance
        tl.to(
          mediaWrapper,
          {
            scale: 1,
            opacity: 1,
            duration: MOTION_TIMING.mediaEntrance,
            ease: MOTION_EASE.editorial,
          },
          0
        );

        if (overlay) {
          tl.fromTo(
            overlay,
            { opacity: 0.72 },
            {
              opacity: 1,
              duration: 1.05,
              ease: "power2.out",
              clearProps: "opacity",
            },
            0
          );
        }

        // Stage 03 — Eyebrow M-stripe wipe & kinetic text lock
        tl.to(
          primaryChapter.querySelectorAll("[data-hero-stripe]"),
          {
            scaleX: 1,
            duration: 0.55,
            ease: MOTION_EASE.reveal,
            clearProps: "transform",
          },
          0.14
        )
          .to(
            primaryChapter.querySelectorAll("[data-hero-eyebrow-text]"),
            {
              clipPath: "inset(0% 0% 0% 0%)",
              x: 0,
              opacity: 1,
              duration: 0.72,
              ease: MOTION_EASE.reveal,
              clearProps: "transform,clipPath,opacity",
            },
            0.18
          )
          // Stage 04 — Staggered character mask rise + tracking focus lock
          .fromTo(
            primaryChapter.querySelectorAll("[data-hero-line]"),
            { letterSpacing: "0.055em" },
            {
              letterSpacing: "-0.02em",
              duration: 1.05,
              ease: MOTION_EASE.editorial,
              clearProps: "letterSpacing",
            },
            0.22
          )
          .to(
            primaryChapter.querySelectorAll("[data-hero-char]"),
            {
              yPercent: 0,
              skewY: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.018,
              ease: MOTION_EASE.reveal,
              clearProps: "transform,opacity",
            },
            0.24
          )
          // Stage 05 — Supporting copy clip reveal
          .to(
            primaryChapter.querySelectorAll("[data-hero-copy]"),
            {
              clipPath: "inset(0% 0% 0% 0%)",
              y: 0,
              opacity: 1,
              duration: 0.72,
              ease: MOTION_EASE.editorial,
              clearProps: "transform,clipPath,opacity",
            },
            0.56
          )
          // Stage 06 — CTAs + Vehicle identification + Tabs + Scroll indicator
          .to(
            "[data-hero-cta]",
            {
              y: 0,
              opacity: 1,
              duration: MOTION_TIMING.ctaReveal,
              stagger: 0.07,
              ease: MOTION_EASE.editorial,
              clearProps: "transform,opacity",
            },
            0.66
          )
          .to(
            "[data-hero-meta]",
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.05,
              ease: MOTION_EASE.editorial,
              clearProps: "transform,opacity",
            },
            0.76
          );
      });

      mm.add(MOTION_MEDIA_QUERIES.reducedMotion, () => {
        gsap.set(
          [
            mediaWrapper,
            overlay,
            copyStage,
            bottomBar,
            primaryChapter.querySelectorAll(
              "[data-hero-stripe], [data-hero-eyebrow-text], [data-hero-line], [data-hero-char], [data-hero-copy]"
            ),
            "[data-hero-cta]",
            "[data-hero-meta]",
          ].filter(Boolean),
          {
            clearProps: "all",
            opacity: 1,
          }
        );
        onEntranceComplete();
      });
    },
    { scope: sectionRef, dependencies: [isRevealStarted] }
  );

  // Scroll-driven synced cross-dissolve of BOTH background frames AND chapter headlines
  useGSAP(
    () => {
      registerGsapPlugins();

      const section = sectionRef.current;
      const mediaWrapper = mediaWrapperRef.current;
      const copyStage = copyStageRef.current;
      const bottomBar = bottomBarRef.current;
      if (!section || !mediaWrapper || !copyStage) return;

      const chapters = gsap.utils.toArray<HTMLElement>(
        "[data-hero-copy-chapter]",
        section
      );

      const syncActiveDomState = (nextIdx: number) => {
        if (nextIdx === lastFrameIdxRef.current) return;
        lastFrameIdxRef.current = nextIdx;

        const tabs = section.querySelectorAll<HTMLButtonElement>("[data-frame-tab]");
        tabs.forEach((tab, idx) => {
          const isCurrent = idx === nextIdx;
          tab.dataset.active = isCurrent ? "true" : "false";
          if (isCurrent) {
            tab.setAttribute("aria-current", "step");
          } else {
            tab.removeAttribute("aria-current");
          }
        });

        chapters.forEach((chapterEl, idx) => {
          const isCurrent = idx === nextIdx;
          chapterEl.style.pointerEvents = isCurrent ? "auto" : "none";
          if (isCurrent) {
            chapterEl.removeAttribute("aria-hidden");
          } else {
            chapterEl.setAttribute("aria-hidden", "true");
          }
        });

        const frame = HERO_FRAMES[nextIdx] ?? HERO_FRAMES[0];
        if (detailCaptionRef.current) {
          detailCaptionRef.current.textContent = frame.detail;
        }
        if (mobileFrameLabelRef.current) {
          mobileFrameLabelRef.current.textContent = `Frame ${frame.code} / 04 · ${frame.label}`;
        }
      };

      const mm = gsap.matchMedia();

      mm.add(MOTION_MEDIA_QUERIES.desktopMotion, () => {
        const layers = gsap.utils.toArray<HTMLElement>(
          "[data-hero-layer]",
          section
        );
        const progressBars = gsap.utils.toArray<HTMLElement>(
          "[data-frame-progress]",
          section
        );

        layers.forEach((layer, idx) => {
          gsap.set(layer, {
            opacity: idx === 0 ? 1 : 0,
            scale: idx === 0 ? 1 : 1.07,
          });
        });

        chapters.forEach((chapterEl, idx) => {
          gsap.set(chapterEl, {
            opacity: idx === 0 ? 1 : 0,
            y: idx === 0 ? 0 : 22,
          });
          chapterEl.style.pointerEvents = idx === 0 ? "auto" : "none";
        });

        progressBars.forEach((bar) => {
          gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
        });

        // Tight scrub (0.18) on top of Lenis smooth velocity prevents double-lerp lag
        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=280%",
            pin: true,
            scrub: 0.18,
            anticipatePin: 1,
            refreshPriority: 10,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const nextIdx =
                p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
              syncActiveDomState(nextIdx);
            },
          },
        });

        scrollTriggerRef.current = scrollTl.scrollTrigger ?? null;

        // Chapter 01 (0 -> 1)
        if (progressBars[0]) {
          scrollTl.to(progressBars[0], { scaleX: 1, duration: 1, ease: "none" }, 0);
        }
        if (layers[0]) {
          scrollTl.to(layers[0], { scale: 1.045, duration: 1.15, ease: "sine.inOut" }, 0);
        }

        // Smooth transition 01 -> 02 (image + headline/copy)
        if (layers[1]) {
          scrollTl.to(
            layers[1],
            { opacity: 1, scale: 1.01, duration: 0.78, ease: "sine.inOut" },
            0.6
          );
        }
        if (layers[0]) {
          scrollTl.to(
            layers[0],
            { opacity: 0, duration: 0.56, ease: "sine.inOut" },
            0.9
          );
        }
        if (chapters[0]) {
          scrollTl.to(
            chapters[0],
            { opacity: 0, y: -20, duration: 0.42, ease: "sine.inOut" },
            0.66
          );
        }
        if (chapters[1]) {
          scrollTl.to(
            chapters[1],
            { opacity: 1, y: 0, duration: 0.48, ease: "sine.inOut" },
            0.92
          );
        }
        if (progressBars[1]) {
          scrollTl.to(progressBars[1], { scaleX: 1, duration: 1, ease: "none" }, 1);
        }

        // Smooth transition 02 -> 03 (image + headline/copy)
        if (layers[1]) {
          scrollTl.to(layers[1], { scale: 1.045, duration: 0.9, ease: "sine.inOut" }, 1.38);
        }
        if (layers[2]) {
          scrollTl.to(
            layers[2],
            { opacity: 1, scale: 1.01, duration: 0.78, ease: "sine.inOut" },
            1.6
          );
        }
        if (layers[1]) {
          scrollTl.to(
            layers[1],
            { opacity: 0, duration: 0.56, ease: "sine.inOut" },
            1.9
          );
        }
        if (chapters[1]) {
          scrollTl.to(
            chapters[1],
            { opacity: 0, y: -20, duration: 0.42, ease: "sine.inOut" },
            1.66
          );
        }
        if (chapters[2]) {
          scrollTl.to(
            chapters[2],
            { opacity: 1, y: 0, duration: 0.48, ease: "sine.inOut" },
            1.92
          );
        }
        if (progressBars[2]) {
          scrollTl.to(progressBars[2], { scaleX: 1, duration: 1, ease: "none" }, 2);
        }

        // Smooth transition 03 -> 04 (image + headline/copy)
        if (layers[2]) {
          scrollTl.to(layers[2], { scale: 1.045, duration: 0.9, ease: "sine.inOut" }, 2.38);
        }
        if (layers[3]) {
          scrollTl.to(
            layers[3],
            { opacity: 1, scale: 1.01, duration: 0.78, ease: "sine.inOut" },
            2.6
          );
        }
        if (layers[2]) {
          scrollTl.to(
            layers[2],
            { opacity: 0, duration: 0.56, ease: "sine.inOut" },
            2.9
          );
        }
        if (chapters[2]) {
          scrollTl.to(
            chapters[2],
            { opacity: 0, y: -20, duration: 0.42, ease: "sine.inOut" },
            2.66
          );
        }
        if (chapters[3]) {
          scrollTl.to(
            chapters[3],
            { opacity: 1, y: 0, duration: 0.48, ease: "sine.inOut" },
            2.92
          );
        }
        if (progressBars[3]) {
          scrollTl.to(progressBars[3], { scaleX: 1, duration: 0.85, ease: "none" }, 3);
        }

        // Clean cinematic exit into Section 01 (3.45 -> 4.0)
        scrollTl
          .to(
            mediaWrapper,
            {
              scale: 1.05,
              opacity: 0.36,
              duration: 0.55,
              ease: "sine.inOut",
            },
            3.45
          )
          .to(
            copyStage,
            {
              y: -46,
              opacity: 0,
              duration: 0.52,
              ease: "sine.inOut",
            },
            3.48
          );

        if (bottomBar) {
          scrollTl.to(
            bottomBar,
            {
              y: -24,
              opacity: 0,
              duration: 0.48,
              ease: "sine.inOut",
            },
            3.48
          );
        }

        return () => {
          scrollTriggerRef.current = null;
        };
      });

      // Mobile / Tablet: Smooth unpinned scroll-linked crossfade & copy swap
      mm.add(MOTION_MEDIA_QUERIES.mobileMotion, () => {
        const layers = gsap.utils.toArray<HTMLElement>(
          "[data-hero-layer]",
          section
        );

        layers.forEach((layer, idx) => {
          gsap.set(layer, { opacity: idx === 0 ? 1 : 0 });
        });
        chapters.forEach((chapterEl, idx) => {
          gsap.set(chapterEl, { opacity: idx === 0 ? 1 : 0, y: idx === 0 ? 0 : 12 });
          chapterEl.style.pointerEvents = idx === 0 ? "auto" : "none";
        });

        const mobileScroll = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const nextIdx =
                p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
              syncActiveDomState(nextIdx);
            },
          },
        });

        if (layers[1]) {
          mobileScroll.to(layers[1], { opacity: 1, duration: 0.25, ease: "sine.inOut" }, 0.18);
        }
        if (layers[2]) {
          mobileScroll.to(layers[2], { opacity: 1, duration: 0.25, ease: "sine.inOut" }, 0.44);
        }
        if (layers[3]) {
          mobileScroll.to(layers[3], { opacity: 1, duration: 0.25, ease: "sine.inOut" }, 0.68);
        }
        if (chapters[0]) {
          mobileScroll.to(chapters[0], { opacity: 0, y: -12, duration: 0.18 }, 0.18);
        }
        if (chapters[1]) {
          mobileScroll.to(chapters[1], { opacity: 1, y: 0, duration: 0.18 }, 0.24);
          mobileScroll.to(chapters[1], { opacity: 0, y: -12, duration: 0.18 }, 0.44);
        }
        if (chapters[2]) {
          mobileScroll.to(chapters[2], { opacity: 1, y: 0, duration: 0.18 }, 0.5);
        }

        mobileScroll
          .to(
            mediaWrapper,
            {
              scale: 1.04,
              yPercent: 4,
              opacity: 0.42,
              duration: 1,
              ease: "none",
            },
            0
          )
          .to(
            copyStage,
            {
              y: -24,
              opacity: 0,
              duration: 0.7,
              ease: "none",
            },
            0.3
          );

        if (bottomBar) {
          mobileScroll.to(
            bottomBar,
            {
              y: -14,
              opacity: 0,
              duration: 0.7,
              ease: "none",
            },
            0.3
          );
        }
      });
    },
    { scope: sectionRef }
  );
}
