import { ArrowLeftRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ALL_BODIES_LIST, ALL_BODIES_MAP } from '../data/planets';
import { getTranslations } from '../i18n/translations';
import { useSimStore } from '../store/useSimStore';

export function PlanetCard() {
  const selectedBodyId = useSimStore((s) => s.selectedBodyId);
  const selectBody = useSimStore((s) => s.selectBody);
  const stepSelectedBody = useSimStore((s) => s.stepSelectedBody);
  const setCompareBody = useSimStore((s) => s.setCompareBody);
  const tourActive = useSimStore((s) => s.tourActive);
  const locale = useSimStore((s) => s.locale);
  const userWeightKg = useSimStore((s) => s.userWeightKg);
  const userAgeYears = useSimStore((s) => s.userAgeYears);
  const setUserWeightKg = useSimStore((s) => s.setUserWeightKg);
  const setUserAgeYears = useSimStore((s) => s.setUserAgeYears);
  const t = getTranslations(locale);

  if (!selectedBodyId) return null;
  const body = ALL_BODIES_MAP[selectedBodyId];
  if (!body) return null;

  const index = ALL_BODIES_LIST.findIndex((b) => b.id === body.id);
  const distancePct =
    body.distanceAU === 0
      ? 0
      : Math.min(100, (Math.log10(body.distanceAU + 1) / Math.log10(40.5)) * 100);

  const defaultCompareId = body.id === 'earth' ? 'mars' : 'earth';

  // Weight & age calculation relative to Earth
  const weightHere = ((userWeightKg * body.gravityMs2) / 9.81).toFixed(1);
  const ageHere =
    body.orbitalPeriodDays > 0
      ? ((userAgeYears * 365.256) / body.orbitalPeriodDays).toFixed(2)
      : '—';

  const stats = [
    { label: t.diameter, value: body.facts.diameterKm },
    { label: t.distance, value: body.facts.distanceFromSun },
    { label: t.gravity, value: `${body.gravityMs2} m/s²` },
    { label: t.orbitSpeed, value: `${body.orbitalSpeedKms} km/s` },
    { label: t.day, value: body.facts.dayLength },
    { label: t.year, value: body.facts.yearLength },
    { label: t.escapeVel, value: `${body.escapeVelocityKms} km/s` },
    { label: t.temp, value: body.facts.temperature },
  ];

  return (
    <aside
      aria-label={`${body.name} telemetry`}
      className="fixed right-4 bottom-24 z-30 w-[calc(100vw-2rem)] max-w-[20.5rem] overflow-hidden rounded-2xl border border-white/[0.12] bg-[#060a14]/94 shadow-2xl shadow-black/60 sm:top-20 sm:right-5 sm:bottom-auto"
    >
      <div className="flex items-start justify-between border-b border-white/[0.08] p-4">
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 shrink-0 rounded-full ring-2 ring-white/20"
            style={{
              background: `radial-gradient(circle at 32% 30%, #ffffff99, ${body.color} 55%, #090d16 100%)`,
              boxShadow: `0 0 18px ${body.color}55`,
            }}
          />
          <div>
            <h2 className="text-base font-semibold leading-tight text-white">
              {t.bodies[body.id] ?? body.name}
            </h2>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="rounded-md bg-sky-500/18 px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-sky-300 uppercase">
                {body.category}
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                {index + 1}/{ALL_BODIES_LIST.length}
              </span>
              {tourActive && (
                <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
                  {t.tour}
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => selectBody(null)}
          aria-label={t.close}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-[54vh] overflow-y-auto p-4">
        <p className="text-xs leading-relaxed text-slate-300">{body.facts.summary}</p>

        <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">
          <div className="flex items-center justify-between text-[10px] font-medium tracking-wider text-slate-400 uppercase">
            <span>{t.solarDistance}</span>
            <span className="font-mono text-sky-300">{body.distanceAU} AU</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(distancePct, body.distanceAU === 0 ? 4 : 8)}%`,
                backgroundColor: body.color,
              }}
            />
          </div>
        </div>

        {/* Weight & Age Calculator */}
        <div className="mt-3 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] p-2.5">
          <div className="mb-1.5 text-[9px] font-semibold tracking-[0.12em] text-sky-300 uppercase">
            {t.yourStats}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-slate-400">
              {t.earthWeightKg}
              <input
                type="number"
                min={1}
                max={500}
                value={userWeightKg}
                onChange={(e) => setUserWeightKg(Number(e.target.value))}
                className="mt-0.5 w-full rounded-lg border border-white/10 bg-slate-900/90 px-2 py-1 font-mono text-[11px] text-white outline-none focus:border-sky-400"
              />
            </label>
            <label className="text-[10px] text-slate-400">
              {t.earthAgeYrs}
              <input
                type="number"
                min={0.1}
                max={150}
                value={userAgeYears}
                onChange={(e) => setUserAgeYears(Number(e.target.value))}
                className="mt-0.5 w-full rounded-lg border border-white/10 bg-slate-900/90 px-2 py-1 font-mono text-[11px] text-white outline-none focus:border-sky-400"
              />
            </label>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-white/[0.08] pt-1.5 text-[11px]">
            <span className="text-slate-300">
              {t.weightHere}: <strong className="font-mono text-white">{weightHere} kg</strong>
            </span>
            <span className="text-slate-300">
              {t.ageHere}:{' '}
              <strong className="font-mono text-white">
                {ageHere === '—' ? '—' : `${ageHere} ${t.yrs}`}
              </strong>
            </span>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-2">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2"
            >
              <dt className="text-[9px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                {item.label}
              </dt>
              <dd className="mt-0.5 text-[11px] font-medium text-slate-100">{item.value}</dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={() => setCompareBody(defaultCompareId)}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/12 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/22"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>
            {t.compareWith} {t.bodies[defaultCompareId] ?? ALL_BODIES_MAP[defaultCompareId].name}
          </span>
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.08] bg-white/[0.02] px-3 py-2">
        <button
          type="button"
          onClick={() => stepSelectedBody(-1)}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          {t.prev}
        </button>
        <span className="text-[10px] tracking-wider text-slate-500 uppercase">{t.tourWorlds}</span>
        <button
          type="button"
          onClick={() => stepSelectedBody(1)}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
        >
          {t.next}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
