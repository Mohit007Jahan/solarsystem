export type Locale = 'en' | 'bn';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  tab3d: string;
  tab3dShort: string;
  tabEarth: string;
  tabEarthShort: string;
  tab2d: string;
  tab2dShort: string;
  tabEclipse: string;
  tabEclipseShort: string;
  search: string;
  worlds: string;
  tour: string;
  stopTour: string;
  layers: string;
  reset: string;
  quiz: string;
  photo: string;
  exitPhoto: string;
  capturePng: string;
  share: string;
  copied: string;
  sceneLayers: string;
  explorerScale: string;
  trueScale: string;
  orbits: string;
  labels: string;
  moons: string;
  asteroidBelt: string;
  kuiperBelt: string;
  tiltAxes: string;
  comet: string;
  missions: string;
  constellations: string;
  liveToday: string;
  todaysSky: string;
  quality: string;
  qualityLow: string;
  qualityBalanced: string;
  qualityHigh: string;
  events: string;
  compareWith: string;
  compareWorlds: string;
  diameter: string;
  distance: string;
  gravity: string;
  orbitSpeed: string;
  day: string;
  year: string;
  escapeVel: string;
  temp: string;
  solarDistance: string;
  prev: string;
  next: string;
  tourWorlds: string;
  yourStats: string;
  earthWeightKg: string;
  earthAgeYrs: string;
  weightHere: string;
  ageHere: string;
  yrs: string;
  close: string;
  muteAudio: string;
  enableAudio: string;
  eclipseCaption: string;
  shortcutsHint: string;
  quizTitle: string;
  quizScore: string;
  quizNext: string;
  quizRestart: string;
  quizComplete: string;
  quizCorrect: string;
  quizWrong: string;
  quizInspect: string;
  bodies: Record<string, string>;
}

const EN: Translations = {
  appTitle: 'Solar System',
  appSubtitle: 'Observatory · 3D & 2D',
  tab3d: '3D Solar System',
  tab3dShort: '3D',
  tabEarth: 'Earth & Moon',
  tabEarthShort: 'Earth',
  tab2d: '2D Orrery',
  tab2dShort: '2D',
  tabEclipse: 'Eclipse',
  tabEclipseShort: 'Eclipse',
  search: 'Search',
  worlds: 'Worlds',
  tour: 'Tour',
  stopTour: 'Stop',
  layers: 'Layers',
  reset: 'Reset',
  quiz: 'Quiz',
  photo: 'Photo',
  exitPhoto: 'Exit Photo Mode',
  capturePng: 'Save PNG',
  share: 'Share',
  copied: 'Copied!',
  sceneLayers: 'Scene Layers',
  explorerScale: 'Explorer Scale',
  trueScale: 'True Proportions',
  orbits: 'Orbits',
  labels: 'Labels',
  moons: 'Moons',
  asteroidBelt: 'Asteroid Belt',
  kuiperBelt: 'Kuiper Belt',
  tiltAxes: 'Tilt Axes',
  comet: "Halley's Comet",
  missions: 'Missions',
  constellations: 'Constellations',
  liveToday: 'Live J2000 ON',
  todaysSky: "Today's Sky",
  quality: 'Quality',
  qualityLow: 'low',
  qualityBalanced: 'balanced',
  qualityHigh: 'high',
  events: 'Historical Events',
  compareWith: 'Compare with',
  compareWorlds: 'Compare Worlds',
  diameter: 'Diameter',
  distance: 'Distance',
  gravity: 'Gravity',
  orbitSpeed: 'Orbit Speed',
  day: 'Day',
  year: 'Year',
  escapeVel: 'Escape Vel.',
  temp: 'Temp',
  solarDistance: 'Solar Distance (Log)',
  prev: 'Prev',
  next: 'Next',
  tourWorlds: 'Tour Worlds',
  yourStats: 'Your Weight & Age Here',
  earthWeightKg: 'Weight (kg)',
  earthAgeYrs: 'Age (yrs)',
  weightHere: 'Weight',
  ageHere: 'Age',
  yrs: 'yrs',
  close: 'Close',
  muteAudio: 'Mute ambient audio',
  enableAudio: 'Enable ambient space audio',
  eclipseCaption: 'Orbital phase & eclipse simulation · GPU-composited',
  shortcutsHint: 'Drag 360° · Scroll zoom · Space Pause · ←/→ Tour · Ctrl+K Search · H Photo · Esc Reset',
  quizTitle: 'Cosmic Quiz',
  quizScore: 'Score',
  quizNext: 'Next Question',
  quizRestart: 'Play Again',
  quizComplete: 'Quiz Complete!',
  quizCorrect: 'Correct!',
  quizWrong: 'Not quite — answer:',
  quizInspect: 'Fly to World',
  bodies: {
    sun: 'Sun',
    mercury: 'Mercury',
    venus: 'Venus',
    earth: 'Earth',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluto',
  },
};

