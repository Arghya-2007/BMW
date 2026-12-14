"use client";

import { useRef } from "react";
import Image from "next/image";
import { PERFORMANCE_CONTENT } from "@/data/m4-content";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/gsap";

export function PerformanceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackImageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const section = sectionRef.current;
      const trackImage = trackImageRef.current;
      if (!section || !trackImage) return;

      const mm = gsap.matchMedia();

      // Desktop: Restrained pinned telemetry sequence with scrubbed track motion
      mm.add(MOTION_MEDIA_QUERIES.desktopMotion, () => {
        const rows = gsap.utils.toArray<HTMLElement>("[data-metric-row]", section);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=100%",
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          trackImage,
          { scale: 1.08, xPercent: -1.5 },
          { scale: 1, xPercent: 1.5, ease: "none" },
          0
        );

        rows.forEach((row, index) => {
          const position = index * 0.16;
          tl.fromTo(
            row,
            { opacity: index === 0 ? 1 : 0.68, y: index === 0 ? 0 : 8 },
            { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" },
            position
          );
        });
      });

      // Mobile / Tablet: Clean unpinned staggered reveal
      mm.add(MOTION_MEDIA_QUERIES.mobileMotion, () => {
        gsap.from("[data-metric-row]", {
          opacity: 0,
          y: 16,
          duration: 0.6,
          stagger: 0.08,
          ease: MOTION_EASE.editorial,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-metrics-grid]",
            start: "top 85%",
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="performance"
      aria-labelledby="performance-heading"
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden scroll-mt-16 border-t border-hairline bg-obsidian pt-24 pb-12 sm:py-24 lg:py-20"
    >
      {/* Background rolling motion photograph */}
      <div
        ref={trackImageRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <Image
          src="/images/m4-performance-track.jpg"
          alt="Frozen Dark Grey BMW M4 Competition in high-speed rolling motion across wet twilight circuit asphalt"
          fill
          loading="lazy"
          quality={88}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,7,9,0.92)_0%,rgba(6,7,9,0.62)_35%,rgba(6,7,9,0.68)_70%,rgba(6,7,9,0.96)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,7,9,0.9)_0%,rgba(6,7,9,0.52)_52%,rgba(6,7,9,0.84)_100%)]"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial powertrain narrative */}
          <div className="lg:col-span-5">
            <p className="mb-4 font-mono text-xs tracking-[0.04em] text-muted">
              {PERFORMANCE_CONTENT.sectionIndex}
            </p>

            <h2
              id="performance-heading"
              className="font-display text-4xl font-semibold tracking-[-0.03em] leading-[0.98] text-warm sm:text-5xl lg:text-[3.5rem]"
            >
              {PERFORMANCE_CONTENT.headline.map((line, idx) => (
                <span key={line} className="block">
                  {line}
                  {idx === 0 ? <span className="sr-only"> </span> : null}
                </span>
              ))}
            </h2>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-silver sm:text-base">
              {PERFORMANCE_CONTENT.narrative}
            </p>
          </div>

          {/* Right solid engineering telemetry ledger (no frosted glass, no decorative bars) */}
          <div data-metrics-grid className="lg:col-span-6 lg:col-start-7">
            <div className="divide-y divide-hairline rounded-[4px] border border-hairline bg-obsidian/92 px-5 sm:px-7">
              {PERFORMANCE_CONTENT.metrics.map((metric, idx) => (
                <div
                  key={metric.id}
                  data-metric-row
                  className="py-4 sm:py-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <div>
                      <span
                        className={`font-mono text-xs ${
                          idx === 0 ? "text-m-blue-bright" : "text-muted"
                        }`}
                      >
                        {metric.code}
                      </span>
                      <h3 className="mt-0.5 text-sm font-medium text-silver">
                        {metric.label}
                      </h3>
                    </div>

                    <div className="flex items-baseline gap-2 text-right">
                      <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-warm tabular-nums sm:text-4xl">
                        {metric.value}
                      </span>
                      <span className="font-mono text-xs text-silver">
                        {metric.unit}
                      </span>
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs text-muted">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
