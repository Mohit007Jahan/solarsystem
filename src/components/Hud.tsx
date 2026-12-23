import { useState } from 'react';
import {
  Award,
  Calendar,
  Camera,
  Check,
  CircleDot,
  Compass,
  Globe,
  Languages,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { QualityPreset, ViewMode } from '../data/planets';
import { getTranslations } from '../i18n/translations';
import { useSimStore } from '../store/useSimStore';
import { HISTORICAL_EVENTS, formatDateISO, parseDateISO } from '../utils/ephemeris';
import { buildShareQuery } from '../utils/urlSync';
import { BrandLogo } from './BrandLogo';

const SPEED_PRESETS = [0.5, 1, 3, 6];
const QUALITIES: QualityPreset[] = ['low', 'balanced', 'high'];

export function Hud() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const mode = useSimStore((s) => s.mode);
  const paused = useSimStore((s) => s.paused);
  const speed = useSimStore((s) => s.speed);
  const scaleMode = useSimStore((s) => s.scaleMode);
  const quality = useSimStore((s) => s.quality);
  const locale = useSimStore((s) => s.locale);
  const useLiveDate = useSimStore((s) => s.useLiveDate);
  const dateMs = useSimStore((s) => s.dateMs);
  const tourActive = useSimStore((s) => s.tourActive);
  const photoMode = useSimStore((s) => s.photoMode);
  const audioEnabled = useSimStore((s) => s.audioEnabled);
  const selectedBodyId = useSimStore((s) => s.selectedBodyId);

  const showOrbits = useSimStore((s) => s.showOrbits);
  const showLabels = useSimStore((s) => s.showLabels);
  const showBelt = useSimStore((s) => s.showBelt);
  const showKuiper = useSimStore((s) => s.showKuiper);
  const showAxes = useSimStore((s) => s.showAxes);
  const showMoons = useSimStore((s) => s.showMoons);
  const showComet = useSimStore((s) => s.showComet);
  const showMissions = useSimStore((s) => s.showMissions);
  const showConstellations = useSimStore((s) => s.showConstellations);

  const setMode = useSimStore((s) => s.setMode);
  const togglePaused = useSimStore((s) => s.togglePaused);
  const setSpeed = useSimStore((s) => s.setSpeed);
  const setScaleMode = useSimStore((s) => s.setScaleMode);
  const setQuality = useSimStore((s) => s.setQuality);
  const toggleLocale = useSimStore((s) => s.toggleLocale);
  const setUseLiveDate = useSimStore((s) => s.setUseLiveDate);
  const setDateMs = useSimStore((s) => s.setDateMs);
  const toggleTour = useSimStore((s) => s.toggleTour);
  const togglePhotoMode = useSimStore((s) => s.togglePhotoMode);
  const toggleAudio = useSimStore((s) => s.toggleAudio);
  const setQuizOpen = useSimStore((s) => s.setQuizOpen);
  const triggerCapture = useSimStore((s) => s.triggerCapture);

  const toggleOrbits = useSimStore((s) => s.toggleOrbits);
  const toggleLabels = useSimStore((s) => s.toggleLabels);
  const toggleBelt = useSimStore((s) => s.toggleBelt);
  const toggleKuiper = useSimStore((s) => s.toggleKuiper);
  const toggleAxes = useSimStore((s) => s.toggleAxes);
  const toggleMoons = useSimStore((s) => s.toggleMoons);
  const toggleComet = useSimStore((s) => s.toggleComet);
  const toggleMissions = useSimStore((s) => s.toggleMissions);
  const toggleConstellations = useSimStore((s) => s.toggleConstellations);

  const setSearchOpen = useSimStore((s) => s.setSearchOpen);
  const setMobileWorldsOpen = useSimStore((s) => s.setMobileWorldsOpen);
  const triggerCameraReset = useSimStore((s) => s.triggerCameraReset);

  const t = getTranslations(locale);

  const viewTabs: { id: ViewMode; label: string; shortLabel: string; icon: typeof Orbit }[] = [
    { id: '3d', label: t.tab3d, shortLabel: t.tab3dShort, icon: Orbit },
    { id: 'earth-moon', label: t.tabEarth, shortLabel: t.tabEarthShort, icon: Globe },
    { id: '2d', label: t.tab2d, shortLabel: t.tab2dShort, icon: CircleDot },
    { id: 'eclipse', label: t.tabEclipse, shortLabel: t.tabEclipseShort, icon: Sparkles },
  ];

  const handleShare = async () => {
    const query = buildShareQuery({ mode, selectedBodyId, useLiveDate, dateMs, scaleMode, locale });
    const full = `${window.location.origin}${window.location.pathname}${query}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback: update URL silently
      window.history.replaceState(null, '', `${window.location.pathname}${query}`);
    }
  };

  if (photoMode) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center gap-2 px-4">
        {mode === '3d' && (
          <button
            type="button"
            onClick={triggerCapture}
            className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-xl shadow-black/50 transition hover:bg-sky-400"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{t.capturePng}</span>
          </button>
        )}
        <button
          type="button"
          onClick={togglePhotoMode}
          className="pointer-events-auto rounded-full border border-white/20 bg-[#060a14]/90 px-4 py-2 text-xs font-medium text-white shadow-xl shadow-black/50 transition hover:bg-slate-800"
        >
          {t.exitPhoto} (H)
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Top Observatory Header — wraps cleanly into 2 compact rows on phones */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:flex-nowrap sm:px-5 sm:pt-4">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/[0.09] bg-[#060a14]/92 px-3 py-2 shadow-lg shadow-black/40">
          <BrandLogo className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <div className="hidden pr-1 sm:block">
            <h1 className="text-[13px] font-semibold leading-none tracking-wide text-white">
              {t.appTitle}
            </h1>
            <p className="mt-1 text-[10px] font-medium tracking-[0.12em] text-sky-300/80 uppercase">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        <nav
          aria-label="Visualization mode"
          className="pointer-events-auto order-3 flex w-full items-center justify-center gap-0.5 rounded-2xl border border-white/[0.09] bg-[#060a14]/92 p-1 shadow-lg shadow-black/40 sm:order-none sm:w-auto"
        >
          {viewTabs.map(({ id, label, shortLabel, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`flex items-center gap-1 rounded-xl px-1.5 py-1.5 text-[11px] font-medium transition sm:gap-1.5 sm:px-3 sm:text-xs ${
                  active
                    ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/35'
                    : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden lg:inline">{label}</span>
                <span className="lg:hidden">{shortLabel}</span>
              </button>
            );
          })}
        </nav>

        <div className="pointer-events-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setQuizOpen(true)}
            title={t.quiz}
            className="hidden h-9 items-center gap-1.5 rounded-2xl border border-white/[0.09] bg-[#060a14]/92 px-2.5 text-xs font-medium text-amber-200 shadow-lg shadow-black/40 transition hover:border-amber-400/50 sm:flex"
          >
            <Award className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">{t.quiz}</span>
          </button>

          <button
            type="button"
            onClick={toggleAudio}
            title={audioEnabled ? t.muteAudio : t.enableAudio}
            aria-label={audioEnabled ? t.muteAudio : t.enableAudio}
            className={`flex h-9 w-9 items-center justify-center rounded-2xl border shadow-lg shadow-black/40 transition ${
              audioEnabled
                ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                : 'border-white/[0.09] bg-[#060a14]/92 text-slate-300 hover:text-white'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            title="Switch Language (EN / বাংলা)"
            className="flex h-9 items-center gap-1 rounded-2xl border border-white/[0.09] bg-[#060a14]/92 px-2.5 text-[11px] font-semibold text-sky-200 shadow-lg shadow-black/40 transition hover:border-sky-400/50"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{locale === 'en' ? 'বাং' : 'EN'}</span>
          </button>

          {(mode === '3d' || mode === '2d') && (
            <button
              type="button"
              onClick={() => setMobileWorldsOpen(true)}
              aria-label="Open worlds list"
              className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/[0.09] bg-[#060a14]/92 text-sky-300 shadow-lg shadow-black/40 sm:hidden"
            >
              <Compass className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            title="Quick jump (Ctrl+K)"
            className="flex h-9 items-center gap-1.5 rounded-2xl border border-white/[0.09] bg-[#060a14]/92 px-2.5 text-xs text-slate-300 shadow-lg shadow-black/40 transition hover:border-sky-400/40 hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden xl:inline">{t.search}</span>
          </button>
        </div>
      </header>

      {/* Bottom Simulation Control Dock */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-1.5 px-3 pb-3 sm:px-4 sm:pb-4">
        {settingsOpen && (
          <div className="pointer-events-auto mb-1 max-h-[56vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-[#070b16] p-3.5 shadow-2xl shadow-black/70">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
              <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                {t.sceneLayers}
              </span>
              {mode === '3d' && (
                <div className="flex items-center gap-1 rounded-xl bg-white/[0.04] p-0.5">
                  {(['explorer', 'true'] as const).map((sm) => (
                    <button
                      key={sm}
                      type="button"
                      onClick={() => setScaleMode(sm)}
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-medium transition ${
                        scaleMode === sm
                          ? 'bg-sky-500 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {sm === 'explorer' ? t.explorerScale : t.trueScale}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: t.orbits, on: showOrbits, fn: toggleOrbits },
                { label: t.labels, on: showLabels, fn: toggleLabels },
                { label: t.moons, on: showMoons, fn: toggleMoons },
                { label: t.asteroidBelt, on: showBelt, fn: toggleBelt },
                { label: t.kuiperBelt, on: showKuiper, fn: toggleKuiper },
                { label: t.tiltAxes, on: showAxes, fn: toggleAxes },
                { label: t.comet, on: showComet, fn: toggleComet },
                { label: t.missions, on: showMissions, fn: toggleMissions },
                { label: t.constellations, on: showConstellations, fn: toggleConstellations },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.fn}
                  className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                    item.on
                      ? 'border-sky-400/45 bg-sky-500/20 text-sky-200'
                      : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Live J2000 Date Picker + Historical Event Presets */}
            <div className="mt-3 border-t border-white/10 pt-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-sky-400" />
                  <button
                    type="button"
                    onClick={() => {
                      if (useLiveDate) setUseLiveDate(false);
                      else {
                        setDateMs(Date.now());
                        setUseLiveDate(true);
                      }
                    }}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-medium transition ${
                      useLiveDate
                        ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/45'
                        : 'bg-white/[0.06] text-slate-300 hover:text-white'
                    }`}
                  >
                    {useLiveDate ? t.liveToday : t.todaysSky}
                  </button>
                  <input
                    type="date"
                    value={formatDateISO(dateMs)}
                    onChange={(e) => setDateMs(parseDateISO(e.target.value))}
                    aria-label="Ephemeris date"
                    className="rounded-lg border border-white/15 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-200 outline-none focus:border-sky-400"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <span className="mr-1 text-[10px] tracking-wider text-slate-400 uppercase">
                    {t.quality}
                  </span>
                  {QUALITIES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={`rounded-lg px-2 py-0.5 text-[10px] font-medium transition ${
                        quality === q
                          ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/45'
                          : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      {q === 'low' ? t.qualityLow : q === 'high' ? t.qualityHigh : t.qualityBalanced}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  {t.events}:
                </span>
                {HISTORICAL_EVENTS.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    title={ev.note}
                    onClick={() => setDateMs(parseDateISO(ev.dateISO))}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300 transition hover:border-sky-400/45 hover:text-white"
                  >
                    {ev.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/[0.09] bg-[#060a14]/94 px-3 py-2 shadow-xl shadow-black/50 sm:gap-2 sm:px-4">
          <button
            type="button"
            onClick={togglePaused}
            title="Play / Pause (Space)"
            aria-label={paused ? 'Play simulation' : 'Pause simulation'}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500 text-white transition hover:bg-sky-400 active:scale-95"
          >
            {paused ? <Play className="h-4 w-4 translate-x-0.5" /> : <Pause className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-1.5">
            <input
              type="range"
              min={0.1}
              max={6}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              aria-label="Simulation speed"
              className="h-1.5 w-16 cursor-pointer appearance-none rounded-full bg-slate-700/90 accent-sky-400 sm:w-24"
            />
            <span className="w-8 text-right font-mono text-[11px] font-medium text-sky-300">
              {speed.toFixed(1)}×
            </span>
            <div className="hidden items-center gap-1 lg:flex">
              {SPEED_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSpeed(preset)}
                  className={`rounded-lg px-2 py-0.5 font-mono text-[10px] transition ${
                    Math.abs(speed - preset) < 0.05
                      ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/40'
                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  {preset}×
                </button>
              ))}
            </div>
          </div>

          <div className="hidden h-5 w-px bg-white/10 sm:block" />

          {(mode === '3d' || mode === '2d') && (
            <button
              type="button"
              onClick={toggleTour}
              className={`flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-medium transition ${
                tourActive
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Play className="h-3 w-3" />
              <span>{tourActive ? t.stopTour : t.tour}</span>
            </button>
          )}

          {mode !== 'eclipse' && (
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              className={`flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-medium transition ${
                settingsOpen
                  ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                  : 'border-white/10 text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t.layers}</span>
            </button>
          )}

          <button
            type="button"
            onClick={togglePhotoMode}
            title="Photo / Poster Mode (H)"
            className="hidden items-center gap-1 rounded-xl border border-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white sm:flex"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{t.photo}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            title="Copy shareable link"
            className="hidden items-center gap-1 rounded-xl border border-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white md:flex"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copied ? t.copied : t.share}</span>
          </button>

          {mode === '3d' && (
            <button
              type="button"
              onClick={triggerCameraReset}
              title="Reset camera (Esc)"
              className="flex items-center gap-1 rounded-xl border border-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-white/[0.08] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.reset}</span>
            </button>
          )}
        </div>

        <p className="hidden text-[10px] tracking-wider text-slate-400/80 sm:block">
          {t.shortcutsHint}
        </p>
      </footer>
    </>
  );
}
