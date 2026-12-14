"use client";

import { useEffect, useRef, useState } from "react";
import { useExperience } from "@/context/ExperienceContext";
import { getAudioManager } from "@/lib/audio/AudioManager";
import { SFX_ASSET_IDS } from "@/lib/audio/audioConfig";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  ScrollTrigger,
  useGSAP,
} from "@/lib/gsap";

const PRELOAD_ASSETS: readonly string[] = [
  "/images/m4-hero-poster.webp",
  "/images/m4-hero-mobile.webp",
  "/images/m4-detail-front.webp",
  "/images/m4-detail-rear.webp",
  "/images/m4-track-motion.webp",
  "/images/m4-brand-stance.jpg",
  "/images/m4-design-aero.jpg",
  "/images/m4-performance-track.jpg",
  "/images/m4-interior-cockpit.jpg",
  "/images/m4-gallery-wheel.jpg",
  "/images/m4-gallery-front.jpg",
  "/images/m4-gallery-rear-lights.jpg",
  "/images/m4-gallery-silhouette.jpg",
];

function getLoadStageLabel(progress: number): string {
  if (progress < 35) return "CALIBRATING OPTICS";
  if (progress < 75) return "STAGING CHASSIS PLATES";
  if (progress < 100) return "SYNCHRONIZING TELEMETRY";
  return "READY FOR IGNITION";
}