const BN: Translations = {
  appTitle: 'সৌরজগৎ',
  appSubtitle: 'পর্যবেক্ষণাগার · 3D ও 2D',
  tab3d: '3D সৌরজগৎ',
  tab3dShort: '3D',
  tabEarth: 'পৃথিবী ও চাঁদ',
  tabEarthShort: 'পৃথিবী',
  tab2d: '2D অরেরি',
  tab2dShort: '2D',
  tabEclipse: 'গ্রহণ',
  tabEclipseShort: 'গ্রহণ',
  search: 'খুঁজুন',
  worlds: 'জগৎসমূহ',
  tour: 'ভ্রমণ',
  stopTour: 'থামান',
  layers: 'স্তর',
  reset: 'রিসেট',
  quiz: 'কুইজ',
  photo: 'ছবি',
  exitPhoto: 'ফটো মোড বন্ধ করুন',
  capturePng: 'PNG সংরক্ষণ',
  share: 'শেয়ার',
  copied: 'কপি হয়েছে!',
  sceneLayers: 'দৃশ্যের স্তরসমূহ',
  explorerScale: 'এক্সপ্লোরার স্কেল',
  trueScale: 'প্রকৃত অনুপাত',
  orbits: 'কক্ষপথ',
  labels: 'লেবেল',
  moons: 'উপগ্রহ',
  asteroidBelt: 'গ্রহাণু বেষ্টনী',
  kuiperBelt: 'কুইপার বেষ্টনী',
  tiltAxes: 'অক্ষরেখা',
  comet: 'হ্যালির ধূমকেতু',
  missions: 'মিশনসমূহ',
  constellations: 'তারামণ্ডল',
  liveToday: 'লাইভ J2000 চালু',
  todaysSky: 'আজকের আকাশ',
  quality: 'মান',
  qualityLow: 'কম',
  qualityBalanced: 'মাঝারি',
  qualityHigh: 'উচ্চ',
  events: 'ঐতিহাসিক ঘটনা',
  compareWith: 'তুলনা করুন:',
  compareWorlds: 'গ্রহ তুলনা',
  diameter: 'ব্যাস',
  distance: 'দূরত্ব',
  gravity: 'মাধ্যাকর্ষণ',
  orbitSpeed: 'কক্ষবেগ',
  day: 'দিন',
  year: 'বছর',
  escapeVel: 'মুক্তিবেগ',
  temp: 'তাপমাত্রা',
  solarDistance: 'সূর্য থেকে দূরত্ব (লগ)',
  prev: 'আগের',
  next: 'পরের',
  tourWorlds: 'গ্রহ ভ্রমণ',
  yourStats: 'এখানে আপনার ওজন ও বয়স',
  earthWeightKg: 'ওজন (কেজি)',
  earthAgeYrs: 'বয়স (বছর)',
  weightHere: 'ওজন',
  ageHere: 'বয়স',
  yrs: 'বছর',
  close: 'বন্ধ',
  muteAudio: 'সাউন্ড বন্ধ করুন',
  enableAudio: 'স্পেস অডিও চালু করুন',
  eclipseCaption: 'কক্ষপথীয় দশা ও গ্রহণ সিমুলেশন · GPU-চালিত',
  shortcutsHint: 'ড্র্যাগ 360° · স্ক্রল জুম · Space বিরতি · ←/→ ভ্রমণ · Ctrl+K খুঁজুন · H ছবি · Esc রিসেট',
  quizTitle: 'মহাকাশ কুইজ',
  quizScore: 'স্কোর',
  quizNext: 'পরবর্তী প্রশ্ন',
  quizRestart: 'আবার খেলুন',
  quizComplete: 'কুইজ সম্পন্ন!',
  quizCorrect: 'সঠিক!',
  quizWrong: 'ঠিক হয়নি — সঠিক উত্তর:',
  quizInspect: 'দেখুন',
  bodies: {
    sun: 'সূর্য',
    mercury: 'বুধ',
    venus: 'শুক্র',
    earth: 'পৃথিবী',
    mars: 'মঙ্গল',
    jupiter: 'বৃহস্পতি',
    saturn: 'শনি',
    uranus: 'ইউরেনাস',
    neptune: 'নেপচুন',
    pluto: 'প্লুটো',
  },
};

export const TRANSLATIONS: Record<Locale, Translations> = { en: EN, bn: BN };

export function getTranslations(locale: Locale): Translations {
  return TRANSLATIONS[locale];
}
