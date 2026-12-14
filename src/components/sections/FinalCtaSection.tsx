"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { FINAL_CTA_CONTENT } from "@/data/m4-content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAudio } from "@/hooks/useAudio";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/gsap";

const FINISH_OPTIONS = [
  {
    id: "frozen-dark-grey",
    name: "Frozen Dark Grey Metallic",
    code: "BMW Individual · U91",
    swatch: "#353941",
    note: "Satin matte metallic finish accentuating every muscular fender plane.",
  },
  {
    id: "isle-of-man-green",
    name: "Isle of Man Green Metallic",
    code: "M Signature · C4G",
    swatch: "#173D32",
    note: "Deep racing emerald tone with fine metallic flake under directional light.",
  },
  {
    id: "black-sapphire",
    name: "Black Sapphire Metallic",
    code: "Monolith · 475",
    swatch: "#121418",
    note: "Liquid obsidian gloss contrast paired with dry-weave carbon elements.",
  },
] as const;

const DRIVETRAIN_MODES = [
  {
    id: "mxdrive",
    label: "Competition M xDrive",
    sprint: "3.5 s",
    weight: "1,850 kg",
    summary: "Rear-biased all-wheel traction with selectable pure 2WD mode.",
  },
  {
    id: "rwd",
    label: "Competition Rear-Wheel Drive",
    sprint: "3.9 s",
    weight: "1,780 kg",
    summary: "Pure rear-axle chassis balance for uncompromised mechanical feedback.",
  },
] as const;

