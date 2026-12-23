import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ALL_BODIES_LIST, PLANETS_DATA, SUN_DATA } from '../src/data/planets.ts';
import {
  computeHeliocentricPosition,
  formatDateISO,
  parseDateISO,
  solveKepler,
} from '../src/utils/ephemeris.ts';
import { useSimStore } from '../src/store/useSimStore.ts';
import { MISSIONS_DATA } from '../src/data/missions.ts';
import { HISTORICAL_EVENTS } from '../src/utils/ephemeris.ts';
import { TRANSLATIONS } from '../src/i18n/translations.ts';
import { buildShareQuery, parseShareUrl } from '../src/utils/urlSync.ts';

test('solar system contains Sun + 8 planets + Pluto with unique IDs', () => {
  assert.equal(ALL_BODIES_LIST.length, 10);
  const ids = new Set(ALL_BODIES_LIST.map((b) => b.id));
  assert.equal(ids.size, 10);
  assert.equal(SUN_DATA.id, 'sun');
});

test('physical planet diameters follow true astronomical ordering', () => {
  const byId = Object.fromEntries(ALL_BODIES_LIST.map((b) => [b.id, b]));
  assert.ok(byId.pluto.diameterKmNum < byId.mercury.diameterKmNum);
  assert.ok(byId.mercury.diameterKmNum < byId.mars.diameterKmNum);
  assert.ok(byId.mars.diameterKmNum < byId.venus.diameterKmNum);
  assert.ok(byId.venus.diameterKmNum < byId.earth.diameterKmNum);
  assert.ok(byId.earth.diameterKmNum < byId.neptune.diameterKmNum);
  assert.ok(byId.neptune.diameterKmNum < byId.uranus.diameterKmNum);
  assert.ok(byId.uranus.diameterKmNum < byId.saturn.diameterKmNum);
  assert.ok(byId.saturn.diameterKmNum < byId.jupiter.diameterKmNum);
  assert.ok(byId.jupiter.diameterKmNum < byId.sun.diameterKmNum);
});

test('explorer 3D orbits maintain positive clearance between all bodies and rings', () => {
  const sunEdge = SUN_DATA.radius3D;
  assert.ok(PLANETS_DATA[0].orbitRadius3D - PLANETS_DATA[0].radius3D > sunEdge);

  for (let i = 0; i < PLANETS_DATA.length - 1; i++) {
    const a = PLANETS_DATA[i];
    const b = PLANETS_DATA[i + 1];
    const aOuter = a.orbitRadius3D + (a.rings?.outerRadius ?? a.radius3D);
    const bInner = b.orbitRadius3D - (b.rings?.outerRadius ?? b.radius3D);
    assert.ok(bInner > aOuter, `Expected ${b.name} inner (${bInner}) > ${a.name} outer (${aOuter})`);
  }
});

test('major moons orbit strictly outside their parent planet and rings', () => {
  for (const p of PLANETS_DATA) {
    if (!p.majorMoons) continue;
    const minClearance = p.rings ? p.rings.outerRadius : p.radius3D;
    for (const m of p.majorMoons) {
      assert.ok(
        m.orbitRadius3D - m.radius3D > minClearance,
        `Moon ${m.name} clips ${p.name} surface or ring`,
      );
    }
  }
});

