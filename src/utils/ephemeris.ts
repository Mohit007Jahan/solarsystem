/**
 * Simplified J2000 Keplerian mean orbital elements for real-time "Today's Sky" placement.
 * Pure TypeScript, zero external dependencies, deterministic for any calendar date.
 */

export interface OrbitalElements {
  /** Mean longitude at J2000 epoch (degrees) */
  L0: number;
  /** Mean motion (degrees per Julian day) */
  n: number;
  /** Longitude of perihelion (degrees) */
  varpi: number;
  /** Orbital eccentricity (0..1) */
  e: number;
}

/** J2000 mean elements for all 8 planets + Pluto */
export const J2000_ELEMENTS: Record<string, OrbitalElements> = {
  mercury: { L0: 252.2509, n: 4.09233445, varpi: 77.4561, e: 0.2056 },
  venus: { L0: 181.9798, n: 1.60213034, varpi: 131.5637, e: 0.0068 },
  earth: { L0: 100.4664, n: 0.98560911, varpi: 102.9373, e: 0.0167 },
  mars: { L0: 355.433, n: 0.52403295, varpi: 336.0602, e: 0.0934 },
  jupiter: { L0: 34.3515, n: 0.08309121, varpi: 14.3312, e: 0.0489 },
  saturn: { L0: 50.0774, n: 0.03345965, varpi: 93.0572, e: 0.0565 },
  uranus: { L0: 314.055, n: 0.01172834, varpi: 173.0053, e: 0.0457 },
  neptune: { L0: 304.3487, n: 0.00598103, varpi: 48.1202, e: 0.0113 },
  pluto: { L0: 238.9288, n: 0.0039747, varpi: 224.0668, e: 0.2488 },
};

const DEG2RAD = Math.PI / 180;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

/** Days elapsed since J2000.0 epoch */
export function daysSinceJ2000(dateMs: number): number {
  return (dateMs - J2000_MS) / 86_400_000;
}

/** Normalize angle into [0, 2π) */
export function normalizeRadians(rad: number): number {
  const twoPi = Math.PI * 2;
  const r = rad % twoPi;
  return r < 0 ? r + twoPi : r;
}

/**
 * Solves Kepler's equation M = E - e sin(E) using Newton-Raphson (5 iterations).
 * Returns eccentric anomaly E in radians.
 */
export function solveKepler(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 5; i++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    E -= f / fp;
  }
  return E;
}

/**
 * Returns heliocentric ecliptic longitude (radians) and normalized radial distance factor (r / a)
 * for the given body ID at the given UTC timestamp (ms).
 */
export function computeHeliocentricPosition(
  bodyId: string,
  dateMs: number,
): { angleRad: number; radiusFactor: number } {
  const el = J2000_ELEMENTS[bodyId];
  if (!el) return { angleRad: 0, radiusFactor: 1 };

  const d = daysSinceJ2000(dateMs);
  const meanLon = normalizeRadians((el.L0 + el.n * d) * DEG2RAD);
  const varpiRad = el.varpi * DEG2RAD;
  const M = normalizeRadians(meanLon - varpiRad);
  const E = solveKepler(M, el.e);

  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const trueAnomaly = Math.atan2(Math.sqrt(1 - el.e * el.e) * sinE, cosE - el.e);
  const angleRad = normalizeRadians(trueAnomaly + varpiRad);
  const radiusFactor = 1 - el.e * cosE;

  return { angleRad, radiusFactor };
}

/** Format a UTC ms timestamp as YYYY-MM-DD for <input type="date"> */
export function formatDateISO(dateMs: number): string {
  const d = new Date(dateMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse YYYY-MM-DD as UTC noon timestamp */
export function parseDateISO(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return Date.now();
  return Date.UTC(y, m - 1, d, 12, 0, 0);
}

export interface HistoricalEventPreset {
  id: string;
  label: string;
  dateISO: string;
  note: string;
}

/** Curated astronomical alignment & mission milestone presets */
export const HISTORICAL_EVENTS: HistoricalEventPreset[] = [
  { id: 'conjunction-2020', label: '2020 Conjunction', dateISO: '2020-12-21', note: 'Great Jupiter–Saturn Conjunction' },
  { id: 'new-horizons-2015', label: 'Pluto Flyby', dateISO: '2015-07-14', note: 'New Horizons closest approach' },
  { id: 'pluto-1930', label: 'Pluto Discovery', dateISO: '1930-02-18', note: 'Clyde Tombaugh discovery date' },
  { id: 'alignment-2040', label: '2040 Alignment', dateISO: '2040-09-08', note: 'Five-planet evening grouping' },
];
