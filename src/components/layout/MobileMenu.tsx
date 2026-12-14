"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { MoveRight, X } from "lucide-react";
import { PRIMARY_NAV_LINKS, SITE_META } from "@/data/m4-content";
import { BrandMark } from "@/components/ui/BrandMark";
import { MButton } from "@/components/ui/MButton";
import { SoundToggle } from "@/components/audio/SoundToggle";
import { AudioSettings } from "@/components/audio/AudioSettings";
import { useAudio } from "@/hooks/useAudio";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/gsap";

interface MobileMenuProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onExited: () => void;
  readonly returnFocusRef: RefObject<HTMLButtonElement | null>;
  readonly activeSectionId: string | null;
}

export function MobileMenu({
  isOpen,
  onClose,
  onExited,
  returnFocusRef,
  activeSectionId,
}: MobileMenuProps) {
  const { playSfx } = useAudio();
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const mobileSettingsTriggerRef = useRef<HTMLButtonElement>(null);
  const hasOpenedRef = useRef(false);
  const suppressCloseSoundRef = useRef(false);
  const [mobileMixerOpen, setMobileMixerOpen] = useState(false);

  useGSAP(
    () => {
      registerGsapPlugins();
      const overlay = overlayRef.current;
      if (!overlay) return;

      const mm = gsap.matchMedia();

      if (isOpen) {
        hasOpenedRef.current = true;
        suppressCloseSoundRef.current = false;

        mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
          const tl = gsap.timeline({
            onStart: () => {
              playSfx("menu-open");
            },
          });
          tl.fromTo(
            overlay,
            { opacity: 0 },
            { opacity: 1, duration: 0.34, ease: MOTION_EASE.editorial }
          )
            .fromTo(
              "[data-mobile-header]",
              { opacity: 0, y: -12 },
              {
                opacity: 1,
                y: 0,
                duration: 0.38,
                ease: MOTION_EASE.editorial,
                clearProps: "transform,opacity",
              },
              0.08
            )
            .fromTo(
              "[data-mobile-link]",
              { opacity: 0, y: 24 },
              {
                opacity: 1,
                y: 0,
                duration: 0.48,
                stagger: 0.055,
                ease: MOTION_EASE.reveal,
                clearProps: "transform,opacity",
              },
              0.12
            )
            .fromTo(
              "[data-mobile-footer]",
              { opacity: 0, y: 14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.42,
                ease: MOTION_EASE.editorial,
                clearProps: "transform,opacity",
              },
              0.24
            );
        });

        mm.add(MOTION_MEDIA_QUERIES.reducedMotion, () => {
          playSfx("menu-open");
          gsap.set(overlay, { opacity: 1 });
        });
      } else if (hasOpenedRef.current) {
        const finishClose = () => {
          onExited();
          returnFocusRef.current?.focus({ preventScroll: true });
        };

        const shouldPlayClose = !suppressCloseSoundRef.current;
        suppressCloseSoundRef.current = false;

        mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
          gsap.to(overlay, {
            opacity: 0,
            duration: 0.26,
            ease: MOTION_EASE.exit,
            onStart: () => {
              if (shouldPlayClose) {
                playSfx("menu-close");
              }
            },
            onComplete: finishClose,
          });
        });

        mm.add(MOTION_MEDIA_QUERIES.reducedMotion, () => {
          if (shouldPlayClose) {
            playSfx("menu-close");
          }
          gsap.set(overlay, { opacity: 0, onComplete: finishClose });
        });
      }
    },
    { scope: overlayRef, dependencies: [isOpen] }
  );

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && overlayRef.current) {
        const focusable = overlayRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      ref={overlayRef}
      id="mobile-navigation-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="BMW M site navigation"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-graphite/98 px-6 py-5 backdrop-blur-xl lg:hidden"
    >
      {/* Top 3-color motorsport hairline */}
      <div
        aria-hidden="true"
        className="m-tri-hairline absolute inset-x-0 top-0 h-[2px]"
      />

      <div
        data-mobile-header
        className="flex items-center justify-between border-b border-hairline pb-4"
      >
        <BrandMark showSeriesLabel={false} />

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border border-white/15 bg-carbon/80 text-ice transition-colors duration-200 hover:border-m-sky hover:bg-slate"
        >
          <X className="h-5 w-5 stroke-[1.5]" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Mobile sections" className="my-auto py-6">
        <ul className="divide-y divide-hairline border-t border-b border-hairline">
          {PRIMARY_NAV_LINKS.map((item, idx) => {
            const isActive = item.sectionId === activeSectionId;
            return (
              <li key={item.href} data-mobile-link>
                <a
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive ? "location" : undefined}
                  className="group flex items-center justify-between py-4 text-ice transition-colors duration-200 hover:text-m-sky sm:py-5"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-mono text-xs tabular-nums transition-colors ${isActive ? "text-m-sky" : "text-muted group-hover:text-m-sky"
                        }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-display text-3xl font-semibold uppercase tracking-[0.02em] sm:text-4xl">
                      {item.label}
                    </span>
                  </div>

                  <MoveRight
                    className={`h-5 w-5 stroke-[1.5] transition-transform duration-300 ease-out group-hover:translate-x-1 ${isActive ? "text-m-sky" : "text-titanium group-hover:text-m-sky"
                      }`}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div
        data-mobile-footer
        className="flex flex-col gap-3.5 border-t border-hairline pt-5"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Soundscape
          </span>
          <SoundToggle
            settingsOpen={mobileMixerOpen}
            onToggleSettings={() => setMobileMixerOpen((prev) => !prev)}
            settingsTriggerRef={mobileSettingsTriggerRef}
            settingsControlsId="mobile-audio-settings"
          />
        </div>

        {mobileMixerOpen ? (
          <AudioSettings
            variant="inline"
            id="mobile-audio-settings"
          />
        ) : null}

        <MButton
          href="#final-cta"
          onClick={() => {
            suppressCloseSoundRef.current = true;
            onClose();
          }}
          variant="primary"
          size="md"
          icon="arrow-up-right"
          className="w-full"
        >
          Explore the M4 Competition
        </MButton>

        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-muted">
          <span className="font-mono">{SITE_META.chassisCode}</span>
          <span>530 PS · M xDrive</span>
        </div>
      </div>
    </div>
  );
}