test('all referenced WebP textures and PWA icons exist on disk', () => {
  for (const body of ALL_BODIES_LIST) {
    if (!body.texture) continue;
    const rel = body.texture.replace(/^\.\//, '');
    const full = path.join(process.cwd(), 'public', rel);
    assert.ok(fs.existsSync(full), `Missing texture: ${full}`);
  }
  for (const asset of [
    'textures/space-bg.webp',
    'logo.svg',
    'logo-192.png',
    'logo-512.png',
    'manifest.webmanifest',
    'sw.js',
  ]) {
    assert.ok(fs.existsSync(path.join(process.cwd(), 'public', asset)), `Missing asset: ${asset}`);
  }
});

test('manifest.webmanifest parses cleanly and references existing icons', () => {
  const manifestPath = path.join(process.cwd(), 'public', 'manifest.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    const full = path.join(process.cwd(), 'public', icon.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(full), `Missing manifest icon: ${icon.src}`);
  }
});

test('index.html has standards DOCTYPE, lang, charset, viewport, and no external hotlinks', () => {
  const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<meta charset="UTF-8"/);
  assert.match(html, /name="viewport"/);
  assert.doesNotMatch(html, /https?:\/\//i, 'Unexpected external URL in index.html');
});

test('Kepler solver satisfies M = E - e*sin(E) accurately', () => {
  const cases = [
    { M: 0.4, e: 0.0167 },
    { M: 1.7, e: 0.2056 },
    { M: 4.9, e: 0.2488 },
  ];
  for (const { M, e } of cases) {
    const E = solveKepler(M, e);
    const residual = Math.abs(E - e * Math.sin(E) - M);
    assert.ok(residual < 1e-10, `Residual too large for M=${M}, e=${e}: ${residual}`);
  }
});

test('ephemeris computes valid heliocentric positions for all 9 orbiting worlds', () => {
  const sampleDates = [Date.UTC(2000, 0, 1, 12), Date.UTC(2026, 11, 22, 12), Date.UTC(2040, 5, 15, 12)];
  for (const ts of sampleDates) {
    for (const p of PLANETS_DATA) {
      const pos = computeHeliocentricPosition(p.id, ts);
      assert.ok(Number.isFinite(pos.angleRad));
      assert.ok(pos.angleRad >= 0 && pos.angleRad < Math.PI * 2);
      assert.ok(pos.radiusFactor > 0.5 && pos.radiusFactor < 1.5);
    }
  }
});

test('ephemeris completes ~1 revolution after one Earth sidereal year', () => {
  const t0 = Date.UTC(2025, 0, 1, 12);
  const t1 = t0 + 365.256 * 86_400_000;
  const a0 = computeHeliocentricPosition('earth', t0).angleRad;
  const a1 = computeHeliocentricPosition('earth', t1).angleRad;
  let diff = Math.abs(a1 - a0);
  if (diff > Math.PI) diff = Math.PI * 2 - diff;
  assert.ok(diff < 0.02, `Earth annual angle drift too large: ${diff} rad`);
});

test('ISO date formatting and parsing round-trips cleanly', () => {
  const iso = '2026-12-22';
  const ts = parseDateISO(iso);
  assert.equal(formatDateISO(ts), iso);
});

test('useSimStore transitions mode, tour, scale, and body stepping cleanly', () => {
  const s = useSimStore.getState();
  s.setMode('3d');
  assert.equal(useSimStore.getState().selectedBodyId, null);

  s.stepSelectedBody(1);
  assert.equal(useSimStore.getState().selectedBodyId, 'sun');
  s.stepSelectedBody(1);
  assert.equal(useSimStore.getState().selectedBodyId, 'mercury');
  s.stepSelectedBody(-1);
  assert.equal(useSimStore.getState().selectedBodyId, 'sun');
  s.stepSelectedBody(-1);
  assert.equal(useSimStore.getState().selectedBodyId, 'pluto');

  s.toggleTour();
  assert.equal(useSimStore.getState().tourActive, true);
  s.triggerCameraReset();
  assert.equal(useSimStore.getState().tourActive, false);
  assert.equal(useSimStore.getState().selectedBodyId, null);

  s.setScaleMode('true');
  assert.equal(useSimStore.getState().scaleMode, 'true');
  s.setScaleMode('explorer');
});

test('no legacy JPG or old icon.png files remain in public/', () => {
  assert.ok(!fs.existsSync(path.join(process.cwd(), 'public', 'icon.png')));
  const texFiles = fs.readdirSync(path.join(process.cwd(), 'public', 'textures'));
  assert.ok(texFiles.every((f) => f.endsWith('.webp')));
  assert.equal(texFiles.length, 10);
});

test('deep-space missions contain unique IDs and valid 3D coordinates', () => {
  assert.equal(MISSIONS_DATA.length, 5);
  const ids = new Set(MISSIONS_DATA.map((m) => m.id));
  assert.equal(ids.size, 5);
  for (const m of MISSIONS_DATA) {
    assert.ok(m.path.length >= 2);
    for (const c of [...m.position, ...m.path.flat()]) {
      assert.ok(Number.isFinite(c));
    }
  }
});

test('historical event presets use valid YYYY-MM-DD dates', () => {
  assert.ok(HISTORICAL_EVENTS.length >= 4);
  for (const ev of HISTORICAL_EVENTS) {
    assert.match(ev.dateISO, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(formatDateISO(parseDateISO(ev.dateISO)), ev.dateISO);
  }
});

test('EN and BN translation dictionaries have exact key parity', () => {
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  const bnKeys = Object.keys(TRANSLATIONS.bn).sort();
  assert.deepEqual(bnKeys, enKeys);
  const enBodies = Object.keys(TRANSLATIONS.en.bodies).sort();
  const bnBodies = Object.keys(TRANSLATIONS.bn.bodies).sort();
  assert.deepEqual(bnBodies, enBodies);
  assert.equal(enBodies.length, ALL_BODIES_LIST.length);
});

test('shareable URL query parser round-trips cleanly and rejects invalid inputs', () => {
  const validIds = new Set(ALL_BODIES_LIST.map((b) => b.id));
  const q = buildShareQuery({
    mode: '2d',
    selectedBodyId: 'saturn',
    useLiveDate: true,
    dateMs: parseDateISO('2020-12-21'),
    scaleMode: 'true',
    locale: 'bn',
  });
  const parsed = parseShareUrl(q, validIds);
  assert.equal(parsed.mode, '2d');
  assert.equal(parsed.body, 'saturn');
  assert.equal(parsed.useLiveDate, true);
  assert.equal(formatDateISO(parsed.dateMs!), '2020-12-21');
  assert.equal(parsed.scaleMode, 'true');
  assert.equal(parsed.locale, 'bn');

  const invalid = parseShareUrl('?mode=bogus&body=deathstar&date=nope&scale=huge&lang=xx', validIds);
  assert.deepEqual(invalid, {});
});

test('new store toggles for comet, missions, constellations, quiz, photo, locale, and calc work', () => {
  const st = useSimStore.getState();
  const c0 = st.showComet;
  st.toggleComet();
  assert.equal(useSimStore.getState().showComet, !c0);
  st.toggleComet();

  const m0 = st.showMissions;
  st.toggleMissions();
  assert.equal(useSimStore.getState().showMissions, !m0);

  const k0 = st.showConstellations;
  st.toggleConstellations();
  assert.equal(useSimStore.getState().showConstellations, !k0);

  st.togglePhotoMode();
  assert.equal(useSimStore.getState().photoMode, true);
  st.setPhotoMode(false);

  st.setQuizOpen(true);
  assert.equal(useSimStore.getState().quizOpen, true);
  st.setQuizOpen(false);

  st.toggleLocale();
  assert.equal(useSimStore.getState().locale, 'bn');
  st.setLocale('en');

  st.setUserWeightKg(80);
  st.setUserAgeYears(25);
  assert.equal(useSimStore.getState().userWeightKg, 80);
  assert.equal(useSimStore.getState().userAgeYears, 25);
  // Clamping check
  st.setUserWeightKg(9999);
  assert.equal(useSimStore.getState().userWeightKg, 500);
});
