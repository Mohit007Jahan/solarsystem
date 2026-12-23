import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CircleDot,
  Compass,
  Globe,
  Orbit,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_BODIES_LIST } from '../data/planets';
import { useSimStore } from '../store/useSimStore';

interface PaletteItem {
  id: string;
  label: string;
  sublabel: string;
  group: 'Worlds' | 'Views' | 'Actions';
  color?: string;
  icon: 'body' | '3d' | 'earth' | '2d' | 'eclipse' | 'action';
  action: () => void;
}

export function CommandPalette() {
  const open = useSimStore((s) => s.searchOpen);
  const setOpen = useSimStore((s) => s.setSearchOpen);
  const setMode = useSimStore((s) => s.setMode);
  const selectBody = useSimStore((s) => s.selectBody);
  const toggleTour = useSimStore((s) => s.toggleTour);
  const toggleAxes = useSimStore((s) => s.toggleAxes);
  const toggleComet = useSimStore((s) => s.toggleComet);
  const toggleMissions = useSimStore((s) => s.toggleMissions);
  const toggleConstellations = useSimStore((s) => s.toggleConstellations);
  const togglePhotoMode = useSimStore((s) => s.togglePhotoMode);
  const toggleAudio = useSimStore((s) => s.toggleAudio);
  const toggleLocale = useSimStore((s) => s.toggleLocale);
  const setQuizOpen = useSimStore((s) => s.setQuizOpen);
  const setUseLiveDate = useSimStore((s) => s.setUseLiveDate);
  const setDateMs = useSimStore((s) => s.setDateMs);
  const triggerCameraReset = useSimStore((s) => s.triggerCameraReset);

  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const bodyItems: PaletteItem[] = ALL_BODIES_LIST.map((b) => ({
      id: `body-${b.id}`,
      label: b.name,
      sublabel: `${b.category} · ${b.distanceAU === 0 ? 'Center' : `${b.distanceAU} AU`}`,
      group: 'Worlds',
      color: b.color,
      icon: 'body',
      action: () => {
        const currentMode = useSimStore.getState().mode;
        if (currentMode !== '3d' && currentMode !== '2d') setMode('3d');
        selectBody(b.id);
      },
    }));

    const viewItems: PaletteItem[] = [
      {
        id: 'view-3d',
        label: '3D Solar System',
        sublabel: 'Interactive WebGL orbit view',
        group: 'Views',
        icon: '3d',
        action: () => setMode('3d'),
      },
      {
        id: 'view-earth',
        label: 'Earth & Moon',
        sublabel: 'Focused 3D lunar system',
        group: 'Views',
        icon: 'earth',
        action: () => setMode('earth-moon'),
      },
      {
        id: 'view-2d',
        label: '2D Orrery',
        sublabel: 'Accurate-period SVG diagram',
        group: 'Views',
        icon: '2d',
        action: () => setMode('2d'),
      },
      {
        id: 'view-eclipse',
        label: 'Eclipse Simulation',
        sublabel: 'Orbital shadow phase view',
        group: 'Views',
        icon: 'eclipse',
        action: () => setMode('eclipse'),
      },
    ];

    const actionItems: PaletteItem[] = [
      {
        id: 'act-today',
        label: "Jump to Today's Sky (J2000)",
        sublabel: 'Position planets at real current date',
        group: 'Actions',
        icon: 'action',
        action: () => {
          setMode('3d');
          setDateMs(Date.now());
          setUseLiveDate(true);
        },
      },
      {
        id: 'act-tour',
        label: 'Start / Stop Guided Tour',
        sublabel: 'Auto-fly from Sun to Pluto',
        group: 'Actions',
        icon: 'action',
        action: () => {
          if (useSimStore.getState().mode !== '3d') setMode('3d');
          toggleTour();
        },
      },
      {
        id: 'act-axes',
        label: 'Toggle Axial Tilt Rods',
        sublabel: 'Show planetary spin axes',
        group: 'Actions',
        icon: 'action',
        action: () => toggleAxes(),
      },
      {
        id: 'act-comet',
        label: "Toggle Halley's Comet",
        sublabel: 'Dynamic solar-wind ion tail',
        group: 'Actions',
        icon: 'action',
        action: () => toggleComet(),
      },
      {
        id: 'act-missions',
        label: 'Toggle Deep-Space Missions',
        sublabel: 'Voyager 1/2, JWST, Parker, New Horizons',
        group: 'Actions',
        icon: 'action',
        action: () => toggleMissions(),
      },
      {
        id: 'act-constellations',
        label: 'Toggle Constellation Dome',
        sublabel: 'Outer celestial wireframe patterns',
        group: 'Actions',
        icon: 'action',
        action: () => toggleConstellations(),
      },
      {
        id: 'act-quiz',
        label: 'Open Cosmic Quiz',
        sublabel: 'Test your Solar System knowledge',
        group: 'Actions',
        icon: 'action',
        action: () => setQuizOpen(true),
      },
      {
        id: 'act-photo',
        label: 'Toggle Photo / Poster Mode',
        sublabel: 'Hide HUD and save clean PNG',
        group: 'Actions',
        icon: 'action',
        action: () => togglePhotoMode(),
      },
      {
        id: 'act-audio',
        label: 'Toggle Ambient Space Audio',
        sublabel: 'Synthesized cosmic soundscape',
        group: 'Actions',
        icon: 'action',
        action: () => toggleAudio(),
      },
      {
        id: 'act-lang',
        label: 'Switch Language (EN / বাংলা)',
        sublabel: 'Toggle English and Bangla UI',
        group: 'Actions',
        icon: 'action',
        action: () => toggleLocale(),
      },
      {
        id: 'act-reset',
        label: 'Reset Camera View',
        sublabel: 'Return to panoramic framing',
        group: 'Actions',
        icon: 'action',
        action: () => triggerCameraReset(),
      },
    ];

    return [...bodyItems, ...viewItems, ...actionItems];
  }, [
    selectBody,
    setDateMs,
    setMode,
    setQuizOpen,
    setUseLiveDate,
    toggleAudio,
    toggleAxes,
    toggleComet,
    toggleConstellations,
    toggleLocale,
    toggleMissions,
    togglePhotoMode,
    toggleTour,
    triggerCameraReset,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.sublabel.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  if (!open) return null;

  const runItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    item.action();
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick jump search"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#070b16] shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-sky-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                runItem(filtered[activeIdx]);
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
            placeholder="Jump to planet, view, or action..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 && (
            <li className="px-4 py-8 text-center text-xs text-slate-400">
              No matching worlds or actions.
            </li>
          )}
          {filtered.map((item, idx) => (
            <li key={item.id}>
              <button
                type="button"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => runItem(item)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                  idx === activeIdx ? 'bg-sky-500/20 text-white' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon === 'body' ? (
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-white/25"
                      style={{ backgroundColor: item.color }}
                    />
                  ) : item.icon === '3d' ? (
                    <Orbit className="h-4 w-4 text-sky-400" />
                  ) : item.icon === 'earth' ? (
                    <Globe className="h-4 w-4 text-sky-400" />
                  ) : item.icon === '2d' ? (
                    <CircleDot className="h-4 w-4 text-sky-400" />
                  ) : item.icon === 'eclipse' ? (
                    <Sparkles className="h-4 w-4 text-amber-300" />
                  ) : item.id === 'act-tour' ? (
                    <Play className="h-4 w-4 text-emerald-400" />
                  ) : item.id === 'act-reset' ? (
                    <RotateCcw className="h-4 w-4 text-slate-400" />
                  ) : (
                    <Compass className="h-4 w-4 text-sky-400" />
                  )}
                  <span>
                    <span className="block text-xs font-medium">{item.label}</span>
                    <span className="block text-[10px] text-slate-400">{item.sublabel}</span>
                  </span>
                </span>
                <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-slate-400 uppercase">
                  {item.group}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