export function Preloader() {
  const { isPreloaderDismissed, startReveal, finishPreloader } = useExperience();

  const rootRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const apertureFrameRef = useRef<HTMLDivElement>(null);
  const centerLockupRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterElRef = useRef<HTMLSpanElement>(null);
  const stageLabelRef = useRef<HTMLSpanElement>(null);
  const counterProxyRef = useRef({ value: 0 });

  const [assetsReady, setAssetsReady] = useState(false);

  // Lock body scroll only while preloader covers the viewport
  useEffect(() => {
    if (isPreloaderDismissed) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isPreloaderDismissed]);

  // Ref-driven asset + font + active DOM image preloading (zero intermediate React re-renders)
  useEffect(() => {
    let cancelled = false;
    const startTime = performance.now();
    const minChoreographyMs = window.matchMedia(
      MOTION_MEDIA_QUERIES.reducedMotion
    ).matches
      ? 100
      : 900;

    const updateProgressDom = (targetPct: number) => {
      if (cancelled) return;
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: targetPct / 100,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      gsap.to(counterProxyRef.current, {
        value: targetPct,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
        onUpdate: () => {
          const val = Math.round(counterProxyRef.current.value);
          if (counterElRef.current) {
            counterElRef.current.textContent = String(val).padStart(3, "0");
          }
          if (stageLabelRef.current) {
            stageLabelRef.current.textContent = getLoadStageLabel(val);
          }
        },
      });
    };

    const domImages = Array.from(document.querySelectorAll("img")).filter(
      (img) => img.loading !== "lazy"
    );
    const totalAudioTasks = 1 + SFX_ASSET_IDS.length;
    const totalTasks =
      PRELOAD_ASSETS.length + domImages.length + totalAudioTasks + 1;
    let completedTasks = 0;

    const advanceTask = () => {
      if (cancelled) return;
      completedTasks += 1;
      const pct = Math.min(100, Math.round((completedTasks / totalTasks) * 100));
      updateProgressDom(pct);
    };

    const preloadImageUrl = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        const done = () => {
          advanceTask();
          resolve();
        };
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(done);
          } else {
            done();
          }
        };
        img.onerror = done;
        img.src = src;
      });

    const waitDomImage = (img: HTMLImageElement) =>
      new Promise<void>((resolve) => {
        const done = () => {
          advanceTask();
          resolve();
        };
        if (img.complete) {
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(done);
          } else {
            done();
          }
          return;
        }
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });

    const fontsTask = document.fonts.ready.catch(() => {}).then(advanceTask);
    const audioManager = getAudioManager();
    const audioTask = audioManager.preloadAllAssets(advanceTask).catch(() => {});
    // Attempt ambience playback while the preload screen is visible. Browsers
    // that require a gesture are unlocked by AudioManager's global gesture hook.
    void audioManager.activateDefaultOnLoad();

    const safetyTimeout = window.setTimeout(() => {
      if (cancelled) return;
      updateProgressDom(100);
      setAssetsReady(true);
    }, 5500);

    Promise.all([
      fontsTask,
      audioTask,
      ...PRELOAD_ASSETS.map(preloadImageUrl),
      ...domImages.map(waitDomImage),
    ]).then(() => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minChoreographyMs - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        window.clearTimeout(safetyTimeout);
        updateProgressDom(100);
        // Ensure every ScrollTrigger recalculates exact coordinates after full asset decode
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        setAssetsReady(true);
      }, remaining);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeout);
    };
  }, []);

  // Intro lockup + Expanded Hero Reveal transition
  useGSAP(
    () => {
      registerGsapPlugins();
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
        if (!assetsReady) {
          const introTl = gsap.timeline();
          introTl
            .fromTo(
              "[data-preloader-stripe]",
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.48,
                stagger: 0.08,
                ease: MOTION_EASE.reveal,
              },
              0.04
            )
            .fromTo(
              "[data-preloader-title]",
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.62,
                stagger: 0.08,
                ease: MOTION_EASE.reveal,
              },
              0.1
            )
            .fromTo(
              "[data-preloader-sub]",
              { opacity: 0, y: 8 },
              {
                opacity: 1,
                y: 0,
                duration: 0.48,
                ease: MOTION_EASE.editorial,
              },
              0.24
            );
          return;
        }

        const exitTl = gsap.timeline({
          onComplete: () => {
            ScrollTrigger.refresh();
            finishPreloader();
          },
        });

        exitTl
          .to(
            "[data-preloader-telemetry]",
            {
              opacity: 0,
              y: -10,
              duration: 0.24,
              ease: "power2.in",
            },
            0
          )
          .call(
            () => {
              startReveal();
            },
            [],
            0.14
          )
          .to(
            centerLockupRef.current,
            {
              scale: 1.15,
              opacity: 0,
              y: -10,
              duration: 0.6,
              ease: "power3.inOut",
            },
            0.1
          )
          .to(
            apertureFrameRef.current,
            {
              scale: 1.52,
              opacity: 0,
              duration: 0.88,
              ease: "expo.inOut",
            },
            0.12
          )
          .to(
            topCurtainRef.current,
            {
              yPercent: -102,
              duration: 0.9,
              ease: "expo.inOut",
            },
            0.15
          )
          .to(
            bottomCurtainRef.current,
            {
              yPercent: 102,
              duration: 0.9,
              ease: "expo.inOut",
            },
            0.15
          );
      });

      mm.add(MOTION_MEDIA_QUERIES.reducedMotion, () => {
        if (assetsReady) {
          startReveal();
          gsap.to(root, {
            opacity: 0,
            duration: 0.2,
            onComplete: () => finishPreloader(),
          });
        }
      });
    },
    { scope: rootRef, dependencies: [assetsReady] }
  );

  if (isPreloaderDismissed) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      id="bmw-preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading BMW M4 Competition experience"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
    >
      {/* Upper Carbon Black Curtain */}
      <div
        ref={topCurtainRef}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1/2 bg-carbon will-change-transform"
      >
        <div className="m-tri-hairline absolute inset-x-0 bottom-0 h-px opacity-35" />
      </div>

      {/* Lower Carbon Black Curtain */}
      <div
        ref={bottomCurtainRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/2 bg-carbon will-change-transform"
      >
        <div className="m-tri-hairline absolute inset-x-0 top-0 h-px opacity-35" />
      </div>

      {/* Expanding Architectural Viewport Frame */}
      <div
        ref={apertureFrameRef}
        aria-hidden="true"
        className="pointer-events-none relative z-10 flex h-[min(64vh,440px)] w-[min(88vw,780px)] flex-col justify-between border border-white/12 bg-carbon/92 p-6 shadow-[0_0_80px_rgba(7,9,12,0.95)] will-change-transform sm:p-10"
      >
        <span className="absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-m-sky" />
        <span className="absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-m-red" />
        <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-m-deep" />
        <span className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-ice/50" />

        <div
          data-preloader-telemetry
          className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted"
        >
          <span>G82 LCI · S58B30T0</span>
          <span>530 PS · M xDRIVE</span>
        </div>

        <div
          ref={centerLockupRef}
          className="my-auto flex flex-col items-center text-center will-change-transform"
        >
          <svg
            width="54"
            height="26"
            viewBox="0 0 54 26"
            fill="none"
            aria-hidden="true"
            className="mb-5"
          >
            <path
              data-preloader-stripe
              d="M11 26H0L11 0H22L11 26Z"
              fill="#00AEEF"
              className="origin-left"
            />
            <path
              data-preloader-stripe
              d="M25 26H14L25 0H36L25 26Z"
              fill="#0050A4"
              className="origin-left"
            />
            <path
              data-preloader-stripe
              d="M39 26H28L39 0H50L39 26Z"
              fill="#E2272E"
              className="origin-left"
            />
          </svg>

          <div className="overflow-hidden">
            <p
              data-preloader-title
              className="font-display text-4xl font-bold uppercase tracking-[0.16em] text-ice sm:text-6xl"
            >
              BMW <span className="text-m-sky">M</span>
            </p>
          </div>

          <div className="mt-2 overflow-hidden">
            <p
              data-preloader-title
              className="font-display text-base font-semibold uppercase tracking-[0.26em] text-titanium sm:text-xl"
            >
              M4 COMPETITION · THE ART OF PERFORMANCE
            </p>
          </div>

          <p
            data-preloader-sub
            className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted"
          >
            Motorsport Division Concept Study
          </p>
        </div>

        <div data-preloader-telemetry className="space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
            <span ref={stageLabelRef} className="text-titanium">
              CALIBRATING OPTICS
            </span>
            <span className="text-ice tabular-nums">
              <span ref={counterElRef}>000</span>%
            </span>
          </div>

          <div className="h-[2px] w-full overflow-hidden bg-white/10">
            <div
              ref={progressBarRef}
              className="m-tri-hairline h-full w-full origin-left will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
