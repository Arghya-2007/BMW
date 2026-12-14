export interface NavLinkItem {
  readonly label: string;
  readonly href: string;
  readonly sectionId?: string;
}

export interface HeroVisualFrame {
  readonly id: string;
  readonly code: string;
  readonly label: string;
  readonly detail: string;
  readonly eyebrow: string;
  readonly headlineLines: readonly string[];
  readonly supportingCopy: string;
  readonly desktopSrc: string;
  readonly mobileSrc: string;
  readonly alt: string;
}

export interface PhilosophyChapter {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly specification: string;
}

export interface TelemetryMetric {
  readonly id: string;
  readonly code: string;
  readonly label: string;
  readonly value: string;
  readonly unit: string;
  readonly detail: string;
}

export interface CockpitDetail {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly material: string;
  readonly description: string;
}

export interface GalleryPlate {
  readonly id: string;
  readonly plateNumber: string;
  readonly title: string;
  readonly lensNote: string;
  readonly caption: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

export const SITE_META = {
  brand: "BMW M",
  series: "M4 Competition",
  campaignTitle: "The Art of Performance",
  chassisCode: "G82 LCI · S58B30T0",
  disclaimer:
    "Independent editorial design and frontend engineering study. Not an official BMW website. All visual assets are concept photography created for portfolio demonstration.",
} as const;

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { label: "M MODELS", href: "#brand-introduction", sectionId: "brand-introduction" },
  { label: "MOTORSPORT", href: "#design-philosophy", sectionId: "design-philosophy" },
  { label: "M PERFORMANCE", href: "#performance", sectionId: "performance" },
  { label: "DISCOVER", href: "#gallery", sectionId: "gallery" },
];

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "Philosophy", href: "#brand-introduction" },
  { label: "Aerodynamics", href: "#design-philosophy" },
  { label: "Performance", href: "#performance" },
  { label: "Cockpit", href: "#interior" },
  { label: "Gallery", href: "#gallery" },
];

export const HERO_FRAMES: readonly HeroVisualFrame[] = [
  {
    id: "stance",
    code: "01",
    label: "STUDIO STANCE",
    detail: "Front 3/4 · Frozen Dark Grey",
    eyebrow: "BMW M / PERFORMANCE DIVISION",
    headlineLines: ["THE ART", "OF PERFORMANCE."],
    supportingCopy:
      "Born from motorsport. Engineered for the road. Designed to move beyond limits.",
    desktopSrc: "/images/m4-hero-poster.webp",
    mobileSrc: "/images/m4-hero-mobile.webp",
    alt: "Frozen Dark Grey Metallic BMW M4 Competition Coupé angled in Carbon Black studio architecture",
  },
  {
    id: "optics",
    code: "02",
    label: "FRONT OPTICS",
    detail: "LCI LED & Vertical Kidney",
    eyebrow: "02 / ADAPTIVE LED & VERTICAL INTAKE",
    headlineLines: ["SCULPTED", "FOR DOWNFORCE."],
    supportingCopy:
      "Angular daytime blades and frameless double bars channel high-pressure cooling air straight to the S58 core.",
    desktopSrc: "/images/m4-detail-front.webp",
    mobileSrc: "/images/m4-detail-front.webp",
    alt: "Close-up of BMW M4 Competition angular LCI headlights, vertical kidney grille, and carbon splitter",
  },
  {
    id: "laser",
    code: "03",
    label: "LASER TAIL",
    detail: "3D OLED Light Signature",
    eyebrow: "03 / THREE-DIMENSIONAL OLED SIGNATURE",
    headlineLines: ["PRECISION", "IN EVERY LINE."],
    supportingCopy:
      "Layered light-fiber laser blades suspend three-dimensional luminance across flared haunches and dry carbon.",
    desktopSrc: "/images/m4-detail-rear.webp",
    mobileSrc: "/images/m4-detail-rear.webp",
    alt: "Close-up of BMW M4 Competition three-dimensional Laser OLED rear taillight signature",
  },
  {
    id: "circuit",
    code: "04",
    label: "CIRCUIT LINE",
    detail: "Wet Circuit Rear Tracking",
    eyebrow: "04 / M xDRIVE · 530 PS · 650 NM",
    headlineLines: ["ENGINEERED", "BEYOND LIMITS."],
    supportingCopy:
      "Closed-deck inline-six authority paired with active M differential composure across wet circuit apexes.",
    desktopSrc: "/images/m4-track-motion.webp",
    mobileSrc: "/images/m4-track-motion.webp",
    alt: "BMW M4 Competition tracking cleanly through a wet mountain circuit corner",
  },
];

