import { useMemo } from 'react';
import {
  EARTH_MOON_PERIOD_DAYS,
  PLANETS_DATA,
  SUN_DATA,
} from '../../data/planets';
import { getTranslations } from '../../i18n/translations';
import { useSimStore } from '../../store/useSimStore';

/** Earth = 30 seconds per full orbit (matching legacy solarsystem3 ratio accuracy) */
const EARTH_ORBIT_SECONDS = 30;
const DAYS_PER_SECOND_REF = 365.256 / EARTH_ORBIT_SECONDS;

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function Orrery2D() {
  const paused = useSimStore((s) => s.paused);
  const speed = useSimStore((s) => s.speed);
  const showOrbits = useSimStore((s) => s.showOrbits);
  const showLabels = useSimStore((s) => s.showLabels && !s.photoMode);
  const showBelt = useSimStore((s) => s.showBelt);
  const selectedBodyId = useSimStore((s) => s.selectedBodyId);
  const selectBody = useSimStore((s) => s.selectBody);
  const locale = useSimStore((s) => s.locale);
  const t = getTranslations(locale);

  const safeSpeed = Math.max(speed, 0.05);
  const playState = paused ? 'paused' : 'running';

  const stars = useMemo(() => {
    const rng = seeded(2026);
    return Array.from({ length: 180 }, () => ({
      x: (rng() - 0.5) * 900,
      y: (rng() - 0.5) * 900,
      r: 0.4 + rng() * 1.1,
      o: 0.2 + rng() * 0.7,
    }));
  }, []);

  // True annular asteroid belt between Mars (r=100) and Jupiter (r=158)
  const asteroids = useMemo(() => {
    const rng = seeded(9001);
    return Array.from({ length: 200 }, () => {
      const a = rng() * Math.PI * 2;
      const r = 117 + rng() * 24;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        r: 0.7 + rng() * 0.9,
        o: 0.35 + rng() * 0.5,
      };
    });
  }, []);

  const moonDuration = EARTH_MOON_PERIOD_DAYS / DAYS_PER_SECOND_REF / safeSpeed;
  const asteroidDuration = 140 / safeSpeed;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 50% 45%, #0f1b30 0%, #05060b 78%)',
      }}
    >
      <svg
        viewBox="-430 -430 860 860"
        className="h-full w-full max-w-[100vw] max-h-[100vh] select-none"
        role="img"
        aria-label="2D Solar System Orrery"
        onClick={() => selectBody(null)}
      >
        <defs>
          <radialGradient id="orrery-sun-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff3b0" />
            <stop offset="45%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#ea580c" />
          </radialGradient>
          <radialGradient id="orrery-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g>
          {stars.map((st, idx) => (
            <circle key={idx} cx={st.x} cy={st.y} r={st.r} fill="#fff" opacity={st.o} />
          ))}
        </g>

        {showBelt && (
          <g
            style={{
              transformOrigin: '0px 0px',
              animation: `orrery-spin ${asteroidDuration}s linear infinite`,
              animationPlayState: playState,
              willChange: 'transform',
            }}
          >
            {asteroids.map((ast, idx) => (
              <circle key={idx} cx={ast.x} cy={ast.y} r={ast.r} fill="#cbd5e1" opacity={ast.o} />
            ))}
          </g>
        )}

        {showOrbits &&
          PLANETS_DATA.map((b) => {
            const ox = b.orrery.offsetX ?? 0;
            const oy = b.orrery.offsetY ?? 0;
            const isSelected = selectedBodyId === b.id;
            return (
              <circle
                key={`orbit-${b.id}`}
                cx={ox}
                cy={oy}
                r={b.orrery.orbitRadius}
                fill="none"
                stroke={isSelected ? '#38bdf8' : 'rgba(148, 163, 184, 0.24)'}
                strokeWidth={isSelected ? 1.6 : 1}
                strokeDasharray={b.id === 'pluto' ? '4 4' : undefined}
              />
            );
          })}

        {/* Sun */}
        <g
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            selectBody(SUN_DATA.id);
          }}
        >
          <circle cx={0} cy={0} r={54} fill="url(#orrery-sun-glow)" />
          <circle cx={0} cy={0} r={SUN_DATA.orrery.bodyRadius} fill="url(#orrery-sun-grad)" />
        </g>

        {/* All 8 planets + Pluto */}
        {PLANETS_DATA.map((b, idx) => {
          const duration = b.orbitalPeriodDays / DAYS_PER_SECOND_REF / safeSpeed;
          const ox = b.orrery.offsetX ?? 0;
          const oy = b.orrery.offsetY ?? 0;
          const r = b.orrery.orbitRadius;
          const bodyR = b.orrery.bodyRadius;
          const startPhase = -(idx * 0.9) * duration;
          const isSelected = selectedBodyId === b.id;

          return (
            <g
              key={b.id}
              style={{
                transformBox: 'view-box',
                transformOrigin: `${ox}px ${oy}px`,
                animation: `orrery-spin ${duration}s linear infinite`,
                animationDelay: `${startPhase}s`,
                animationPlayState: playState,
                willChange: 'transform',
              }}
            >
              <g
                transform={`translate(${ox}, ${oy - r})`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  selectBody(b.id);
                }}
              >
                <circle r={Math.max(bodyR + 8, 12)} fill="transparent" />

                {isSelected && (
                  <circle
                    r={bodyR + 5.5}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={1.3}
                    opacity={0.95}
                  />
                )}

                {b.id === 'saturn' && (
                  <ellipse
                    rx={bodyR * 1.95}
                    ry={bodyR * 0.56}
                    fill="none"
                    stroke="#d2bc93"
                    strokeWidth={2.6}
                    transform="rotate(-24)"
                    opacity={0.85}
                  />
                )}

                <circle r={bodyR} fill={b.color} />

                <path
                  d={`M ${-bodyR} 0 A ${bodyR} ${bodyR} 0 0 1 ${bodyR} 0 Z`}
                  fill="rgba(5, 6, 15, 0.42)"
                />

                {b.id === 'earth' && (
                  <g
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      animation: `orrery-spin ${moonDuration}s linear infinite`,
                      animationPlayState: playState,
                      willChange: 'transform',
                    }}
                  >
                    <circle cx={0} cy={0} r={14} fill="none" pointerEvents="none" />
                    <circle cx={0} cy={-12} r={1.8} fill="#cbd5e1" />
                  </g>
                )}

                {showLabels && (
                  <g transform={`translate(0, ${bodyR + 14})`}>
                    <g
                      style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                        animation: `orrery-counter-spin ${duration}s linear infinite`,
                        animationDelay: `${startPhase}s`,
                        animationPlayState: playState,
                        willChange: 'transform',
                      }}
                    >
                      <text
                        y={0}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="10"
                        fill={isSelected ? '#e0f2fe' : '#a8b3c7'}
                        fontWeight={isSelected ? '600' : '400'}
                      >
                        {t.bodies[b.id] ?? b.name}
                      </text>
                    </g>
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
