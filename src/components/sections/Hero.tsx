"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import {
  HERO_CONTENT,
  HERO_FRAMES,
  type HeroVisualFrame,
} from "@/data/m4-content";
import { useExperience } from "@/context/ExperienceContext";
import { useAudio } from "@/hooks/useAudio";
import { MButton } from "@/components/ui/MButton";
import { PressureText } from "@/components/ui/PressureText";
import { ScrollIndicator } from "@/components/ui/ScrollIndicator";
import { useHeroAnimation } from "@/hooks/useHeroAnimation";
import { MOTION_MEDIA_QUERIES, type ScrollTrigger } from "@/lib/gsap";

interface HeroProps {
  /**
   * Optional verified local MP4/WebM path (e.g. "/videos/m4-hero.mp4").
   * When omitted, renders the art-directed 4-frame WebP hero sequence.
   */
  readonly videoSrc?: string;
}

const FRAME_SCROLL_TARGETS = [0.02, 0.34, 0.59, 0.84] as const;

interface ResolvedFrameProps {
  readonly frame: HeroVisualFrame;
  readonly desktopSrcSet: string | undefined;
  readonly mobileProps: ReturnType<typeof getImageProps>["props"];
  readonly objectPositionClass: string;
}

// Precompute Next.js Art Direction <picture> props once at module init (zero per-render overhead)
const HERO_RESOLVED_FRAMES: readonly ResolvedFrameProps[] = HERO_FRAMES.map(
  (frame, index) => {
    const common = {
      alt: frame.alt,
      quality: 90,
      sizes: "100vw",
      loading: "eager" as const,
      fetchPriority: index === 0 ? ("high" as const) : ("auto" as const),
    };

    const {
      props: { srcSet: desktopSrcSet },
    } = getImageProps({
      ...common,
      src: frame.desktopSrc,
      width: frame.id === "stance" || frame.id === "circuit" ? 1344 : 1152,
      height: frame.id === "stance" || frame.id === "circuit" ? 756 : 864,
    });

    const { props: mobileProps } = getImageProps({
      ...common,
      src: frame.mobileSrc,
      width: frame.id === "stance" ? 900 : 1152,
      height: frame.id === "stance" ? 1280 : 864,
    });

    const objectPositionClass =
      frame.id === "stance"
        ? "object-[50%_100%] sm:object-[72%_56%] lg:object-[66%_54%]"
        : "object-center";

    return {
      frame,
      desktopSrcSet,
      mobileProps,
      objectPositionClass,
    };
  }
);

const HeroPictureFrame = memo(function HeroPictureFrame({
  resolved,
}: {
  readonly resolved: ResolvedFrameProps;
}) {
  return (
    <picture className="block h-full w-full">
      <source media="(min-width: 640px)" srcSet={resolved.desktopSrcSet} />
      <img
        {...resolved.mobileProps}
        alt={resolved.frame.alt}
        className={`h-full w-full object-cover ${resolved.objectPositionClass}`}
      />
    </picture>
  );
});

