export type ViewMode = '3d' | 'earth-moon' | '2d' | 'eclipse';
export type ScaleMode = 'explorer' | 'true';
export type QualityPreset = 'low' | 'balanced' | 'high';

export interface MoonData {
  id: string;
  name: string;
  radius3D: number;
  orbitRadius3D: number;
  orbitSpeed3D: number;
  color: string;
  inclinationDeg?: number;
  initialAngle: number;
}

export interface CelestialBodyData {
  id: string;
  name: string;
  category: 'Star' | 'Terrestrial' | 'Gas Giant' | 'Ice Giant' | 'Dwarf Planet';
  texture: string;
  color: string;
  distanceAU: number;
  /** Physical diameter in km (used for True-Scale comparisons) */
  diameterKmNum: number;
  /** Surface gravity in m/s² */
  gravityMs2: number;
  /** Escape velocity in km/s */
  escapeVelocityKms: number;
  /** Mean orbital speed in km/s */
  orbitalSpeedKms: number;
  /** Visual orbital eccentricity (0..0.25) */
  eccentricity: number;
  /** Visual radius in Explorer-Scale 3D scene */
  radius3D: number;
  /** Semi-major orbital radius in Explorer-Scale 3D scene */
  orbitRadius3D: number;
  /** Optional orbital inclination in degrees */
  orbitalInclinationDeg?: number;
  /** Real orbital period in Earth days */
  orbitalPeriodDays: number;
  /** Relative angular speed in 3D scene (rad/sec at speed = 1) */
  orbitSpeed3D: number;
  /** Axial spin speed in 3D scene (negative = retrograde) */
  rotationSpeed3D: number;
  /** Axial tilt in degrees */
  axialTiltDeg: number;
  /** Default initial angle (rad) curated for clean framing */
  initialAngle: number;
  /** Major moons rendered in 3D around the parent planet */
  majorMoons?: MoonData[];
  /** Optional rings config (Saturn & Uranus) */
  rings?: {
    innerRadius: number;
    outerRadius: number;
    style: 'saturn' | 'uranus';
  };
  /** Optional atmosphere Fresnel glow */
  atmosphereColor?: string;
  /** Visual settings for 2D SVG orrery */
  orrery: {
    orbitRadius: number;
    bodyRadius: number;
    offsetX?: number;
    offsetY?: number;
  };
  facts: {
    diameterKm: string;
    distanceFromSun: string;
    dayLength: string;
    yearLength: string;
    moons: string;
    temperature: string;
    summary: string;
  };
}

export const SUN_DATA: CelestialBodyData = {
  id: 'sun',
  name: 'Sun',
  category: 'Star',
  texture: './textures/sun.webp',
  color: '#fbbf24',
  distanceAU: 0,
  diameterKmNum: 1_392_700,
  gravityMs2: 274.0,
  escapeVelocityKms: 617.7,
  orbitalSpeedKms: 220,
  eccentricity: 0,
  radius3D: 6.8,
  orbitRadius3D: 0,
  orbitalPeriodDays: 0,
  orbitSpeed3D: 0,
  rotationSpeed3D: 0.08,
  axialTiltDeg: 7.25,
  initialAngle: 0,
  orrery: { orbitRadius: 0, bodyRadius: 22 },
  facts: {
    diameterKm: '1,392,700 km',
    distanceFromSun: '0 km (Center)',
    dayLength: '25.4 Earth days',
    yearLength: '~230M yrs (galactic)',
    moons: '8 planets',
    temperature: '5,500 °C (surface)',
    summary:
      'A G-type main-sequence star holding 99.86% of the Solar System’s mass, anchoring every planet, belt, and comet through gravity.',
  },
};