export function FinalCtaSection() {
  const { playSfx } = useAudio();
  const sectionRef = useRef<HTMLElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [dossierOpen, setDossierOpen] = useState(false);
  const [selectedFinish, setSelectedFinish] = useState<string>(
    FINISH_OPTIONS[0].id
  );
  const [selectedDrivetrain, setSelectedDrivetrain] = useState<string>(
    DRIVETRAIN_MODES[0].id
  );

  const currentFinish =
    FINISH_OPTIONS.find((item) => item.id === selectedFinish) ??
    FINISH_OPTIONS[0];
  const currentDrivetrain =
    DRIVETRAIN_MODES.find((item) => item.id === selectedDrivetrain) ??
    DRIVETRAIN_MODES[0];

  useGSAP(
    () => {
      registerGsapPlugins();
      const container = sectionRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
        gsap.from("[data-reveal], [data-cta-reveal]", {
          opacity: 0,
          y: 18,
          duration: 0.7,
          stagger: 0.08,
          ease: MOTION_EASE.editorial,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: container,
            start: "top 80%",
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    if (!dossierOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        playSfx("menu-close");
        setDossierOpen(false);
        openBtnRef.current?.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dossierOpen, playSfx]);

  return (
    <section
      ref={sectionRef}
      id="final-cta"
      aria-labelledby="final-cta-heading"
      className="relative scroll-mt-16 border-t border-hairline bg-graphite py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader
              id="final-cta-heading"
              indexLabel={FINAL_CTA_CONTENT.sectionIndex}
              lines={FINAL_CTA_CONTENT.headline}
              lead={FINAL_CTA_CONTENT.copy}
            />

            <div
              data-cta-reveal
              className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
            >
              <button
                ref={openBtnRef}
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                onClick={() => {
                  playSfx("ui-cta");
                  setDossierOpen(true);
                }}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[4px] bg-warm px-6 text-sm font-medium text-obsidian transition-colors duration-150 hover:bg-silver sm:w-auto"
              >
                <span>{FINAL_CTA_CONTENT.primaryAction}</span>
                <ArrowUpRight
                  className="h-4 w-4 stroke-[1.5]"
                  aria-hidden="true"
                />
              </button>

              <a
                href="#hero"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                onClick={() => playSfx("ui-click")}
                className="inline-flex h-12 w-full items-center justify-center rounded-[4px] border border-white/15 bg-elevated px-6 text-sm font-medium text-warm transition-colors duration-150 hover:border-m-blue-bright sm:w-auto"
              >
                {FINAL_CTA_CONTENT.secondaryAction}
              </a>
            </div>
          </div>

          {/* Grounded technical build summary */}
          <dl
            data-cta-reveal
            className="divide-y divide-hairline border-t border-b border-hairline lg:col-span-4 lg:col-start-9"
          >
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt className="text-xs text-muted">Selected finish</dt>
              <dd className="text-sm font-medium text-warm">
                {currentFinish.name}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt className="text-xs text-muted">Drivetrain</dt>
              <dd className="text-sm font-medium text-warm">
                {currentDrivetrain.label}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt className="text-xs text-muted">0–100 km/h sprint</dt>
              <dd className="font-mono text-sm font-medium text-m-blue-bright tabular-nums">
                {currentDrivetrain.sprint}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Specification Dossier Modal */}
      {dossierOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="spec-dossier-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90 p-4 sm:p-6"
        >
          <div className="relative max-h-[88svh] w-full max-w-2xl overflow-y-auto rounded-[4px] border border-hairline bg-graphite p-5 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <p className="font-mono text-xs text-m-blue-bright">
                  Specification Dossier · G82 LCI
                </p>
                <h3
                  id="spec-dossier-title"
                  className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-warm"
                >
                  BMW M4 Competition
                </h3>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                onClick={() => {
                  playSfx("menu-close");
                  setDossierOpen(false);
                  openBtnRef.current?.focus();
                }}
                aria-label="Close specification dossier"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-hairline bg-elevated text-warm transition-colors hover:border-white/25"
              >
                <X className="h-5 w-5 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>

            {/* Finish selection */}
            <div className="mt-5">
              <p className="text-xs font-medium text-muted">
                01 · Exterior finish
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {FINISH_OPTIONS.map((finish) => {
                  const isActive = finish.id === currentFinish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") {
                          playSfx("ui-hover");
                        }
                      }}
                      onClick={() => {
                        if (!isActive) {
                          playSfx("selection");
                          setSelectedFinish(finish.id);
                        }
                      }}
                      className={`cursor-pointer rounded-[4px] border p-3 text-left transition-colors ${
                        isActive
                          ? "border-m-blue-bright bg-elevated"
                          : "border-hairline bg-obsidian/60 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="h-4 w-4 rounded-[2px] border border-white/25"
                          style={{ backgroundColor: finish.swatch }}
                          aria-hidden="true"
                        />
                        {isActive ? (
                          <Check className="h-4 w-4 stroke-[1.5] text-m-blue-bright" aria-hidden="true" />
                        ) : null}
                      </div>
                      <p className="mt-2.5 text-xs font-medium text-warm">
                        {finish.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        {finish.code}
                      </p>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-silver">{currentFinish.note}</p>
            </div>

            {/* Drivetrain selection */}
            <div className="mt-5 border-t border-hairline pt-5">
              <p className="text-xs font-medium text-muted">
                02 · Drivetrain architecture
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {DRIVETRAIN_MODES.map((mode) => {
                  const isActive = mode.id === currentDrivetrain.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") {
                          playSfx("ui-hover");
                        }
                      }}
                      onClick={() => {
                        if (!isActive) {
                          playSfx("selection");
                          setSelectedDrivetrain(mode.id);
                        }
                      }}
                      className={`cursor-pointer rounded-[4px] border p-3.5 text-left transition-colors ${
                        isActive
                          ? "border-m-blue-bright bg-elevated"
                          : "border-hairline bg-obsidian/60 hover:border-white/25"
                      }`}
                    >
                      <p className="text-sm font-medium text-warm">
                        {mode.label}
                      </p>
                      <p className="mt-1 text-xs text-silver">{mode.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live specification summary */}
            <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-b border-hairline py-4">
              <div>
                <dt className="text-xs text-muted">0–100 km/h</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-warm tabular-nums sm:text-2xl">
                  {currentDrivetrain.sprint}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Curb weight</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-warm tabular-nums sm:text-2xl">
                  {currentDrivetrain.weight}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Torque</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-warm tabular-nums sm:text-2xl">
                  650 Nm
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-xs text-muted">
                Editorial concept showcase preview only.
              </p>
              <button
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                onClick={() => {
                  playSfx("menu-close");
                  setDossierOpen(false);
                  openBtnRef.current?.focus();
                }}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-[4px] bg-warm px-6 text-sm font-medium text-obsidian transition-colors hover:bg-silver"
              >
                Done reviewing
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
