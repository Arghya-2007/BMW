# BMW M4 Competition — Audio Asset Credits & Licensing

All interactive sound effect assets in `public/audio/sfx/` are derived from verified **CC0 1.0 Universal (Public Domain Dedication)** source packs, sculpted and mastered locally at **48 kHz / 24-bit stereo** PCM WAV before encoding to web-ready MP3 via `ffmpeg` (`libmp3lame`). The ambient background track `public/audio/ambience/m-ambient.mp3` was supplied directly in the project workspace (`title: "The Art of Performance"`, `artist: "NebulaHippodrome10"`, 48 kHz stereo MP3).

No commercial BMW soundtracks or YouTube extractions were made by this implementation.

## Verified Source Assets & Packs

| Pack / Work | Author | Source / Provenance | License | License URL |
|---|---|---|---|---|
| **m-ambient.mp3 ("The Art of Performance")** | `NebulaHippodrome10` (per embedded file metadata) | Workspace-supplied local file (`public/audio/ambience/m-ambient.mp3`) | User-supplied workspace asset (verify distribution rights before commercial publication) | — |
| **Interface Sounds (1.0)** | Kenney Vleugels (`Kenney.nl`) | https://kenney.nl/assets/interface-sounds | CC0 1.0 Universal | https://creativecommons.org/publicdomain/zero/1.0/ |
| **UI Audio (UI SFX Set)** | Kenney Vleugels (`Kenney.nl`) | https://kenney.nl/assets/ui-audio | CC0 1.0 Universal | https://creativecommons.org/publicdomain/zero/1.0/ |
| **Sci-Fi Sounds (1.0)** | Kenney Vleugels (`Kenney.nl`) | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 Universal | https://creativecommons.org/publicdomain/zero/1.0/ |
| **Impact Sounds (1.0)** | Kenney Vleugels (`Kenney.nl`) | https://kenney.nl/assets/impact-sounds | CC0 1.0 Universal | https://creativecommons.org/publicdomain/zero/1.0/ |
| **Swishes Sound Pack** | `artisticdude` (OpenGameArt) | https://opengameart.org/content/swishes-sound-pack | CC0 1.0 Universal | https://creativecommons.org/publicdomain/zero/1.0/ |
| **Underwater or Space Engine Rumble** | `gmason` (OpenGameArt) | https://opengameart.org/content/underwater-or-space-engine-rumble | CC0 1.0 Universal | https://creativecommons.org/publicdomain/zero/1.0/ |

## Per-Asset Provenance & Mastering Specification

| Delivered File | Duration | Delivery Format | Master Source | Source Files Used | Notes |
|---|---|---|---|---|---|
| `public/audio/ambience/m-ambient.mp3` | 158.70 s | 48 kHz stereo MP3 (`~135 kbps`, ~2.61 MB) | Workspace file | `public/audio/ambience/m-ambient.mp3` (`artist: NebulaHippodrome10`, `title: The Art of Performance`) | User-supplied atmospheric background loop played seamlessly via dual-voice equal-power crossfade looping. |
| `public/audio/sfx/ui-hover.mp3` | 0.06 s | 48 kHz stereo MP3 (`160 kbps`, ~2.4 KB) | 48 kHz / 24-bit WAV | `tick_001.ogg` (`Kenney Interface Sounds`), `mouseclick1.ogg` (`Kenney UI Audio`) | Tight-cropped attack, band-passed 420–6800 Hz metallic micro-tick with 18 ms natural decay (`-8.0 dBFS` peak). |
| `public/audio/sfx/ui-click.mp3` | 0.12 s | 48 kHz stereo MP3 (`160 kbps`, ~3.3 KB) | 48 kHz / 24-bit WAV | `switch28.ogg` (`Kenney UI Audio`), `impactSoft_medium_000.ogg` (`Kenney Impact Sounds`) | Leading silence removed; tactile mechanical switch transient layered with damped 110–420 Hz chassis body and subtle early reflections (`-4.0 dBFS` peak). |
| `public/audio/sfx/ui-cta.mp3` | 0.32 s | 48 kHz stereo MP3 (`160 kbps`, ~7.5 KB) | 48 kHz / 24-bit WAV | `switch10.ogg` (`Kenney UI Audio`), `impactSoft_heavy_003.ogg` (`Kenney Impact Sounds`), `swish-8.wav` (`artisticdude`) | Precision mechanical latch combined with restrained 95–340 Hz weight and 280–2600 Hz trailing aerodynamic air release (`-3.0 dBFS` peak). |
| `public/audio/sfx/menu-open.mp3` | 0.35 s | 48 kHz stereo MP3 (`160 kbps`, ~8.0 KB) | 48 kHz / 24-bit WAV | `swish-9.wav` (`artisticdude`), `switch11.ogg` (`Kenney UI Audio`) | Time-smoothed aerodynamic glide (`200–2600 Hz`) paired with crisp mechanical aperture release latch (`-4.0 dBFS` peak). |
| `public/audio/sfx/menu-close.mp3` | 0.27 s | 48 kHz stereo MP3 (`160 kbps`, ~6.6 KB) | 48 kHz / 24-bit WAV | `swish-4.wav` (`artisticdude`), `switch28.ogg` (`Kenney UI Audio`), `impactSoft_medium_000.ogg` (`Kenney Impact Sounds`) | Reversed, smoothed inward air seal (`180–2200 Hz`) terminating in a soft-close mechanical detent (`-3.9 dBFS` peak). |
| `public/audio/sfx/transition-sweep.mp3` | 0.86 s | 48 kHz stereo MP3 (`160 kbps`, ~17.9 KB) | 48 kHz / 24-bit WAV | `swish-7.wav` (`artisticdude`), `deep_rumble.ogg` (`gmason`) | Restrained cinematic wind-tunnel air swell (`180–2200 Hz`) anchored by subtle low-frequency resonance (`75–240 Hz`) and studio room decay (`-4.9 dBFS` peak). |
| `public/audio/sfx/selection.mp3` | 0.15 s | 48 kHz stereo MP3 (`160 kbps`, ~4.3 KB) | 48 kHz / 24-bit WAV | `switch11.ogg` (`Kenney UI Audio`), `impactMetal_light_001.ogg` (`Kenney Impact Sounds`), `impactSoft_medium_000.ogg` (`Kenney Impact Sounds`) | Precision selector confirmation combining mechanical switch detent with damped machined-aluminum overtone (`-3.5 dBFS` peak). |
