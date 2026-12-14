"use client";

import { useRef, type ReactNode } from "react";
import {
  gsap,
  MOTION_EASE,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/gsap";

interface RevealContainerProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly id?: string;
  readonly ariaLabelledBy?: string;
}

export function RevealContainer({
  children,
  className = "",
  id,
  ariaLabelledBy,
}: RevealContainerProps) {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_MEDIA_QUERIES.anyMotion, () => {
        const revealTargets = gsap.utils.toArray<HTMLElement>(
          "[data-reveal]",
          container
        );

        revealTargets.forEach((target, index) => {
          gsap.from(target, {
            opacity: 0,
            y: 22,
            duration: 0.75,
            delay: Math.min(index * 0.04, 0.16),
            ease: MOTION_EASE.editorial,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: target,
              start: "top 88%",
              once: true,
            },
          });
        });
      });

      mm.add(MOTION_MEDIA_QUERIES.desktopMotion, () => {
        const parallaxImages = gsap.utils.toArray<HTMLElement>(
          "[data-parallax]",
          container
        );

        parallaxImages.forEach((media) => {
          gsap.fromTo(
            media,
            { yPercent: -5, scale: 1.06 },
            {
              yPercent: 5,
              scale: 1.06,
              ease: "none",
              scrollTrigger: {
                trigger: media.parentElement ?? media,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={className}
    >
      {children}
    </section>
  );
}
