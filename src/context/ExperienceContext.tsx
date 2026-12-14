"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import {
  gsap,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  ScrollTrigger,
} from "@/lib/gsap";

interface ExperienceContextValue {
  readonly isRevealStarted: boolean;
  readonly isPreloaderDismissed: boolean;
  readonly startReveal: () => void;
  readonly finishPreloader: () => void;
  readonly scrollToTarget: (target: string | number) => void;
}

const ExperienceContext = createContext<ExperienceContextValue>({
  isRevealStarted: false,
  isPreloaderDismissed: false,
  startReveal: () => {},
  finishPreloader: () => {},
  scrollToTarget: () => {},
});

const BMW_EASING = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function ExperienceProvider({ children }: { readonly children: ReactNode }) {
  const [isRevealStarted, setIsRevealStarted] = useState(false);
  const [isPreloaderDismissed, setIsPreloaderDismissed] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  const startReveal = useCallback(() => {
    setIsRevealStarted(true);
  }, []);

  const finishPreloader = useCallback(() => {
    setIsRevealStarted(true);
    setIsPreloaderDismissed(true);
  }, []);

  const scrollToTarget = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    const reduced = window.matchMedia(
      MOTION_MEDIA_QUERIES.reducedMotion
    ).matches;

    let destination: number | HTMLElement = 0;
    let offset = 0;

    if (typeof target === "number") {
      destination = target;
    } else if (target === "#hero" || target === "#top" || target === "#") {
      destination = 0;
    } else if (target.startsWith("#")) {
      const id = target.slice(1);
      const el = document.getElementById(id);
      if (!el) return;

      // For GSAP-pinned sections (e.g. Performance, Gallery), jump to exact pin start
      const pinnedTrigger = ScrollTrigger.getAll().find(
        (st) => st.pin === el || st.trigger === el && Boolean(st.pin)
      );

      if (pinnedTrigger) {
        destination = pinnedTrigger.start;
      } else {
        destination = el;
        offset = -64;
      }
    } else {
      return;
    }

    if (lenis && !reduced) {
      window.requestAnimationFrame(() => {
        lenis.start();
        lenis.scrollTo(destination, {
          offset,
          duration: 1.25,
          easing: BMW_EASING,
          force: true,
        });
      });
      return;
    }

    if (typeof destination === "number") {
      window.scrollTo({
        top: destination,
        behavior: reduced ? "auto" : "smooth",
      });
    } else {
      const top =
        destination.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    }
  }, []);

  // Initialize Lenis synced directly to GSAP ticker (zero double rAF loops)
  useEffect(() => {
    registerGsapPlugins();
    const reducedQuery = window.matchMedia(MOTION_MEDIA_QUERIES.reducedMotion);

    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;
    let bodyObserver: MutationObserver | null = null;

    const syncScrollLock = () => {
      if (!lenis) return;
      const locked = document.body.style.overflow === "hidden";
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const mountLenis = () => {
      if (reducedQuery.matches || lenis) return;

      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.088,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.25,
        prevent: (node) =>
          Boolean(
            node.closest('[role="dialog"], .overflow-y-auto, .overflow-x-auto')
          ),
      });

      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      tickerFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);

      bodyObserver = new MutationObserver(syncScrollLock);
      bodyObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["style"],
      });
      syncScrollLock();
    };

    const destroyLenis = () => {
      if (tickerFn) {
        gsap.ticker.remove(tickerFn);
        tickerFn = null;
      }
      if (bodyObserver) {
        bodyObserver.disconnect();
        bodyObserver = null;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      lenisRef.current = null;
      gsap.ticker.lagSmoothing(500, 33);
    };

    const handleMotionChange = () => {
      if (reducedQuery.matches) {
        destroyLenis();
      } else {
        mountLenis();
      }
    };

    // Intercept all in-page #anchor links cleanly so Footer, Navbar, CTAs stay synchronized
    const handleDocumentAnchorClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      event.preventDefault();
      scrollToTarget(href);
    };

    mountLenis();
    reducedQuery.addEventListener("change", handleMotionChange);
    document.addEventListener("click", handleDocumentAnchorClick);

    return () => {
      reducedQuery.removeEventListener("change", handleMotionChange);
      document.removeEventListener("click", handleDocumentAnchorClick);
      destroyLenis();
    };
  }, [scrollToTarget]);

  const value = useMemo(
    () => ({
      isRevealStarted,
      isPreloaderDismissed,
      startReveal,
      finishPreloader,
      scrollToTarget,
    }),
    [
      isRevealStarted,
      isPreloaderDismissed,
      startReveal,
      finishPreloader,
      scrollToTarget,
    ]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  return useContext(ExperienceContext);
}
