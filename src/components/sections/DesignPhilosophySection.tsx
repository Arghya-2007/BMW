"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { PHILOSOPHY_CHAPTERS } from "@/data/m4-content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAudio } from "@/hooks/useAudio";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/gsap";

export function DesignPhilosophySection() {
  const { playSfx } = useAudio();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>(PHILOSOPHY_CHAPTERS[0].id);

  const activeChapter =
    PHILOSOPHY_CHAPTERS.find((chapter) => chapter.id === activeId) ??
    PHILOSOPHY_CHAPTERS[0];

  useGSAP(
    () => {
      registerGsapPlugins();
      const container = sectionRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
        gsap.from("[data-reveal], [data-philosophy-reveal]", {
          opacity: 0,
          y: 18,
          duration: 0.7,
          stagger: 0.06,
          ease: MOTION_EASE.editorial,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: container,
            start: "top 82%",
            once: true,
          },
        });
      });

      mm.add(MOTION_MEDIA_QUERIES.desktopMotion, () => {
        gsap.fromTo(
          "[data-philosophy-plate]",
          { yPercent: -4, scale: 1.05 },
          {
            yPercent: 4,
            scale: 1.05,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-philosophy-frame]",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="design-philosophy"
      aria-labelledby="design-philosophy-heading"
      className="relative scroll-mt-16 border-t border-hairline bg-graphite py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left architectural detail plate with grounded solid spec bar underneath */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div
              data-philosophy-reveal
              className="overflow-hidden rounded-[4px] border border-hairline bg-obsidian"
            >
              <div
                data-philosophy-frame
                className="relative aspect-[3/4] w-full overflow-hidden"
              >
                <div data-philosophy-plate className="relative h-full w-full">
                  <Image
                    src="/images/m4-design-aero.jpg"
                    alt="Exposed dry-weave CFRP carbon roof, aerodynamic M mirror cap, and side fender gill of the BMW M4 Competition"
                    fill
                    loading="lazy"
                    quality={88}
                    sizes="(max-width: 1023px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Grounded non-overlapping specification footer */}
              <div className="border-t border-hairline bg-elevated px-5 py-4">
                <p className="font-mono text-xs text-m-blue-bright">
                  {activeChapter.index} · {activeChapter.subtitle}
                </p>
                <p className="mt-1 text-sm font-medium text-warm">
                  {activeChapter.specification}
                </p>
              </div>
            </div>
          </div>

          {/* Right editorial narrative + interactive chapter selection */}
          <div className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7">
            <SectionHeader
              id="design-philosophy-heading"
              indexLabel="02 · Aerodynamics"
              lines={["Aerodynamic", "discipline"]}
              lead="Every surface tension on the G82 body answers thermal and downforce equations first, carving a silhouette of unmistakable intent."
            />

            <div
              data-philosophy-reveal
              role="tablist"
              aria-label="Design Philosophy Chapters"
              className="mt-10 divide-y divide-hairline border-t border-b border-hairline"
            >
              {PHILOSOPHY_CHAPTERS.map((chapter) => {
                const isSelected = chapter.id === activeChapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    id={`tab-${chapter.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${chapter.id}`}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") {
                        playSfx("ui-hover");
                      }
                    }}
                    onClick={() => {
                      if (!isSelected) {
                        playSfx("selection");
                        setActiveId(chapter.id);
                      }
                    }}
                    className={`group w-full cursor-pointer border-l-2 py-5 pl-5 pr-3 text-left transition-colors duration-150 ${
                      isSelected
                        ? "border-l-m-blue-bright bg-elevated"
                        : "border-l-transparent hover:border-l-white/25 hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isSelected ? "text-m-blue-bright" : "text-muted"
                          }`}
                        >
                          {chapter.index}
                        </span>
                        <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-warm sm:text-xl">
                          {chapter.title}
                        </h3>
                      </div>

                      <span className="text-xs text-muted">
                        {isSelected ? "Selected" : "View"}
                      </span>
                    </div>

                    <div
                      id={`panel-${chapter.id}`}
                      role="tabpanel"
                      aria-labelledby={`tab-${chapter.id}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ${
                        isSelected
                          ? "mt-3 grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-lg text-sm leading-relaxed text-silver">
                          {chapter.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
