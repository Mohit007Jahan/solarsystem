import { ArrowLeftRight, X } from 'lucide-react';
import { ALL_BODIES_LIST, ALL_BODIES_MAP } from '../data/planets';
import { getTranslations } from '../i18n/translations';
import { useSimStore } from '../store/useSimStore';

export function CompareModal() {
  const selectedBodyId = useSimStore((s) => s.selectedBodyId);
  const compareBodyId = useSimStore((s) => s.compareBodyId);
  const setCompareBody = useSimStore((s) => s.setCompareBody);
  const locale = useSimStore((s) => s.locale);
  const t = getTranslations(locale);

  if (!compareBodyId) return null;
  const primary = ALL_BODIES_MAP[selectedBodyId ?? 'earth'] ?? ALL_BODIES_MAP.earth;
  const secondary = ALL_BODIES_MAP[compareBodyId] ?? ALL_BODIES_MAP.mars;

  const maxDia = Math.max(primary.diameterKmNum, secondary.diameterKmNum);
  const sizeA = Math.max(14, Math.round((primary.diameterKmNum / maxDia) * 84));
  const sizeB = Math.max(14, Math.round((secondary.diameterKmNum / maxDia) * 84));
  const ratio = (primary.diameterKmNum / secondary.diameterKmNum).toFixed(2);

  const rows = [
    { label: 'Diameter', a: primary.facts.diameterKm, b: secondary.facts.diameterKm },
    { label: 'Distance', a: `${primary.distanceAU} AU`, b: `${secondary.distanceAU} AU` },
    { label: 'Gravity', a: `${primary.gravityMs2} m/s²`, b: `${secondary.gravityMs2} m/s²` },
    {
      label: 'Escape Vel.',
      a: `${primary.escapeVelocityKms} km/s`,
      b: `${secondary.escapeVelocityKms} km/s`,
    },
    {
      label: 'Orbit Speed',
      a: `${primary.orbitalSpeedKms} km/s`,
      b: `${secondary.orbitalSpeedKms} km/s`,
    },
    { label: 'Day Length', a: primary.facts.dayLength, b: secondary.facts.dayLength },
    { label: 'Year Length', a: primary.facts.yearLength, b: secondary.facts.yearLength },
    { label: 'Moons', a: primary.facts.moons, b: secondary.facts.moons },
    { label: 'Temperature', a: primary.facts.temperature, b: secondary.facts.temperature },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={() => setCompareBody(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Compare planets"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#070b16] shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ArrowLeftRight className="h-4 w-4 text-sky-400" />
            <span>{t.compareWorlds}</span>
          </div>
          <button
            type="button"
            onClick={() => setCompareBody(null)}
            aria-label="Close comparison"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Relative sphere visual */}
        <div className="border-b border-white/10 bg-[#04070e] px-5 py-5">
          <div className="flex items-center justify-around gap-4">
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-24 w-24 items-center justify-center">
                <div
                  className="rounded-full ring-1 ring-white/25"
                  style={{
                    width: `${sizeA}px`,
                    height: `${sizeA}px`,
                    background: `radial-gradient(circle at 32% 30%, #ffffffaa, ${primary.color} 58%, #090d16 100%)`,
                    boxShadow: `0 0 24px ${primary.color}44`,
                  }}
                />
              </div>
              <span className="text-xs font-semibold text-white">
                {t.bodies[primary.id] ?? primary.name}
              </span>
            </div>

            <div className="text-center">
              <span className="block font-mono text-sm font-semibold text-sky-300">{ratio}×</span>
              <span className="text-[10px] tracking-wider text-slate-400 uppercase">diameter</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="flex h-24 w-24 items-center justify-center">
                <div
                  className="rounded-full ring-1 ring-white/25"
                  style={{
                    width: `${sizeB}px`,
                    height: `${sizeB}px`,
                    background: `radial-gradient(circle at 32% 30%, #ffffffaa, ${secondary.color} 58%, #090d16 100%)`,
                    boxShadow: `0 0 24px ${secondary.color}44`,
                  }}
                />
              </div>
              <select
                value={secondary.id}
                onChange={(e) => setCompareBody(e.target.value)}
                aria-label="Second world to compare"
                className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1 text-xs font-medium text-white outline-none focus:border-sky-400"
              >
                {ALL_BODIES_LIST.map((b) => (
                  <option key={b.id} value={b.id}>
                    {t.bodies[b.id] ?? b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Comparison metrics table */}
        <div className="max-h-72 overflow-y-auto px-5 py-3">
          <table className="w-full text-xs">
            <tbody className="divide-y divide-white/[0.06]">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="py-2 pr-3 font-medium text-slate-100">{row.a}</td>
                  <td className="py-2 text-center text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    {row.label}
                  </td>
                  <td className="py-2 pl-3 text-right font-medium text-slate-100">{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
