import { useEffect } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { CompareModal } from './components/CompareModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Hud } from './components/Hud';
import { PlanetCard } from './components/PlanetCard';
import { PlanetRail } from './components/PlanetRail';
import { QuizModal } from './components/QuizModal';
import { EarthMoon3D } from './scenes/EarthMoon3D';
import { EclipseView } from './scenes/EclipseView';
import { Orrery2D } from './scenes/Orrery2D';
import { SolarSystem3D } from './scenes/SolarSystem3D';
import { useSimStore } from './store/useSimStore';
import { buildShareQuery } from './utils/urlSync';

export default function App() {
  const mode = useSimStore((s) => s.mode);
  const selectedBodyId = useSimStore((s) => s.selectedBodyId);
  const useLiveDate = useSimStore((s) => s.useLiveDate);
  const dateMs = useSimStore((s) => s.dateMs);
  const scaleMode = useSimStore((s) => s.scaleMode);
  const locale = useSimStore((s) => s.locale);
  const photoMode = useSimStore((s) => s.photoMode);
  const tourActive = useSimStore((s) => s.tourActive);

  const togglePaused = useSimStore((s) => s.togglePaused);
  const togglePhotoMode = useSimStore((s) => s.togglePhotoMode);
  const triggerCameraReset = useSimStore((s) => s.triggerCameraReset);
  const stepSelectedBody = useSimStore((s) => s.stepSelectedBody);
  const setSearchOpen = useSimStore((s) => s.setSearchOpen);

  // Sync shareable state to URL query parameters without pushing history entries
  useEffect(() => {
    const query = buildShareQuery({ mode, selectedBodyId, useLiveDate, dateMs, scaleMode, locale });
    const target = `${window.location.pathname}${query}`;
    if (`${window.location.pathname}${window.location.search}` !== target) {
      window.history.replaceState(null, '', target);
    }
  }, [mode, selectedBodyId, useLiveDate, dateMs, scaleMode, locale]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!useSimStore.getState().searchOpen);
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePaused();
      } else if (e.key.toLowerCase() === 'h') {
        togglePhotoMode();
      } else if (e.code === 'Escape') {
        const st = useSimStore.getState();
        if (st.searchOpen) setSearchOpen(false);
        else if (st.quizOpen) st.setQuizOpen(false);
        else if (st.compareBodyId) st.setCompareBody(null);
        else if (st.photoMode) st.setPhotoMode(false);
        else triggerCameraReset();
      } else if (mode === '3d' || mode === '2d') {
        if (e.code === 'ArrowRight') {
          stepSelectedBody(1);
        } else if (e.code === 'ArrowLeft') {
          stepSelectedBody(-1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, setSearchOpen, stepSelectedBody, togglePaused, togglePhotoMode, triggerCameraReset]);

  // Guided auto-tour: advances smoothly every 5.5 seconds from Sun through Pluto
  useEffect(() => {
    if (!tourActive) return;
    const id = window.setInterval(() => {
      stepSelectedBody(1);
    }, 5500);
    return () => window.clearInterval(id);
  }, [tourActive, stepSelectedBody]);

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#05060b] text-slate-100">
      <Hud />

      {!photoMode && (mode === '3d' || mode === '2d') && <PlanetRail />}

      <div className={mode === '3d' ? 'h-full w-full' : 'hidden'}>
        <ErrorBoundary fallbackTitle="3D Solar System could not initialize">
          <SolarSystem3D active={mode === '3d'} />
        </ErrorBoundary>
      </div>

      {mode === 'earth-moon' && (
        <ErrorBoundary fallbackTitle="3D Earth & Moon view could not initialize">
          <EarthMoon3D />
        </ErrorBoundary>
      )}

      {mode === '2d' && <Orrery2D />}

      {mode === 'eclipse' && <EclipseView />}

      {!photoMode && (mode === '3d' || mode === '2d') && <PlanetCard />}

      <CommandPalette />
      <CompareModal />
      <QuizModal />
    </main>
  );
}
