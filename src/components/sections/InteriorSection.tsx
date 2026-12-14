"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { INTERIOR_CONTENT } from "@/data/m4-content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAudio } from "@/hooks/useAudio";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/gsap";

const COCKPIT_FOCUS_TRANSFORMS: Record<string, string> = {
  buckets: "scale-100 object-[62%_60%]",
  wheel: "scale-105 object-[35%_52%]",
  display: "scale-105 object-[48%_36%]",
};

export function InteriorSection() {
  const { playSfx } = useAudio();
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string>(
    INTERIOR_CONTENT.details[0].id
  );

  const selectedDetail =
    INTERIOR_CONTENT.details.find((item) => item.id === selectedId) ??
    INTERIOR_CONTENT.details[0];

  useGSAP(
    () => {
      registerGsapPlugins();
      const container = sectionRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
        gsap.from("[data-reveal], [data-interior-reveal]", {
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
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="interior"
      aria-labelledby="interior-heading"
      className="relative scroll-mt-16 border-t border-hairline bg-graphite py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top split header */}
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeader
              id="interior-heading"
              indexLabel={INTERIOR_CONTENT.sectionIndex}
              lines={INTERIOR_CONTENT.headline}
            />
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p
              data-interior-reveal
              className="text-base leading-relaxed text-silver"
            >
              {INTERIOR_CONTENT.lead}
            </p>
          </div>
        </div>

        {/* Unobstructed cockpit photograph + dedicated grounded inspection panel below */}
        <div
          data-interior-reveal
          className="mt-12 overflow-hidden rounded-[4px] border border-hairline bg-obsidian sm:mt-14"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <Image
              src="/images/m4-interior-cockpit.jpg"
              alt="Driver-side interior of the BMW M4 Competition showing M Carbon bucket seats, Alcantara flat-bottom steering wheel with red M paddles, and curved display"
              fill
              loading="lazy"
              quality={90}
              sizes="(max-width: 1440px) 100vw, 1440px"
              className={`object-cover transition-[transform,object-position] duration-700 ease-out motion-reduce:transition-none ${
                COCKPIT_FOCUS_TRANSFORMS[selectedDetail.id] ?? "scale-100"
              }`}
            />
          </div>

          {/* Dedicated readout band (keeps photography 100% clear on mobile & desktop) */}
          <div className="flex flex-col justify-between gap-3 border-t border-hairline bg-obsidian px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div>
              <p className="font-mono text-xs text-m-blue-bright">
                {selectedDetail.index} · {selectedDetail.material}
              </p>
              <h3 className="mt-1 font-display text-lg font-medium tracking-[-0.015em] text-warm sm:text-xl">
                {selectedDetail.title}
              </h3>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-silver sm:text-right">
              {selectedDetail.description}
            </p>
          </div>

          {/* Grounded tactile selection strip */}
          <div
            role="tablist"
            aria-label="Cockpit focus zones"
            className="grid grid-cols-1 divide-y divide-hairline border-t border-hairline bg-elevated sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            {INTERIOR_CONTENT.details.map((detail) => {
              const isActive = detail.id === selectedDetail.id;
              return (
                <button
                  key={detail.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") {
                      playSfx("ui-hover");
                    }
                  }}
                  onClick={() => {
                    if (!isActive) {
                      playSfx("selection");
                      setSelectedId(detail.id);
                    }
                  }}
                  className={`group flex min-h-[68px] cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 sm:px-6 ${
                    isActive
                      ? "bg-surface text-warm"
                      : "text-silver hover:bg-white/[0.02] hover:text-warm"
                  }`}
                >
                  <div>
                    <span
                      className={`block font-mono text-xs ${
                        isActive ? "text-m-blue-bright" : "text-muted"
                      }`}
                    >
                      {detail.index}
                    </span>
                    <span className="mt-0.5 block font-display text-sm font-medium">
                      {detail.title}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-[1px] transition-colors ${
                      isActive ? "bg-m-blue-bright" : "bg-white/15 group-hover:bg-white/35"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
