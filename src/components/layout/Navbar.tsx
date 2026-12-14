"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Menu } from "lucide-react";
import { PRIMARY_NAV_LINKS } from "@/data/m4-content";
import { useExperience } from "@/context/ExperienceContext";
import { BrandMark } from "@/components/ui/BrandMark";
import { MButton } from "@/components/ui/MButton";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { SoundToggle } from "@/components/audio/SoundToggle";
import { AudioSettings } from "@/components/audio/AudioSettings";
import { useAudio } from "@/hooks/useAudio";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  MOTION_TIMING,
  registerGsapPlugins,
  ScrollTrigger,
  useGSAP,
} from "@/lib/gsap";

const SECTION_NAV_MAP: ReadonlyArray<{ id: string; navId: string | null }> = [
  { id: "hero", navId: null },
  { id: "brand-introduction", navId: "brand-introduction" },
  { id: "design-philosophy", navId: "design-philosophy" },
  { id: "performance", navId: "performance" },
  { id: "interior", navId: "performance" },
  { id: "gallery", navId: "gallery" },
  { id: "final-cta", navId: "gallery" },
];

export function Navbar() {
  const { isRevealStarted } = useExperience();
  const { playSfx } = useAudio();
  const headerRef = useRef<HTMLElement>(null);
  const navShellRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const desktopSoundWrapRef = useRef<HTMLDivElement>(null);
  const settingsTriggerRef = useRef<HTMLButtonElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const navIndicatorRef = useRef<HTMLSpanElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const scrollProgressRef = useRef<HTMLDivElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [popoverRightPx, setPopoverRightPx] = useState<number>(16);

  // Stage 02: Coordinated navigation reveal synchronized with Preloader aperture expansion
  useGSAP(
    () => {
      registerGsapPlugins();
      const mm = gsap.matchMedia();

      if (!isRevealStarted) {
        mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
          gsap.set(
            "[data-nav-brand], [data-nav-link], [data-nav-audio], [data-nav-cta]",
            {
              opacity: 0,
              y: -10,
            }
          );
        });
        return;
      }

      mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
        const navTl = gsap.timeline({ delay: 0.1 });

        navTl
          .to("[data-nav-brand]", {
            opacity: 1,
            y: 0,
            duration: MOTION_TIMING.navReveal,
            ease: MOTION_EASE.editorial,
            clearProps: "transform,opacity",
          })
          .to(
            "[data-nav-link]",
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.055,
              ease: MOTION_EASE.editorial,
              clearProps: "transform,opacity",
            },
            0.08
          )
          .to(
            "[data-nav-audio]",
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: MOTION_EASE.editorial,
              clearProps: "transform,opacity",
            },
            0.14
          )
          .to(
            "[data-nav-cta]",
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: MOTION_EASE.editorial,
              clearProps: "transform,opacity",
            },
            0.18
          );
      });

      mm.add(MOTION_MEDIA_QUERIES.reducedMotion, () => {
        gsap.set(
          "[data-nav-brand], [data-nav-link], [data-nav-audio], [data-nav-cta]",
          {
            clearProps: "all",
            opacity: 1,
          }
        );
      });
    },
    { scope: headerRef, dependencies: [isRevealStarted] }
  );

  // BMW M tri-color scroll progress bar + scroll-velocity SVG liquid glass distortion
  useGSAP(
    () => {
      registerGsapPlugins();
      const bar = scrollProgressRef.current;
      const disp = displacementRef.current;
      if (!bar) return;

      const mm = gsap.matchMedia();

      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            refreshPriority: -10,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (!disp) return;
              const vel = Math.min(Math.abs(self.getVelocity()), 2600);
              const targetScale = vel > 60 ? 2 + (vel / 2600) * 14 : 2;
              gsap.to(disp, {
                attr: { scale: targetScale.toFixed(1) },
                duration: 0.35,
                ease: "power2.out",
                overwrite: "auto",
              });
            },
          },
        }
      );

      mm.add(MOTION_MEDIA_QUERIES.reducedMotion, () => {
        if (disp) gsap.set(disp, { attr: { scale: 0 } });
      });
    },
    { scope: headerRef }
  );

  // Sliding liquid glass capsule highlight tracking active or hovered link
  useEffect(() => {
    const list = navListRef.current;
    const indicator = navIndicatorRef.current;
    if (!list || !indicator) return;

    const targetId = hoveredNavId ?? activeSectionId;
    if (!targetId) {
      gsap.to(indicator, {
        opacity: 0,
        scale: 0.92,
        duration: 0.24,
        ease: "power2.out",
      });
      return;
    }

    const targetLink = list.querySelector<HTMLElement>(
      `[data-nav-target="${targetId}"]`
    );
    if (!targetLink) return;

    const listRect = list.getBoundingClientRect();
    const itemRect = targetLink.getBoundingClientRect();
    const x = itemRect.left - listRect.left;

    gsap.to(indicator, {
      x,
      width: itemRect.width,
      opacity: 1,
      scale: 1,
      duration: 0.42,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, [activeSectionId, hoveredNavId, isScrolled]);

  // Pin-aware accurate active section tracking synchronized with ScrollTrigger refresh
  useEffect(() => {
    registerGsapPlugins();

    interface SectionSpan {
      start: number;
      navId: string | null;
    }

    let spans: SectionSpan[] = [];

    const measureSpans = () => {
      const nextSpans: SectionSpan[] = [];
      SECTION_NAV_MAP.forEach(({ id, navId }) => {
        const el = document.getElementById(id);
        if (!el) return;
        const container = el.parentElement?.classList.contains("pin-spacer")
          ? el.parentElement
          : el;
        const rect = container.getBoundingClientRect();
        nextSpans.push({
          start: rect.top + window.scrollY,
          navId,
        });
      });
      spans = nextSpans;
    };

    const syncNavState = () => {
      const y = window.scrollY;
      const nextScrolled = y > 36;
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      if (spans.length === 0) measureSpans();

      const probeY = y + window.innerHeight * 0.38;
      let matchedNav: string | null = null;

      for (let i = spans.length - 1; i >= 0; i -= 1) {
        if (probeY >= spans[i].start) {
          matchedNav = spans[i].navId;
          break;
        }
      }

      setActiveSectionId((prev) => (prev === matchedNav ? prev : matchedNav));
    };

    const handleRefresh = () => {
      measureSpans();
      syncNavState();
    };

    const rafId = window.requestAnimationFrame(handleRefresh);
    ScrollTrigger.addEventListener("refresh", handleRefresh);
    window.addEventListener("scroll", syncNavState, { passive: true });
    window.addEventListener("resize", handleRefresh, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      ScrollTrigger.removeEventListener("refresh", handleRefresh);
      window.removeEventListener("scroll", syncNavState);
      window.removeEventListener("resize", handleRefresh);
    };
  }, []);

  const handlePillPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const pill = pillRef.current;
    const sheen = sheenRef.current;
    if (!pill || !sheen) return;
    const rect = pill.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    sheen.style.opacity = "1";
    sheen.style.background = `radial-gradient(210px circle at ${x}px ${y}px, rgba(255,255,255,0.12), rgba(0,174,239,0.06) 44%, transparent 72%)`;
  };

  const handlePillPointerLeave = () => {
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  };

  const handleOpenMenu = useCallback(() => {
    setSettingsOpen(false);
    setMenuMounted(true);
    setMenuOpen(true);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const handleMenuExited = useCallback(() => {
    setMenuMounted(false);
  }, []);

  const syncPopoverAnchor = useCallback(() => {
    const shell = navShellRef.current;
    const wrap = desktopSoundWrapRef.current;
    if (!shell || !wrap) return;
    const shellRect = shell.getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    if (wrapRect.width === 0) return;
    setPopoverRightPx(Math.max(12, Math.round(shellRect.right - wrapRect.right)));
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;
    syncPopoverAnchor();
    const timer = window.setTimeout(syncPopoverAnchor, 320);
    window.addEventListener("resize", syncPopoverAnchor, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", syncPopoverAnchor);
    };
  }, [settingsOpen, isScrolled, syncPopoverAnchor]);

  const handleToggleSettings = useCallback(() => {
    syncPopoverAnchor();
    setSettingsOpen((prev) => !prev);
  }, [syncPopoverAnchor]);

  return (
    <>
      {/* SVG liquid distortion displacement filter applied strictly to glass backdrop sheen */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed h-0 w-0 opacity-0"
      >
        <defs>
          <filter
            id="bmw-liquid-glass"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.028"
              numOctaves="2"
              seed="4"
              result="liquidNoise"
            />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="liquidNoise"
              scale="2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <header
        ref={headerRef}
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled ? "px-3 pt-3 sm:px-6 sm:pt-3.5" : "px-0 pt-0"
        }`}
      >
        <div
          ref={navShellRef}
          className={`relative mx-auto transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled ? "max-w-[1120px]" : "max-w-[1440px]"
          }`}
        >
        <div
          ref={pillRef}
          onPointerMove={handlePillPointerMove}
          onPointerLeave={handlePillPointerLeave}
          className={`pointer-events-auto relative mx-auto overflow-hidden transition-[height,border-radius,background-color,border-color,box-shadow,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? "h-14 rounded-full border border-white/15 bg-graphite/55 px-4 shadow-[0_18px_48px_rgba(7,9,12,0.7),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl sm:px-6"
              : "h-20 rounded-none border border-transparent bg-gradient-to-b from-carbon/78 via-carbon/32 to-transparent px-5 sm:px-8 lg:px-12"
          }`}
        >
          {/* Distorted liquid-glass inner surface (never affects crisp text layer above) */}
          <div
            aria-hidden="true"
            style={isScrolled ? { filter: "url(#bmw-liquid-glass)" } : undefined}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
              isScrolled
                ? "rounded-full bg-[linear-gradient(125deg,rgba(255,255,255,0.08)_0%,rgba(17,22,29,0.28)_48%,rgba(0,174,239,0.07)_100%)] opacity-100"
                : "opacity-0"
            }`}
          />

          {/* Interactive cursor specular glass reflection inside pill */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300"
          />

          <div className="relative z-10 flex h-full items-center justify-between gap-4">
            {/* LEFT: Minimal BMW M text identifier + 3-color accent */}
            <div data-nav-brand className="shrink-0">
              <BrandMark showSeriesLabel={!isScrolled} />
            </div>

            {/* CENTER: Floating glass nav links with sliding capsule indicator */}
            <nav aria-label="Primary sections" className="hidden lg:block">
              <ul
                ref={navListRef}
                onMouseLeave={() => setHoveredNavId(null)}
                className="relative flex items-center gap-2"
              >
                {/* Sliding liquid-glass pill highlight behind active/hovered link */}
                <span
                  ref={navIndicatorRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-0 h-8 -translate-y-1/2 rounded-full border border-white/15 bg-white/[0.08] opacity-0 backdrop-blur-md"
                />

                {PRIMARY_NAV_LINKS.map((item) => {
                  const isActive = item.sectionId === activeSectionId;
                  return (
                    <li key={item.href} data-nav-link>
                      <a
                        href={item.href}
                        data-nav-target={item.sectionId}
                        onPointerEnter={(event) => {
                          if (event.pointerType === "mouse") {
                            playSfx("ui-hover");
                          }
                        }}
                        onClick={() => playSfx("ui-click")}
                        onMouseEnter={() =>
                          setHoveredNavId(item.sectionId ?? null)
                        }
                        onFocus={() => setHoveredNavId(item.sectionId ?? null)}
                        onBlur={() => setHoveredNavId(null)}
                        aria-current={isActive ? "location" : undefined}
                        className={`group relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.17em] transition-[colors,transform] duration-200 hover:scale-[1.03] ${
                          isActive ? "text-ice" : "text-titanium hover:text-ice"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full bg-m-sky transition-all duration-300 ${
                            isActive
                              ? "scale-100 opacity-100"
                              : "scale-50 opacity-0"
                          }`}
                        />
                        <span>{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* RIGHT: Sound control immediately before Explore + Mobile menu trigger */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div ref={desktopSoundWrapRef} className="inline-flex">
                <SoundToggle
                  compactOnMobile
                  hideSettingsOnMobile
                  pill={isScrolled}
                  dataAttr="nav-audio"
                  settingsOpen={settingsOpen}
                  onToggleSettings={handleToggleSettings}
                  settingsTriggerRef={settingsTriggerRef}
                  settingsControlsId="audio-settings-popover"
                />
              </div>

              <MButton
                href="#final-cta"
                variant="secondary"
                size="sm"
                icon="gauge"
                pill={isScrolled}
                dataAttr="nav-cta"
                soundRole="cta"
                className="hidden sm:inline-flex"
              >
                Explore
              </MButton>

              <button
                ref={toggleBtnRef}
                type="button"
                onClick={handleOpenMenu}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    playSfx("ui-hover");
                  }
                }}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label="Open navigation menu"
                className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 bg-carbon/65 text-ice backdrop-blur-sm transition-all duration-300 hover:border-m-sky hover:bg-slate lg:hidden ${
                  isScrolled ? "rounded-full" : "rounded-[4px]"
                }`}
              >
                <Menu className="h-5 w-5 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Full-width BMW M tri-color scroll progress bar contoured inside pill bottom edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.06]"
          >
            <div
              ref={scrollProgressRef}
              className="m-tri-hairline h-full w-full origin-left will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        {/* Audio settings popover anchored below pill (never clipped by overflow-hidden) */}
        <AudioSettings
          id="audio-settings-popover"
          isOpen={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          triggerRef={settingsTriggerRef}
          anchorRightPx={popoverRightPx}
        />
        </div>
      </header>

      {menuMounted ? (
        <MobileMenu
          isOpen={menuOpen}
          onClose={handleCloseMenu}
          onExited={handleMenuExited}
          returnFocusRef={toggleBtnRef}
          activeSectionId={activeSectionId}
        />
      ) : null}
    </>
  );
}
