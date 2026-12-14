# BMW M4 Competition — Asset Manifest

## Media Sourcing & Usage Verification

| Asset Path | Dimensions | Format | Source & Provenance | License / Usage Status | Role |
|---|---|---|---|---|---|
| `public/images/m4-hero-poster.webp` | 1344 × 756 | WebP | Derived locally from Phase 1 `public/images/m4-hero-profile.jpg` via `ffmpeg` (`libwebp` q90) | Project concept showcase asset (verified local) | Hero desktop primary composition & video poster fallback |
| `public/images/m4-hero-mobile.webp` | 900 × 1280 | WebP | Art-directed portrait composite from `public/images/m4-hero-profile.jpg` blended seamlessly into `#07090C` Carbon Black studio background | Project concept showcase asset (verified local) | Hero mobile (`< 640px`) primary vertical composition |
| `public/images/m4-detail-front.webp` | 1152 × 864 | WebP | Derived locally from Phase 1 `public/images/m4-gallery-front.jpg` via `ffmpeg` (`libwebp` q90) | Project concept showcase asset (verified local) | Hero optical frame 02 (LCI headlights & vertical grille close-up) |
| `public/images/m4-detail-rear.webp` | 1152 × 864 | WebP | Derived locally from Phase 1 `public/images/m4-gallery-rear-lights.jpg` via `ffmpeg` (`libwebp` q90) | Project concept showcase asset (verified local) | Hero optical frame 03 (Laser OLED taillight close-up) |
| `public/images/m4-track-motion.webp` | 1344 × 756 | WebP | Derived locally from Phase 1 `public/images/m4-performance-track.jpg` via `ffmpeg` (`libwebp` q90) | Project concept showcase asset (verified local) | Hero optical frame 04 (Wet mountain circuit rear tracking shot) |
| `public/images/m4-hero-profile.jpg` | 1344 × 756 | JPEG | Existing Phase 1 local asset | Project concept showcase asset | OpenGraph metadata & source master |
| `public/images/m4-brand-stance.jpg` | 864 × 1152 | JPEG | Existing Phase 1 local asset | Project concept showcase asset | Section 01 (Brand Introduction) |
| `public/images/m4-design-aero.jpg` | 864 × 1152 | JPEG | Existing Phase 1 local asset | Project concept showcase asset | Section 02 (Design Philosophy) |
| `public/images/m4-performance-track.jpg` | 1344 × 756 | JPEG | Existing Phase 1 local asset | Project concept showcase asset | Section 03 (Performance) |
| `public/images/m4-interior-cockpit.jpg` | 1344 × 756 | JPEG | Existing Phase 1 local asset | Project concept showcase asset | Section 04 (Cockpit) |
| `public/images/m4-gallery-*.jpg` | 1152×864 / 1344×756 | JPEG | Existing Phase 1 local assets (4 plates) | Project concept showcase assets | Section 05 (Exhibition Gallery) |

## Video Footage Audit (`public/videos/`)

An asset discovery audit was conducted before selecting the hero media mode:
1. **Local workspace check**: No `public/videos/` directory or `.mp4`/`.webm` files existed in Phase 1.
2. **Official BMW Group PressClub (`press.bmwgroup.com`, release `T0439061EN`)**: Broadcast B-roll video downloads require registered press/media credentials and are restricted by BMW PressClub editorial-reporting terms rather than general practice-showcase distribution.
3. **Wikimedia Commons (`Category:BMW_M4`, `Category:BMW_M4_(G82)`)**: Zero `.mp4`, `.webm`, or `.ogv` video files available.
4. **Pexels horizontal BMW M4 video audit**: Top 6 landscape results inspected visually (IDs `16532416`, `20281663`, `30764435`, `38172037`, `33866940`, `28927812`) depicted non-M models (G22 4 Series, G20 3 Series), other M sedans (F90 M5, F80 M3), or unrelated highway/drift-pad footage rather than a G82 BMW M4 Competition on a circuit or dark studio.

**Decision**: Following Phase 2 guidelines ("If suitable video footage is unavailable, inspect available image assets and build a visually compelling cinematic image-based hero rather than using a random or broken URL"), the Hero implements a multi-plate cinematic image composition using the cohesive Frozen Dark Grey G82 M4 Competition WebP assets, while keeping the `Hero` component architecturally ready to mount an approved local `/videos/m4-hero.mp4` via `videoSrc` if licensed footage is supplied later.

## Typography Assets (`src/app/fonts/`)

| File | Weight | License | Source |
|---|---|---|---|
| `barlow-condensed-500.woff2` | 500 | SIL Open Font License 1.1 | Google Fonts (`Barlow Condensed`) self-hosted via `next/font/local` |
| `barlow-condensed-600.woff2` | 600 | SIL Open Font License 1.1 | Google Fonts (`Barlow Condensed`) self-hosted via `next/font/local` |
| `barlow-condensed-700.woff2` | 700 | SIL Open Font License 1.1 | Google Fonts (`Barlow Condensed`) self-hosted via `next/font/local` |
| `manrope-400-700.woff2` | 400–700 (variable) | SIL Open Font License 1.1 | Google Fonts (`Manrope`) self-hosted via `next/font/local` |
| `ibm-plex-mono-400.woff2` / `500.woff2` | 400, 500 | SIL Open Font License 1.1 | Existing Phase 1 local font files |