export function Hero({ videoSrc }: HeroProps) {
  const { isRevealStarted, scrollToTarget } = useExperience();
  const { playSfx, playTransitionCue } = useAudio();

  const sectionRef = useRef<HTMLElement>(null);
  const mediaWrapperRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const copyStageRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const detailCaptionRef = useRef<HTMLSpanElement>(null);
  const mobileFrameLabelRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [textHoverReady, setTextHoverReady] = useState(false);

  const handleEntranceComplete = useCallback(() => {
    setTextHoverReady(true);
  }, []);

  useHeroAnimation({
    isRevealStarted,
    sectionRef,
    mediaWrapperRef,
    overlayRef,
    copyStageRef,
    bottomBarRef,
    detailCaptionRef,
    mobileFrameLabelRef,
    scrollTriggerRef,
    onEntranceStart: playTransitionCue,
    onEntranceComplete: handleEntranceComplete,
  });

  // Pause optional hero video when offscreen or under prefers-reduced-motion
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!videoSrc || !video || !section) return;

    const reducedMotionQuery = window.matchMedia(
      MOTION_MEDIA_QUERIES.reducedMotion
    );

    const syncPlayback = (isVisible: boolean) => {
      if (reducedMotionQuery.matches || !isVisible) {
        video.pause();
      } else {
        void video.play().catch(() => {});
      }
    };

    let currentlyVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        currentlyVisible = entries[0]?.isIntersecting ?? false;
        syncPlayback(currentlyVisible);
      },
      { threshold: 0.1 }
    );

    const handleMotionPrefChange = () => syncPlayback(currentlyVisible);
    observer.observe(section);
    reducedMotionQuery.addEventListener("change", handleMotionPrefChange);
    syncPlayback(true);

    return () => {
      observer.disconnect();
      reducedMotionQuery.removeEventListener("change", handleMotionPrefChange);
    };
  }, [videoSrc]);

  const handleJumpToFrame = useCallback(
    (index: number) => {
      playSfx("selection");
      const st = scrollTriggerRef.current;
      if (!st) return;
      const targetProgress = FRAME_SCROLL_TARGETS[index] ?? 0;
      const targetTop = st.start + (st.end - st.start) * targetProgress;
      scrollToTarget(targetTop);
    },
    [playSfx, scrollToTarget]
  );

  const initialFrame = HERO_FRAMES[0];

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="BMW M4 Competition — The Art of Performance"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-carbon pt-20 pb-5 sm:pt-24 sm:pb-8"
    >
      {/* Full-bleed background media stage with smooth overlapping cross-dissolve layers */}
      <div
        ref={mediaWrapperRef}
        data-cursor="media"
        className="pointer-events-none absolute inset-0 origin-center will-change-transform"
      >
        {HERO_RESOLVED_FRAMES.map((resolved, index) => (
          <div
            key={resolved.frame.id}
            data-hero-layer={index}
            className="absolute inset-0 will-change-[transform,opacity]"
            style={{ zIndex: index + 1 }}
          >
            {index === 0 && videoSrc ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/images/m4-hero-poster.webp"
                aria-hidden="true"
                className="h-full w-full object-cover object-center"
              >
                <source src={videoSrc} type="video/mp4" />
              </video>
            ) : (
              <HeroPictureFrame resolved={resolved} />
            )}
          </div>
        ))}

        {/* Dark cinematic overlays ensuring text contrast while showcasing the vehicle */}
        <div ref={overlayRef} className="absolute inset-0 z-10">
          <div
            aria-hidden="true"
            className="hidden sm:block absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,12,0.94)_0%,rgba(7,9,12,0.72)_34%,rgba(7,9,12,0.16)_66%,rgba(7,9,12,0.45)_100%)]"
          />

          <div
            aria-hidden="true"
            className="sm:hidden absolute inset-0 bg-[linear-gradient(180deg,rgba(7,9,12,0.88)_0%,rgba(7,9,12,0.62)_34%,rgba(7,9,12,0.08)_58%,rgba(7,9,12,0.88)_100%)]"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,9,12,0.68)_0%,rgba(7,9,12,0)_20%,rgba(7,9,12,0.08)_72%,rgba(7,9,12,0.96)_100%)]"
          />
        </div>
      </div>

      {/* Main asymmetrical editorial content canvas */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 sm:px-8 lg:px-12">
        {/* Upper content: Synchronized 4-chapter copy stage + Shared persistent CTAs */}
        <div
          ref={copyStageRef}
          className="pt-4 sm:my-auto sm:max-w-2xl sm:py-8 lg:max-w-3xl"
        >
          {/* Overlapping grid locks exact height across all 4 chapters (zero layout shift) */}
          <div className="grid">
            {HERO_FRAMES.map((frame, index) => (
              <div
                key={frame.id}
                data-hero-copy-chapter={index}
                aria-hidden={index === 0 ? undefined : true}
                className="col-start-1 row-start-1 will-change-[transform,opacity]"
              >
                <div className="overflow-hidden">
                  <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-titanium sm:text-xs">
                    <span
                      data-hero-stripe
                      aria-hidden="true"
                      className="m-tri-hairline inline-block h-[2px] w-7 shrink-0"
                    />
                    <span data-hero-eyebrow-text className="inline-block">
                      {frame.eyebrow}
                    </span>
                  </p>
                </div>

                <PressureText
                  as={index === 0 ? "h1" : "h2"}
                  lines={frame.headlineLines}
                  interactive={textHoverReady}
                  className="mt-4 font-display text-[clamp(3.15rem,8.4vw,6.85rem)] font-bold uppercase tracking-[-0.02em] leading-[0.88] text-ice sm:mt-5"
                />

                <p
                  data-hero-copy
                  className="mt-4 max-w-[26rem] text-sm leading-relaxed text-titanium sm:mt-6 sm:max-w-md sm:text-base lg:text-[17px]"
                >
                  {frame.supportingCopy}
                </p>
              </div>
            ))}
          </div>

          {/* Primary & Secondary engineered CTAs */}
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
            <MButton
              href={HERO_CONTENT.primaryCta.href}
              variant="primary"
              size="md"
              icon="move-right"
              dataAttr="hero-cta"
              className="w-full sm:w-auto"
            >
              {HERO_CONTENT.primaryCta.label}
            </MButton>

            <MButton
              href={HERO_CONTENT.secondaryCta.href}
              variant="secondary"
              size="md"
              icon="arrow-up-right"
              dataAttr="hero-cta"
              className="w-full sm:w-auto"
            >
              {HERO_CONTENT.secondaryCta.label}
            </MButton>
          </div>
        </div>

        {/* Bottom baseline bar: Vehicle identification, scroll-driven frame chapters & scroll cue */}
        <div
          ref={bottomBarRef}
          className="mt-auto flex flex-col justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-end"
        >
          {/* Left: Model Identification & live DOM-updated chapter telemetry */}
          <div data-hero-meta className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-m-sky"
              />
              <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-ice sm:text-base">
                {HERO_CONTENT.modelIdentification}
              </p>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted tabular-nums">
              {HERO_CONTENT.modelSubline} ·{" "}
              <span ref={detailCaptionRef}>{initialFrame.detail}</span>
            </p>
          </div>

          {/* Center-Right (md+): Scroll-driven chapter tabs */}
          <div
            data-hero-meta
            role="group"
            aria-label="Scroll-driven hero camera chapters"
            className="hidden items-center gap-6 md:flex"
          >
            {HERO_FRAMES.map((frame, index) => (
              <button
                key={frame.id}
                type="button"
                data-frame-tab={index}
                data-active={index === 0 ? "true" : "false"}
                aria-current={index === 0 ? "step" : undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                onClick={() => handleJumpToFrame(index)}
                className="group relative cursor-pointer py-2 text-left text-muted transition-[colors,transform] duration-200 hover:scale-[1.03] hover:text-titanium data-[active=true]:text-ice"
              >
                <span className="block font-mono text-[10px] tracking-[0.14em] tabular-nums">
                  {frame.code}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em]">
                  {frame.label}
                </span>

                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-[2px] bg-white/10"
                >
                  <span
                    data-frame-progress={index}
                    className="block h-full w-full origin-left bg-m-sky will-change-transform"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
              </button>
            ))}
          </div>

          {/* Right: Minimal scroll indicator */}
          <div className="flex items-center justify-between sm:justify-end">
            <span
              ref={mobileFrameLabelRef}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:hidden"
            >
              Frame {initialFrame.code} / 04 · {initialFrame.label}
            </span>
            <ScrollIndicator />
          </div>
        </div>
      </div>
    </section>
  );
}
