type AnimatedIconName =
  | "move-right"
  | "arrow-up-right"
  | "scroll-down"
  | "gauge";

interface AnimatedIconProps {
  readonly name: AnimatedIconName;
  readonly className?: string;
}

/**
 * Multi-layered vector micro-icons crafted for dark-mode luxury automotive
 * interfaces with kinetic stroke drawing and subtle M accent trails on hover.
 */
export function AnimatedIcon({ name, className = "h-4 w-4" }: AnimatedIconProps) {
  if (name === "move-right") {
    return (
      <svg
        viewBox="0 0 22 20"
        fill="none"
        aria-hidden="true"
        className={`${className} shrink-0 overflow-visible`}
      >
        <path
          d="M2.5 10H17.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
          className="m-icon-stroke-animate transition-transform duration-300 ease-out group-hover:translate-x-0.5"
        />
        <path
          d="M12.5 5.2L17.5 10L12.5 14.8"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
          strokeLinejoin="miter"
          className="transition-transform duration-300 ease-out group-hover:translate-x-1"
        />
        <path
          d="M8.5 6.8L11.5 10L8.5 13.2"
          stroke="#00AEEF"
          strokeWidth="1.3"
          strokeLinecap="square"
          className="m-chevron-trail opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </svg>
    );
  }

  if (name === "arrow-up-right") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className={`${className} shrink-0 overflow-visible`}
      >
        <path
          d="M5 15L14.5 5.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
          className="m-icon-stroke-animate"
        />
        <path
          d="M7.5 5.5H14.5V12.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
          strokeLinejoin="miter"
          className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
        <circle
          cx="5"
          cy="15"
          r="1.4"
          fill="#00AEEF"
          className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </svg>
    );
  }

  if (name === "scroll-down") {
    return (
      <svg
        viewBox="0 0 20 22"
        fill="none"
        aria-hidden="true"
        className={`${className} shrink-0 overflow-visible`}
      >
        <path
          d="M10 3V16.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
          className="m-icon-stroke-animate"
        />
        <path
          d="M5.5 12L10 16.5L14.5 12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
          className="m-scroll-chevron-anim"
        />
        <path
          d="M7 8.5L10 11.5L13 8.5"
          stroke="#00AEEF"
          strokeWidth="1.25"
          strokeLinecap="square"
          className="opacity-50 transition-opacity duration-300 group-hover:opacity-100"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`${className} shrink-0`}
    >
      <path
        d="M3.5 13.5A7 7 0 1 1 16.5 13.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        className="m-icon-stroke-animate"
      />
      <path
        d="M10 10L14 6.5"
        stroke="#00AEEF"
        strokeWidth="1.65"
        strokeLinecap="square"
        className="origin-[10px_10px] transition-transform duration-300 ease-out group-hover:rotate-[22deg]"
      />
      <circle cx="10" cy="10" r="1.3" fill="#E2272E" />
    </svg>
  );
}
