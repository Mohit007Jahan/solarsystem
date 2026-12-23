import { getTranslations } from '../../i18n/translations';
import { useSimStore } from '../../store/useSimStore';

/**
 * Lightweight GPU-composited eclipse & orbital phase demo.
 * Uses pure radial gradients instead of massive box-shadow blurs for locked 60 FPS.
 */
export function EclipseView() {
  const paused = useSimStore((s) => s.paused);
  const speed = useSimStore((s) => s.speed);
  const locale = useSimStore((s) => s.locale);
  const photoMode = useSimStore((s) => s.photoMode);
  const t = getTranslations(locale);

  const duration = 7 / Math.max(speed, 0.1);
  const playState = paused ? 'paused' : 'running';

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 45%, #161f3d 0%, #090d1d 55%, #04050b 100%)',
      }}
    >
      <div
        className="relative flex items-center justify-center"
        style={{ fontSize: 'clamp(6px, 1.35vw, 15px)' }}
      >
        {/* Zero-blur silky radial corona */}
        <div
          className="pointer-events-none absolute rounded-full"
          style={{
            width: '58em',
            height: '58em',
            background:
              'radial-gradient(circle, rgba(255,234,150,0.42) 24%, rgba(244,162,78,0.16) 44%, rgba(235,88,62,0.05) 62%, transparent 72%)',
          }}
        />

        {/* Central glowing star/moon disc */}
        <div
          className="relative z-[1] rounded-full"
          style={{
            width: '26em',
            height: '26em',
            background: 'radial-gradient(circle at 38% 36%, #ffffff 0%, #fff7e6 68%, #f8d48b 100%)',
          }}
        />

        {/* Orbiting satellite with smooth GPU-composited crescent phase */}
        <div
          className="eclipse-satellite pointer-events-none absolute overflow-hidden rounded-full"
          style={{
            width: '5.5em',
            height: '5.5em',
            background: 'radial-gradient(circle at 35% 35%, #fff5e1 0%, #efd2a6 75%, #c4a47d 100%)',
            animationDuration: `${duration}s`,
            animationPlayState: playState,
            willChange: 'transform',
          }}
        >
          <div
            className="eclipse-shadow absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle, #171c2e 55%, rgba(23,28,46,0.92) 72%, transparent 100%)',
              animationDuration: `${duration}s`,
              animationPlayState: playState,
              willChange: 'transform',
            }}
          />
        </div>
      </div>

      {!photoMode && (
        <p className="pointer-events-none fixed bottom-24 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#070b14]/85 px-4 py-1 text-[11px] text-slate-300">
          {t.eclipseCaption}
        </p>
      )}
    </div>
  );
}
