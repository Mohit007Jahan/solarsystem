import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Compass, RotateCcw, X, XCircle } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { useSimStore } from '../store/useSimStore';

interface QuizQuestion {
  promptEn: string;
  promptBn: string;
  options: string[];
  answerId: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    promptEn: 'Which planet spins backwards (retrograde) inside a runaway CO₂ greenhouse?',
    promptBn: 'কোন গ্রহ বিপরীত দিকে ঘোরে এবং তীব্র গ্রিনহাউস প্রভাবে সবচেয়ে উষ্ণ?',
    options: ['mercury', 'venus', 'mars', 'jupiter'],
    answerId: 'venus',
  },
  {
    promptEn: 'Which planet has the strongest surface gravity in our Solar System?',
    promptBn: 'সৌরজগতের কোন গ্রহের পৃষ্ঠের মাধ্যাকর্ষণ সবচেয়ে বেশি?',
    options: ['earth', 'saturn', 'jupiter', 'neptune'],
    answerId: 'jupiter',
  },
  {
    promptEn: 'Which ice giant is tipped sideways at a 97.8° axial tilt?',
    promptBn: 'কোন বরফ দানব ৯৭.৮° কোণে কাত হয়ে ঘোরে?',
    options: ['uranus', 'neptune', 'saturn', 'pluto'],
    answerId: 'uranus',
  },
  {
    promptEn: 'Which world has a lower average density than liquid water?',
    promptBn: 'কোন গ্রহের গড় ঘনত্ব তরল পানির চেয়েও কম?',
    options: ['jupiter', 'saturn', 'mars', 'venus'],
    answerId: 'saturn',
  },
  {
    promptEn: 'Which planet was discovered mathematically before being seen through a telescope?',
    promptBn: 'টেলিস্কোপে দেখার আগেই গাণিতিকভাবে কোন গ্রহ আবিষ্কৃত হয়?',
    options: ['uranus', 'pluto', 'neptune', 'mercury'],
    answerId: 'neptune',
  },
  {
    promptEn: 'Which rocky planet completes an orbit around the Sun in just 88 Earth days?',
    promptBn: 'কোন গ্রহ মাত্র ৮৮ দিনে সূর্যকে প্রদক্ষিণ করে?',
    options: ['mercury', 'venus', 'mars', 'earth'],
    answerId: 'mercury',
  },
  {
    promptEn: 'Which planet hosts Olympus Mons, the tallest volcano in the Solar System?',
    promptBn: 'সৌরজগতের সর্বোচ্চ আগ্নেয়গিরি অলিম্পাস মনস কোন গ্রহে অবস্থিত?',
    options: ['earth', 'venus', 'mars', 'mercury'],
    answerId: 'mars',
  },
  {
    promptEn: 'Which Kuiper Belt dwarf planet orbits at 39.5 AU with an icy heart region?',
    promptBn: '৩৯.৫ AU দূরত্বে কুইপার বেষ্টনীতে বরফের হৃদয়-আকৃতির সমভূমি কোন জগতের?',
    options: ['pluto', 'neptune', 'uranus', 'mars'],
    answerId: 'pluto',
  },
];

export function QuizModal() {
  const open = useSimStore((s) => s.quizOpen);
  const setOpen = useSimStore((s) => s.setQuizOpen);
  const locale = useSimStore((s) => s.locale);
  const selectBody = useSimStore((s) => s.selectBody);
  const setMode = useSimStore((s) => s.setMode);
  const t = getTranslations(locale);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = useMemo(() => QUESTIONS[idx], [idx]);

  if (!open) return null;

  const choose = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === current.answerId) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 >= QUESTIONS.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.quizTitle}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#070b16] shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Award className="h-4 w-4 text-amber-300" />
            <span>{t.quizTitle}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-sky-300">
              {t.quizScore}: {score}/{QUESTIONS.length}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-5">
          {finished ? (
            <div className="py-4 text-center">
              <Award className="mx-auto h-12 w-12 text-amber-300" />
              <h3 className="mt-3 text-lg font-semibold text-white">{t.quizComplete}</h3>
              <p className="mt-1 font-mono text-2xl font-bold text-sky-300">
                {score} / {QUESTIONS.length}
              </p>
              <button
                type="button"
                onClick={restart}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-2 text-xs font-semibold text-white transition hover:bg-sky-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.quizRestart}
              </button>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <span>
                  Question {idx + 1} / {QUESTIONS.length}
                </span>
                <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-400 transition-all"
                    style={{ width: `${((idx + 1) / QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>

              <p className="text-sm font-medium leading-relaxed text-white">
                {locale === 'bn' ? current.promptBn : current.promptEn}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {current.options.map((opt) => {
                  const isCorrect = opt === current.answerId;
                  const isPicked = picked === opt;
                  let cls =
                    'border-white/10 bg-white/[0.03] text-slate-200 hover:border-sky-400/50 hover:bg-sky-500/10';
                  if (picked) {
                    if (isCorrect) cls = 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100';
                    else if (isPicked) cls = 'border-rose-400/70 bg-rose-500/20 text-rose-100';
                    else cls = 'border-white/5 bg-white/[0.02] text-slate-500';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(picked)}
                      onClick={() => choose(opt)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${cls}`}
                    >
                      <span>{t.bodies[opt] ?? opt}</span>
                      {picked && isCorrect && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                      {picked && isPicked && !isCorrect && (
                        <XCircle className="h-3.5 w-3.5 text-rose-300" />
                      )}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <span className="text-xs font-medium text-slate-200">
                    {picked === current.answerId
                      ? t.quizCorrect
                      : `${t.quizWrong} ${t.bodies[current.answerId]}`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('3d');
                        selectBody(current.answerId);
                        setOpen(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25"
                    >
                      <Compass className="h-3 w-3" />
                      {t.quizInspect}
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      className="rounded-lg bg-sky-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-sky-400"
                    >
                      {t.quizNext}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