export const HERO_CONTENT = {
  eyebrow: "BMW M / PERFORMANCE DIVISION",
  headlineLines: ["THE ART", "OF PERFORMANCE."],
  supportingCopy:
    "Born from motorsport. Engineered for the road. Designed to move beyond limits.",
  modelIdentification: "BMW M4 COMPETITION",
  modelSubline: "G82 LCI · 530 PS · 650 NM",
  primaryCta: {
    label: "EXPLORE THE M RANGE",
    href: "#brand-introduction",
  },
  secondaryCta: {
    label: "DISCOVER THE M4",
    href: "#performance",
  },
  telemetryStrip: [
    { label: "Output", value: "530 PS" },
    { label: "0–100 km/h", value: "3.5 s" },
    { label: "Peak torque", value: "650 Nm" },
  ],
} as const;

export const BRAND_INTRO_CONTENT = {
  sectionIndex: "01 · Manifesto",
  headline: ["Sculpted by", "resistance"],
  lead: "Born on the Nürburgring Nordschleife and refined in stillness. The M4 Competition rejects ornament in favor of aerodynamic necessity.",
  body: "Every flared wheel arch, cooling intake, and carbon-fiber plane exists to manage airflow, shed thermal load, and anchor 530 metric horsepower to tarmac with mechanical composure.",
  highlights: [
    { label: "Chassis architecture", value: "CLAR High-Rigidity Coupé" },
    { label: "Weight distribution", value: "50 : 50 Balanced Axle Bias" },
    { label: "Roof construction", value: "CFRP Carbon-Fiber Composite" },
  ],
} as const;

export const PHILOSOPHY_CHAPTERS: readonly PhilosophyChapter[] = [
  {
    id: "aero",
    index: "01",
    title: "Thermal Flow & Vertical Intakes",
    subtitle: "Function dictating silhouette",
    description:
      "Frameless horizontal double bars channel high-pressure air across dual low-temperature radiators and dedicated transmission oil coolers without parasitic lift.",
    specification: "Optimized high-velocity cooling airflow",
  },
  {
    id: "carbon",
    index: "02",
    title: "CFRP Structural Discipline",
    subtitle: "Mass removed where it counts",
    description:
      "A contoured carbon-fiber-reinforced polymer roof lowers the center of gravity while twin longitudinal fins guide laminar airflow cleanly toward the rear lip.",
    specification: "−6.5 kg roof mass · lower center of gravity",
  },
  {
    id: "stance",
    index: "03",
    title: "Widened Track & Haunch Geometry",
    subtitle: "Equilibrium at rest",
    description:
      "Staggered 19-inch front and 20-inch rear forged alloys sit flush inside deeply drawn quarter panels, communicating lateral grip at a standstill.",
    specification: "1,617 mm front / 1,605 mm rear track",
  },
];

export const PERFORMANCE_CONTENT = {
  sectionIndex: "03 · Powertrain",
  headline: ["Linear force,", "instant response"],
  narrative:
    "At the core of the G82 chassis sits the closed-deck S58 3.0-liter inline-six—forged steel crankshaft, twin mono-scroll turbochargers, and a 7,200 rpm redline tuned for sustained mid-range authority.",
  metrics: [
    {
      id: "power",
      code: "S58B30T0",
      label: "Peak output",
      value: "530",
      unit: "PS · 523 hp",
      detail: "Delivered at 6,250 rpm with twin-turbo precision",
    },
    {
      id: "sprint",
      code: "M xDrive",
      label: "0–100 km/h sprint",
      value: "3.5",
      unit: "seconds",
      detail: "Rear-biased active M differential with selectable 2WD mode",
    },
    {
      id: "torque",
      code: "Plateau",
      label: "Maximum torque",
      value: "650",
      unit: "Nm",
      detail: "Sustained across 2,750 to 5,730 rpm without hesitation",
    },
    {
      id: "velocity",
      code: "Vmax",
      label: "M Driver's top speed",
      value: "290",
      unit: "km/h",
      detail: "Electronically governed with Adaptive M Suspension",
    },
  ] satisfies readonly TelemetryMetric[],
} as const;

