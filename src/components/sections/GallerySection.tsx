"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY_PLATES } from "@/data/m4-content";
import { useAudio } from "@/hooks/useAudio";
import {
  gsap,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/gsap";

export function GallerySection() {
  const { playSfx } = useAudio();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const section = sectionRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      const progressBar = progressBarRef.current;
      if (!section || !stage || !track) return;

      const mm = gsap.matchMedia();

      // Desktop horizontal exhibition rail pinned cleanly via ScrollTrigger
      mm.add(MOTION_MEDIA_QUERIES.desktopMotion, () => {
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - stage.clientWidth);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${Math.max(getScrollDistance(), 600)}`,
            pin: true,
            scrub: 0.9,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        tl.to(
          track,
          {
            x: () => -getScrollDistance(),
            ease: "none",
          },
          0
        );

        if (progressBar) {
          tl.fromTo(
            progressBar,
            { scaleX: 0 },
            { scaleX: 1, ease: "none" },
            0
          );
        }
      });
    },
    { scope: sectionRef }
  );

  const scrollTrackBy = (direction: "prev" | "next") => {
    playSfx("selection");
    const stage = stageRef.current;
    if (!stage) return;
    const step = Math.round(stage.clientWidth * 0.78);
    stage.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden scroll-mt-16 border-t border-hairline bg-obsidian pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-24 lg:pb-12"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-xs tracking-[0.04em] text-muted">
              05 · Archive
            </p>
            <h2
              id="gallery-heading"
              className="font-display text-3xl font-semibold tracking-[-0.03em] leading-[0.98] text-warm sm:text-5xl"
            >
              Details in stillness
            </h2>
          </div>

          <div className="flex items-center justify-between gap-6 sm:justify-end">
            <span className="font-mono text-xs text-muted tabular-nums">
              Plates 01 — 04
            </span>

            {/* Keyboard & touch controls for mobile/tablet native scroll */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                onClick={() => scrollTrackBy("prev")}
                aria-label="Scroll gallery backward"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] border border-hairline bg-elevated text-warm transition-colors hover:border-white/25"
              >
                <ChevronLeft className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                onClick={() => scrollTrackBy("next")}
                aria-label="Scroll gallery forward"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] border border-hairline bg-elevated text-warm transition-colors hover:border-white/25"
              >
                <ChevronRight className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop scrubbed progress hairline */}
        <div className="hidden h-px w-full bg-white/10 lg:block">
          <div
            ref={progressBarRef}
            className="h-full origin-left bg-m-blue-bright will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>

      {/* Horizontal gallery track: touch-scrollable on mobile/tablet, GSAP-translated on desktop */}
      <div
        ref={stageRef}
        className="mt-8 w-full overflow-x-auto lg:mt-10 lg:overflow-hidden"
      >
        <div
          ref={trackRef}
          className="flex w-max snap-x snap-mandatory gap-6 px-5 sm:gap-8 sm:px-8 lg:snap-none lg:gap-12 lg:px-12"
        >
          {GALLERY_PLATES.map((plate, idx) => (
            <figure
              key={plate.id}
              className={`shrink-0 snap-start ${
                idx === GALLERY_PLATES.length - 1
                  ? "w-[86vw] sm:w-[74vw] lg:w-[56vw]"
                  : "w-[84vw] sm:w-[66vw] lg:w-[44vw]"
              }`}
            >
              <div className="relative h-[300px] w-full overflow-hidden rounded-[4px] border border-hairline bg-graphite sm:h-[380px] lg:h-[46vh] lg:min-h-[340px] lg:max-h-[480px]">
                <Image
                  src={plate.imageSrc}
                  alt={plate.imageAlt}
                  fill
                  loading="lazy"
                  quality={88}
                  sizes="(max-width: 640px) 86vw, (max-width: 1023px) 70vw, 55vw"
                  className="object-cover"
                />
              </div>

              <figcaption className="mt-4 border-b border-hairline pb-4">
                <div className="flex items-center gap-3 whitespace-nowrap">
                  <span className="font-mono text-xs text-m-blue-bright tabular-nums">
                    {plate.plateNumber}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {plate.lensNote}
                  </span>
                </div>

                <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-warm sm:text-xl">
                    {plate.title}
                  </h3>
                  <p className="max-w-sm text-xs leading-relaxed text-silver sm:text-right">
                    {plate.caption}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