export const PLANETS_DATA: CelestialBodyData[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    category: 'Terrestrial',
    texture: './textures/mercury.webp',
    color: '#b0a698',
    distanceAU: 0.39,
    diameterKmNum: 4_879,
    gravityMs2: 3.7,
    escapeVelocityKms: 4.25,
    orbitalSpeedKms: 47.4,
    eccentricity: 0.14,
    radius3D: 0.95,
    orbitRadius3D: 12,
    orbitalInclinationDeg: 3.2,
    orbitalPeriodDays: 87.97,
    orbitSpeed3D: 0.62,
    rotationSpeed3D: 0.14,
    axialTiltDeg: 0.03,
    initialAngle: 2.35,
    orrery: { orbitRadius: 38, bodyRadius: 3.2 },
    facts: {
      diameterKm: '4,879 km',
      distanceFromSun: '57.9M km (0.39 AU)',
      dayLength: '58.6 Earth days',
      yearLength: '88 Earth days',
      moons: '0',
      temperature: '-180 °C to 430 °C',
      summary:
        'The smallest and innermost planet, with a heavily cratered silicate crust and wild day-night swings from having virtually no atmosphere.',
    },
  },
  {
    id: 'venus',
    name: 'Venus',
    category: 'Terrestrial',
    texture: './textures/venus.webp',
    color: '#e0c07c',
    distanceAU: 0.72,
    diameterKmNum: 12_104,
    gravityMs2: 8.87,
    escapeVelocityKms: 10.36,
    orbitalSpeedKms: 35.0,
    eccentricity: 0.007,
    radius3D: 1.45,
    orbitRadius3D: 16.5,
    orbitalInclinationDeg: 1.8,
    orbitalPeriodDays: 224.7,
    orbitSpeed3D: 0.44,
    rotationSpeed3D: -0.06,
    axialTiltDeg: 177.36,
    initialAngle: 0.45,
    orrery: { orbitRadius: 56, bodyRadius: 5 },
    facts: {
      diameterKm: '12,104 km',
      distanceFromSun: '108.2M km (0.72 AU)',
      dayLength: '243 d (retrograde)',
      yearLength: '224.7 Earth days',
      moons: '0',
      temperature: '465 °C',
      summary:
        'Earth’s near-twin in size, shrouded by sulfuric-acid clouds and a runaway CO₂ greenhouse atmosphere. It rotates backwards.',
    },
  },
  {
    id: 'earth',
    name: 'Earth',
    category: 'Terrestrial',
    texture: './textures/earth.webp',
    color: '#38bdf8',
    distanceAU: 1.0,
    diameterKmNum: 12_742,
    gravityMs2: 9.81,
    escapeVelocityKms: 11.19,
    orbitalSpeedKms: 29.8,
    eccentricity: 0.017,
    radius3D: 1.65,
    orbitRadius3D: 22,
    orbitalPeriodDays: 365.26,
    orbitSpeed3D: 0.33,
    rotationSpeed3D: 0.72,
    axialTiltDeg: 23.44,
    atmosphereColor: '#4fa8ff',
    initialAngle: 1.15,
    majorMoons: [
      {
        id: 'moon',
        name: 'Moon',
        radius3D: 0.42,
        orbitRadius3D: 3.1,
        orbitSpeed3D: 1.65,
        color: '#cbd5e1',
        inclinationDeg: 5.1,
        initialAngle: 0.8,
      },
    ],
    orrery: { orbitRadius: 78, bodyRadius: 5.5 },
    facts: {
      diameterKm: '12,742 km',
      distanceFromSun: '149.6M km (1.00 AU)',
      dayLength: '23h 56m',
      yearLength: '365.26 days',
      moons: '1 (Moon)',
      temperature: '15 °C (avg)',
      summary:
        'Our home world and the only known harbor of life, shaped by liquid-water oceans, plate tectonics, and a protective magnetosphere.',
    },
  },
  {
    id: 'mars',
    name: 'Mars',
    category: 'Terrestrial',
    texture: './textures/mars.webp',
    color: '#e06043',
    distanceAU: 1.52,
    diameterKmNum: 6_779,
    gravityMs2: 3.72,
    escapeVelocityKms: 5.03,
    orbitalSpeedKms: 24.1,
    eccentricity: 0.08,
    radius3D: 1.2,
    orbitRadius3D: 27.5,
    orbitalInclinationDeg: 1.2,
    orbitalPeriodDays: 686.98,
    orbitSpeed3D: 0.25,
    rotationSpeed3D: 0.66,
    axialTiltDeg: 25.19,
    atmosphereColor: '#e67e5e',
    initialAngle: 2.05,
    orrery: { orbitRadius: 100, bodyRadius: 4.2 },
    facts: {
      diameterKm: '6,779 km',
      distanceFromSun: '227.9M km (1.52 AU)',
      dayLength: '24h 37m',
      yearLength: '687 Earth days',
      moons: '2 (Phobos, Deimos)',
      temperature: '-65 °C (avg)',
      summary:
        'The Red Planet owes its color to iron-oxide dust and hosts Olympus Mons, the tallest volcano in the Solar System.',
    },
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    category: 'Gas Giant',
    texture: './textures/jupiter.webp',
    color: '#d4a373',
    distanceAU: 5.2,
    diameterKmNum: 139_820,
    gravityMs2: 24.79,
    escapeVelocityKms: 59.5,
    orbitalSpeedKms: 13.1,
    eccentricity: 0.049,
    radius3D: 4.1,
    orbitRadius3D: 39.5,
    orbitalInclinationDeg: 1.0,
    orbitalPeriodDays: 4332.59,
    orbitSpeed3D: 0.14,
    rotationSpeed3D: 1.25,
    axialTiltDeg: 3.13,
    initialAngle: 0.52,
    majorMoons: [
      { id: 'io', name: 'Io', radius3D: 0.28, orbitRadius3D: 5.4, orbitSpeed3D: 2.1, color: '#e5d473', initialAngle: 0.2 },
      { id: 'europa', name: 'Europa', radius3D: 0.25, orbitRadius3D: 6.3, orbitSpeed3D: 1.5, color: '#d7d2c8', initialAngle: 1.9 },
      { id: 'ganymede', name: 'Ganymede', radius3D: 0.36, orbitRadius3D: 7.4, orbitSpeed3D: 1.05, color: '#b8aa99', initialAngle: 3.6 },
      { id: 'callisto', name: 'Callisto', radius3D: 0.32, orbitRadius3D: 8.6, orbitSpeed3D: 0.72, color: '#8f867b', initialAngle: 5.1 },
    ],
    orrery: { orbitRadius: 158, bodyRadius: 13 },
    facts: {
      diameterKm: '139,820 km',
      distanceFromSun: '778.5M km (5.20 AU)',
      dayLength: '9h 56m',
      yearLength: '11.86 Earth years',
      moons: '95 confirmed',
      temperature: '-110 °C (cloud tops)',
      summary:
        'The largest planet—more massive than all others combined—famous for fast rotation, banded ammonia clouds, and the Great Red Spot.',
    },
  },
  {
    id: 'saturn',
    name: 'Saturn',
    category: 'Gas Giant',
    texture: './textures/saturn.webp',
    color: '#e7cf9e',
    distanceAU: 9.58,
    diameterKmNum: 116_460,
    gravityMs2: 10.44,
    escapeVelocityKms: 35.5,
    orbitalSpeedKms: 9.7,
    eccentricity: 0.056,
    radius3D: 3.35,
    orbitRadius3D: 54.0,
    orbitalInclinationDeg: 1.6,
    orbitalPeriodDays: 10759.22,
    orbitSpeed3D: 0.095,
    rotationSpeed3D: 1.1,
    axialTiltDeg: 26.73,
    rings: { innerRadius: 4.4, outerRadius: 8.1, style: 'saturn' },
    initialAngle: 2.68,
    majorMoons: [
      { id: 'titan', name: 'Titan', radius3D: 0.38, orbitRadius3D: 9.6, orbitSpeed3D: 0.85, color: '#e2a963', initialAngle: 1.4 },
    ],
    orrery: { orbitRadius: 208, bodyRadius: 10 },
    facts: {
      diameterKm: '116,460 km',
      distanceFromSun: '1.43B km (9.58 AU)',
      dayLength: '10h 33m',
      yearLength: '29.45 Earth years',
      moons: '146 confirmed',
      temperature: '-140 °C (cloud tops)',
      summary:
        'Adorned by the brightest icy ring system in the Solar System, Saturn has an average density lower than liquid water.',
    },
  },
  {
    id: 'uranus',
    name: 'Uranus',
    category: 'Ice Giant',
    texture: './textures/uranus.webp',
    color: '#93dce0',
    distanceAU: 19.2,
    diameterKmNum: 50_724,
    gravityMs2: 8.69,
    escapeVelocityKms: 21.3,
    orbitalSpeedKms: 6.8,
    eccentricity: 0.046,
    radius3D: 2.25,
    orbitRadius3D: 67.5,
    orbitalInclinationDeg: 0.8,
    orbitalPeriodDays: 30688.5,
    orbitSpeed3D: 0.068,
    rotationSpeed3D: -0.82,
    axialTiltDeg: 97.77,
    rings: { innerRadius: 3.15, outerRadius: 4.35, style: 'uranus' },
    initialAngle: 1.55,
    orrery: { orbitRadius: 252, bodyRadius: 7.5 },
    facts: {
      diameterKm: '50,724 km',
      distanceFromSun: '2.87B km (19.2 AU)',
      dayLength: '17h 14m (retrograde)',
      yearLength: '84 Earth years',
      moons: '28 confirmed',
      temperature: '-195 °C',
      summary:
        'An ice giant tipped almost completely onto its side (97.8° tilt), producing extreme 42-year polar seasons and a cyan methane glow.',
    },
  },
  {
    id: 'neptune',
    name: 'Neptune',
    category: 'Ice Giant',
    texture: './textures/neptune.webp',
    color: '#3b82f6',
    distanceAU: 30.1,
    diameterKmNum: 49_244,
    gravityMs2: 11.15,
    escapeVelocityKms: 23.5,
    orbitalSpeedKms: 5.4,
    eccentricity: 0.011,
    radius3D: 2.15,
    orbitRadius3D: 77.5,
    orbitalInclinationDeg: 1.3,
    orbitalPeriodDays: 60195,
    orbitSpeed3D: 0.052,
    rotationSpeed3D: 0.85,
    axialTiltDeg: 28.32,
    atmosphereColor: '#3b82f6',
    initialAngle: 0.22,
    orrery: { orbitRadius: 294, bodyRadius: 7 },
    facts: {
      diameterKm: '49,244 km',
      distanceFromSun: '4.50B km (30.1 AU)',
      dayLength: '16h 6m',
      yearLength: '164.8 Earth years',
      moons: '16 confirmed',
      temperature: '-200 °C',
      summary:
        'The outermost major planet and the first found through math before telescopes, swept by supersonic winds above 2,100 km/h.',
    },
  },
  {
    id: 'pluto',
    name: 'Pluto',
    category: 'Dwarf Planet',
    texture: '',
    color: '#cbd5e1',
    distanceAU: 39.5,
    diameterKmNum: 2_377,
    gravityMs2: 0.62,
    escapeVelocityKms: 1.21,
    orbitalSpeedKms: 4.7,
    eccentricity: 0.22,
    radius3D: 0.85,
    orbitRadius3D: 87.0,
    orbitalInclinationDeg: 11.5,
    orbitalPeriodDays: 90560,
    orbitSpeed3D: 0.036,
    rotationSpeed3D: -0.18,
    axialTiltDeg: 122.5,
    initialAngle: 2.95,
    orrery: { orbitRadius: 342, bodyRadius: 3.0, offsetX: 28, offsetY: -22 },
    facts: {
      diameterKm: '2,377 km',
      distanceFromSun: '5.91B km (39.5 AU avg)',
      dayLength: '6.39 d (retrograde)',
      yearLength: '247.9 Earth years',
      moons: '5 (Charon, etc.)',
      temperature: '-229 °C',
      summary:
        'A Kuiper Belt dwarf planet on an inclined, eccentric orbit featuring icy nitrogen plains and mountains of water ice.',
    },
  },
];

export const ALL_BODIES_LIST: CelestialBodyData[] = [SUN_DATA, ...PLANETS_DATA];

export const ALL_BODIES_MAP: Record<string, CelestialBodyData> = Object.fromEntries(
  ALL_BODIES_LIST.map((b) => [b.id, b]),
);

export const EARTH_MOON_PERIOD_DAYS = 27.32166;
