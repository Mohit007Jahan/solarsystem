import type { ScaleMode, ViewMode } from '../data/planets.ts';
import type { Locale } from '../i18n/translations.ts';
import { formatDateISO, parseDateISO } from './ephemeris.ts';

export interface UrlState {
  mode?: ViewMode;
  body?: string | null;
  dateMs?: number;
  useLiveDate?: boolean;
  scaleMode?: ScaleMode;
  locale?: Locale;
}

const VALID_MODES = new Set<ViewMode>(['3d', 'earth-moon', '2d', 'eclipse']);

/** Pure parser for shareable URL query strings (safe in Node tests too) */
export function parseShareUrl(search: string, validBodyIds: Set<string>): UrlState {
  const params = new URLSearchParams(search);
  const out: UrlState = {};

  const mode = params.get('mode') as ViewMode | null;
  if (mode && VALID_MODES.has(mode)) out.mode = mode;

  const body = params.get('body');
  if (body && validBodyIds.has(body)) out.body = body;

  const date = params.get('date');
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    out.dateMs = parseDateISO(date);
    out.useLiveDate = true;
  }

  const scale = params.get('scale');
  if (scale === 'explorer' || scale === 'true') out.scaleMode = scale;

  const lang = params.get('lang');
  if (lang === 'en' || lang === 'bn') out.locale = lang;

  return out;
}

export function buildShareQuery(state: {
  mode: ViewMode;
  selectedBodyId: string | null;
  useLiveDate: boolean;
  dateMs: number;
  scaleMode: ScaleMode;
  locale: Locale;
}): string {
  const params = new URLSearchParams();
  if (state.mode !== '3d') params.set('mode', state.mode);
  if (state.selectedBodyId) params.set('body', state.selectedBodyId);
  if (state.useLiveDate) params.set('date', formatDateISO(state.dateMs));
  if (state.scaleMode !== 'explorer') params.set('scale', state.scaleMode);
  if (state.locale !== 'en') params.set('lang', state.locale);
  const q = params.toString();
  return q ? `?${q}` : '';
}
