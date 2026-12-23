import { create } from 'zustand';
import {
  ALL_BODIES_LIST,
  type QualityPreset,
  type ScaleMode,
  type ViewMode,
} from '../data/planets.ts';
import type { Locale } from '../i18n/translations.ts';
import { spaceAudio } from '../utils/spaceAudio.ts';
import { parseShareUrl } from '../utils/urlSync.ts';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const VALID_BODY_IDS = new Set(ALL_BODIES_LIST.map((b) => b.id));
const initialUrl =
  typeof window !== 'undefined' ? parseShareUrl(window.location.search, VALID_BODY_IDS) : {};

interface SimState {
  mode: ViewMode;
  paused: boolean;
  speed: number;
  scaleMode: ScaleMode;
  quality: QualityPreset;
  locale: Locale;

  useLiveDate: boolean;
  dateMs: number;

  showOrbits: boolean;
  showLabels: boolean;
  showBelt: boolean;
  showKuiper: boolean;
  showAxes: boolean;
  showMoons: boolean;
  showComet: boolean;
  showMissions: boolean;
  showConstellations: boolean;

  tourActive: boolean;
  photoMode: boolean;
  audioEnabled: boolean;
  quizOpen: boolean;
  selectedBodyId: string | null;
  compareBodyId: string | null;
  searchOpen: boolean;
  mobileWorldsOpen: boolean;
  cameraResetSignal: number;
  captureSignal: number;

  userWeightKg: number;
  userAgeYears: number;

  setMode: (mode: ViewMode) => void;
  togglePaused: () => void;
  setSpeed: (speed: number) => void;
  setScaleMode: (scaleMode: ScaleMode) => void;
  setQuality: (quality: QualityPreset) => void;
  toggleLocale: () => void;
  setLocale: (locale: Locale) => void;
  setUseLiveDate: (useLive: boolean) => void;
  setDateMs: (dateMs: number) => void;

  toggleOrbits: () => void;
  toggleLabels: () => void;
  toggleBelt: () => void;
  toggleKuiper: () => void;
  toggleAxes: () => void;
  toggleMoons: () => void;
  toggleComet: () => void;
  toggleMissions: () => void;
  toggleConstellations: () => void;

  setTourActive: (active: boolean) => void;
  toggleTour: () => void;
  setPhotoMode: (on: boolean) => void;
  togglePhotoMode: () => void;
  toggleAudio: () => void;
  setQuizOpen: (open: boolean) => void;
  selectBody: (id: string | null) => void;
  setCompareBody: (id: string | null) => void;
  setSearchOpen: (open: boolean) => void;
  setMobileWorldsOpen: (open: boolean) => void;
  stepSelectedBody: (delta: 1 | -1) => void;
  triggerCameraReset: () => void;
  triggerCapture: () => void;

  setUserWeightKg: (kg: number) => void;
  setUserAgeYears: (yrs: number) => void;
}

export const useSimStore = create<SimState>((set) => ({
  mode: initialUrl.mode ?? '3d',
  paused: prefersReducedMotion(),
  speed: 1,
  scaleMode: initialUrl.scaleMode ?? 'explorer',
  quality: 'balanced',
  locale: initialUrl.locale ?? 'en',

  useLiveDate: initialUrl.useLiveDate ?? false,
  dateMs: initialUrl.dateMs ?? Date.now(),

  showOrbits: true,
  showLabels: true,
  showBelt: true,
  showKuiper: true,
  showAxes: false,
  showMoons: true,
  showComet: true,
  showMissions: false,
  showConstellations: false,

  tourActive: false,
  photoMode: false,
  audioEnabled: false,
  quizOpen: false,
  selectedBodyId: initialUrl.body ?? null,
  compareBodyId: null,
  searchOpen: false,
  mobileWorldsOpen: false,
  cameraResetSignal: 0,
  captureSignal: 0,

  userWeightKg: 70,
  userAgeYears: 22,

  setMode: (mode) => {
    spaceAudio.playChime(440);
    set({
      mode,
      selectedBodyId: null,
      compareBodyId: null,
      tourActive: false,
      mobileWorldsOpen: false,
    });
  },
  togglePaused: () => set((s) => ({ paused: !s.paused })),
  setSpeed: (speed) => set({ speed }),
  setScaleMode: (scaleMode) =>
    set((s) => ({ scaleMode, selectedBodyId: null, cameraResetSignal: s.cameraResetSignal + 1 })),
  setQuality: (quality) => set({ quality }),
  toggleLocale: () => set((s) => ({ locale: s.locale === 'en' ? 'bn' : 'en' })),
  setLocale: (locale) => set({ locale }),
  setUseLiveDate: (useLiveDate) => set({ useLiveDate }),
  setDateMs: (dateMs) => set({ dateMs, useLiveDate: true }),

  toggleOrbits: () => set((s) => ({ showOrbits: !s.showOrbits })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleBelt: () => set((s) => ({ showBelt: !s.showBelt })),
  toggleKuiper: () => set((s) => ({ showKuiper: !s.showKuiper })),
  toggleAxes: () => set((s) => ({ showAxes: !s.showAxes })),
  toggleMoons: () => set((s) => ({ showMoons: !s.showMoons })),
  toggleComet: () => set((s) => ({ showComet: !s.showComet })),
  toggleMissions: () => set((s) => ({ showMissions: !s.showMissions })),
  toggleConstellations: () => set((s) => ({ showConstellations: !s.showConstellations })),

  setTourActive: (tourActive) => set({ tourActive }),
  toggleTour: () =>
    set((s) => {
      const next = !s.tourActive;
      return {
        tourActive: next,
        selectedBodyId: next && !s.selectedBodyId ? ALL_BODIES_LIST[0].id : s.selectedBodyId,
      };
    }),
  setPhotoMode: (photoMode) => set({ photoMode }),
  togglePhotoMode: () => set((s) => ({ photoMode: !s.photoMode })),
  toggleAudio: () =>
    set((s) => {
      const next = !s.audioEnabled;
      if (next) spaceAudio.start();
      else spaceAudio.stop();
      return { audioEnabled: next };
    }),
  setQuizOpen: (quizOpen) => set({ quizOpen }),
  selectBody: (selectedBodyId) => {
    if (selectedBodyId) spaceAudio.playChime(587.33);
    set({ selectedBodyId, mobileWorldsOpen: false });
  },
  setCompareBody: (compareBodyId) => set({ compareBodyId }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMobileWorldsOpen: (mobileWorldsOpen) => set({ mobileWorldsOpen }),
  stepSelectedBody: (delta) =>
    set((s) => {
      spaceAudio.playChime(delta > 0 ? 659.25 : 493.88);
      if (!s.selectedBodyId) {
        return { selectedBodyId: ALL_BODIES_LIST[0].id };
      }
      const idx = ALL_BODIES_LIST.findIndex((b) => b.id === s.selectedBodyId);
      const next = (idx + delta + ALL_BODIES_LIST.length) % ALL_BODIES_LIST.length;
      return { selectedBodyId: ALL_BODIES_LIST[next].id };
    }),
  triggerCameraReset: () =>
    set((s) => ({
      selectedBodyId: null,
      tourActive: false,
      cameraResetSignal: s.cameraResetSignal + 1,
    })),
  triggerCapture: () => set((s) => ({ captureSignal: s.captureSignal + 1 })),

  setUserWeightKg: (userWeightKg) =>
    set({ userWeightKg: Math.max(1, Math.min(500, userWeightKg || 70)) }),
  setUserAgeYears: (userAgeYears) =>
    set({ userAgeYears: Math.max(0.1, Math.min(150, userAgeYears || 22)) }),
}));