export const INTERIOR_CONTENT = {
  sectionIndex: "04 · Driver environment",
  headline: ["The cockpit", "as instrument"],
  lead: "Uncluttered focus. Merino leather, dry-matte carbon fiber, and a driver-angled curved display keep critical telemetry inside your natural sightline.",
  details: [
    {
      id: "buckets",
      index: "Zone A",
      title: "M Carbon Bucket Seats",
      material: "CFRP shell · Illuminated M4 insignia",
      description:
        "9.6 kg lighter than standard sport seating, sculpted with deep lateral bolsters and pass-through harness geometry.",
    },
    {
      id: "wheel",
      index: "Zone B",
      title: "Flat-Bottom M Steering Wheel",
      material: "Alcantara rim · Red M1 / M2 paddles",
      description:
        "Immediate thumb access to two pre-configured chassis, damper, steering, and DSC profiles on demand.",
    },
    {
      id: "display",
      index: "Zone C",
      title: "BMW Curved Display & M View",
      material: "12.3″ cluster · 14.9″ control surface",
      description:
        "Dedicated M Track mode strips ambient readouts down to shift lights, tire temperatures, and boost pressure.",
    },
  ] satisfies readonly CockpitDetail[],
} as const;

export const GALLERY_PLATES: readonly GalleryPlate[] = [
  {
    id: "plate-01",
    plateNumber: "Plate 01",
    title: "Forged Alloy & Ceramic Bite",
    lensNote: "85 mm · f/2.0",
    caption:
      "Staggered M forged double-spoke wheel architecture housing six-piston anodized M calipers and cross-drilled compound discs.",
    imageSrc: "/images/m4-gallery-wheel.jpg",
    imageAlt:
      "Close-up dark studio view of forged BMW M4 Competition alloy wheel and performance brake caliper",
  },
  {
    id: "plate-02",
    plateNumber: "Plate 02",
    title: "Chiaroscuro Front Architecture",
    lensNote: "50 mm · f/2.8",
    caption:
      "Angular daytime light blades frame deep vertical cooling ducts engineered for sustained track thermal stability.",
    imageSrc: "/images/m4-gallery-front.jpg",
    imageAlt:
      "Dramatic low front fascia view of dark matte BMW M4 Competition grille and illuminated headlights",
  },
  {
    id: "plate-03",
    plateNumber: "Plate 03",
    title: "Laser OLED Rear Signature",
    lensNote: "70 mm · f/2.2",
    caption:
      "Layered light-fiber laser blades suspend three-dimensional luminance across the sculpted rear haunch.",
    imageSrc: "/images/m4-gallery-rear-lights.jpg",
    imageAlt:
      "Rear taillight signature glowing subtly on dark matte BMW M4 Competition in studio mist",
  },
  {
    id: "plate-04",
    plateNumber: "Plate 04",
    title: "Monolith Coupé Silhouette",
    lensNote: "35 mm · f/4.0",
    caption:
      "Long hood, set-back greenhouse, and short rear overhang distilled into rear-drive proportion.",
    imageSrc: "/images/m4-gallery-silhouette.jpg",
    imageAlt:
      "Side profile silhouette of Frozen Dark Grey BMW M4 Competition parked beside brutalist dark concrete",
  },
];

export const FINAL_CTA_CONTENT = {
  sectionIndex: "06 · Private specification",
  headline: ["Command", "the line"],
  copy: "Review individual M xDrive specifications, Frozen exterior finishes, and track-calibrated engineering packages.",
  primaryAction: "Configure specification",
  secondaryAction: "Return to top",
} as const;
