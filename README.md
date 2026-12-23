# Solar System Explorer

An interactive, offline-ready **3D & 2D Solar System Observatory** rebuilt with **React 19**, **TypeScript (strict)**, **Vite 6**, **Three.js / React Three Fiber**, **custom GLSL shaders**, **Tailwind CSS v4**, and **Zustand**—unifying four legacy demos into one fast, self-contained PWA with zero external CDN dependencies.

## Features & Views

### 1. 3D Solar System
- **All 10 worlds** (Sun, Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune, and Pluto) sharing one unit sphere geometry for minimal GPU memory.
- **Custom GLSL shaders:**
  - Animated solar granulation, limb brightening, and dual-layer `BackSide` Fresnel corona.
  - Earth, Mars, and Neptune atmospheric Fresnel glow.
  - Earth **night-side city lights** procedurally masked strictly onto real land pixels (zero lights in oceans) and pixel-locked to Earth's spin.
  - Procedural **Saturn rings** (C/B/Cassini Division/A/Encke Gap + cylindrical planet shadow) and faint tilted **Uranus icy rings**.
- **Animated Earth cloud layer** & procedural crater/ridge **bump maps** on rocky bodies (`Mercury`, `Earth`, `Mars`, `Pluto`).
- **Major 3D moons** with subtle orbit rings and procedural textures: Earth's **Moon**, Jupiter's **Io, Europa, Ganymede, Callisto**, and Saturn's **Titan**.
- **Colored instanced belts:** Main Asteroid Belt (between Mars and Jupiter) and distant icy Kuiper Belt (beyond Neptune).
- **Full 360° camera freedom** with smooth planet tracking and balanced fill lighting so dark sides remain readable from every angle.

### 2. Earth & Moon 3D
- Focused 3D lunar system featuring Earth's 23.4° axial tilt, drifting clouds, real-continent night city lights, Fresnel atmosphere, 5.1° lunar orbital inclination, bump-mapped cratered Moon texture, and tidal locking.

### 3. 2D Orrery (SVG)
- Crisp resolution-independent SVG solar system preserving accurate real orbital period ratios (`Earth = 30s`), true annular asteroid belt, Pluto's eccentric dashed orbit, Saturn's ring, and upright counter-spinning labels.

### 4. Eclipse Simulation
- Smooth GPU-composited `transform: translate3d(...)` orbital phase & shadow animation using zero-blur radial gradients for locked 60 FPS.

### Observatory Controls & Tools
- **Live "Today's Sky" (J2000 Ephemeris) + Historical Event Presets:** Client-side Newton-Raphson Kepler solver placing all 9 orbiting worlds at real heliocentric longitudes for any date, with one-click presets (*2020 Conjunction*, *Pluto Flyby*, *Pluto Discovery*, *2040 Alignment*).
- **Halley's Comet:** High-eccentricity inclined orbit with a dynamic cyan solar-wind ion tail pointing strictly away from the Sun every frame.
- **Deep-Space Missions Overlay:** Stylized trajectories and markers for **Parker Solar Probe**, **JWST (L2)**, **New Horizons**, **Voyager 1**, and **Voyager 2**.
- **Constellation Dome:** Subtle celestial-sphere star patterns toggleable in `Layers`.
- **Explorer Scale vs. True Proportions** toggle.
- **Guided Tour:** Auto-flies from Sun → Pluto every 5.5 seconds.
- **Your Weight & Age Calculator:** Instant gravity-adjusted weight and orbital-year age inside the planet info card.
- **Compare Worlds Modal:** Side-by-side comparison with proportionally scaled spheres, diameter ratio, gravity, escape velocity, orbital speed, day/year, moons, and temperature.
- **Cosmic Quiz Mode:** Interactive 8-question bilingual quiz with score tracking and direct "Fly to World" links.
- **Photo / Poster Mode (`H`) + PNG Export + Shareable URLs:** Hide all UI overlays, export a clean PNG snapshot, and share deep-links (`?mode=&body=&date=&scale=&lang=`).
- **Ambient Space Audio (Web Audio API):** Opt-in synthesized deep-space chord drone + glassy UI chimes (muted by default, zero audio files).
- **Bilingual UI (`EN / বাংলা`):** Instant English / Bangla switcher across navigation, controls, quiz, modals, and world names.
- **Quick Search (`Ctrl+K`):** Keyboard-navigable command palette to jump to any world, view, or action.
- **Mobile `Worlds` drawer** + collapsible desktop rail.
- **Graphics Quality Presets (`Low / Balanced / High`)** and automatic `prefers-reduced-motion` pause default.
- **Installable PWA:** Custom SVG/PNG brand icons, `manifest.webmanifest`, and offline caching service worker (`sw.js`).

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause simulation |
| `←` / `→` | Step Previous / Next world |
| `Ctrl+K` / `Cmd+K` | Open Quick Search palette |
| `Esc` | Close modal or reset camera view |

## Project Structure

```text
├── public/
│   ├── textures/          # 10 WebP planetary maps (−56.8% vs legacy JPGs)
│   ├── logo.svg           # Vector brand logo & favicon
│   ├── logo-192.png       # PWA icon (192×192)
│   ├── logo-512.png       # PWA icon (512×512)
│   ├── manifest.webmanifest
│   └── sw.js              # Offline cache service worker
├── src/
│   ├── components/        # BrandLogo, CommandPalette, CompareModal, ErrorBoundary, Hud, PlanetCard, PlanetRail
│   ├── data/planets.ts    # Typed physical/orbital data & major moons
│   ├── shaders/           # GLSL: atmosphere, earthNightLights, saturnRings, sunGlow, sunSurface, uranusRings
│   ├── scenes/            # SolarSystem3D, EarthMoon3D, Orrery2D, EclipseView
│   ├── store/             # Zustand simulation state
│   └── utils/             # J2000 ephemeris & offline procedural CanvasTextures
├── tests/solar.test.ts    # 18 unit & invariant tests (Node 22 test runner)
└── .github/workflows/     # CI (test + typecheck + build) & GitHub Pages deploy
```

## Asset Optimization

| Metric | Legacy v1 | Rebuilt v2 | Change |
| --- | ---: | ---: | ---: |
| Texture payload (`10` maps) | `604.4 kB` (JPG) | `260.9 kB` (WebP) | **−56.8%** |
| Space backdrop | `223.7 kB` | `38.8 kB` | **−82.7%** |
| External CDN requests | 5 (incl. EOL jQuery 3.1.1) | **0** | **100% self-contained** |
| App code bundle | `322.8 kB` dev bundle | `~75 kB` raw (`~22 kB` gzip) | Split + tree-shaken |

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

```bash
npm test            # Run 18 unit & invariant tests (Node 22)
npm run typecheck   # Strict TypeScript check
npm run build       # Type-check & Vite production bundle
npm run preview     # Preview built dist/ locally
```

## License

BSD 3-Clause License — see [LICENSE](./LICENSE).
