import { useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';
import { ALL_BODIES_LIST } from '../data/planets';
import { getTranslations } from '../i18n/translations';
import { useSimStore } from '../store/useSimStore';

/** Left-hand explorer rail (desktop) + slide-over drawer (mobile) */
export function PlanetRail() {
  const [collapsed, setCollapsed] = useState(false);
  const selectedBodyId = useSimStore((s) => s.selectedBodyId);
  const selectBody = useSimStore((s) => s.selectBody);
  const mobileWorldsOpen = useSimStore((s) => s.mobileWorldsOpen);
  const setMobileWorldsOpen = useSimStore((s) => s.setMobileWorldsOpen);
  const locale = useSimStore((s) => s.locale);
  const t = getTranslations(locale);

  const worldList = (
    <ul className="max-h-[calc(100vh-15rem)] overflow-y-auto border-t border-white/[0.07] p-1.5">
      {ALL_BODIES_LIST.map((body) => {
        const active = selectedBodyId === body.id;
        return (
          <li key={body.id}>
            <button
              type="button"
              onClick={() => selectBody(active ? null : body.id)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                active
                  ? 'bg-sky-500/22 font-semibold text-white ring-1 ring-sky-400/45'
                  : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/25"
                  style={{
                    backgroundColor: body.color,
                    boxShadow: active ? `0 0 8px ${body.color}` : undefined,
                  }}
                />
                <span>{t.bodies[body.id] ?? body.name}</span>
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                {body.distanceAU === 0 ? '★' : `${body.distanceAU} AU`}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside
        aria-label="Celestial body navigator"
        className="pointer-events-none fixed top-20 left-5 z-20 hidden flex-col items-start sm:flex"
      >
        <div className="pointer-events-auto overflow-hidden rounded-2xl border border-white/[0.09] bg-[#060a14]/90 shadow-xl shadow-black/40">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="flex w-full items-center justify-between gap-3 px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-slate-300 uppercase transition hover:bg-white/[0.05] hover:text-white"
          >
            <span className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-sky-400" />
              {!collapsed && <span>{t.worlds} ({ALL_BODIES_LIST.length})</span>}
            </span>
            {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>

          {!collapsed && <div className="w-44">{worldList}</div>}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileWorldsOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-black/60 sm:hidden"
          onClick={() => setMobileWorldsOpen(false)}
        >
          <div
            className="w-full overflow-hidden rounded-t-2xl border-t border-white/15 bg-[#070b16] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <span className="flex items-center gap-2 text-xs font-semibold tracking-wider text-white uppercase">
                <Compass className="h-4 w-4 text-sky-400" />
                {t.worlds} ({ALL_BODIES_LIST.length})
              </span>
              <button
                type="button"
                onClick={() => setMobileWorldsOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[55vh] overflow-y-auto pb-4">{worldList}</div>
          </div>
        </div>
      )}
    </>
  );
}
