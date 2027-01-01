import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Clock,
  Crown,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  COACH_PHRASES,
  GOAL_OPTIONS,
  type DailyHabits,
  type GoalType,
  type WorkoutDay,
} from '../data/fitness';
import { formatClock, playCoachTone } from '../utils/coachAudio';
import { ExerciseIllustration } from './ExerciseIllustration';

interface VipWorkoutSessionProps {
  day: WorkoutDay;
  goal: GoalType;
  habits: DailyHabits;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMarkExerciseDone: (key: string) => void;
  onCompleteSession: (durationMinutes: number) => void;
  onClose: () => void;
}

type SessionPhase = 'exercise' | 'between' | 'complete';

function parseSetCount(setsText: string): number {
  const match = setsText.match(/^(\d+)/);
  const n = match ? Number(match[1]) : 3;
  return Math.max(1, Math.min(6, n));
}

export function VipWorkoutSession({
  day,
  goal,
  habits,
  soundEnabled,
  onToggleSound,
  onMarkExerciseDone,
  onCompleteSession,
  onClose,
}: VipWorkoutSessionProps) {
  const initialIndex = useMemo(() => {
    const firstUndone = day.exercises.findIndex(
      (ex) => !habits.exercisesDone[`${day.id}:${ex.id}`]
    );
    return firstUndone === -1 ? 0 : firstUndone;
  }, [day, habits.exercisesDone]);

  const [phase, setPhase] = useState<SessionPhase>('exercise');
  const [exIdx, setExIdx] = useState<number>(initialIndex);
  const [setsDoneMap, setSetsDoneMap] = useState<Record<string, boolean[]>>({});
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [sessionPaused, setSessionPaused] = useState<boolean>(false);

  const [restLeftSec, setRestLeftSec] = useState<number>(0);
  const [restTotalSec, setRestTotalSec] = useState<number>(60);
  const [restRunning, setRestRunning] = useState<boolean>(false);
  const [phraseSeed, setPhraseSeed] = useState<number>(0);
  const [savedSummary, setSavedSummary] = useState<boolean>(false);

  const goalLabel = GOAL_OPTIONS.find((g) => g.key === goal)?.label ?? '';
  const currentEx = day.exercises[exIdx];
  const nextEx = day.exercises[exIdx + 1] ?? null;
  const totalExercises = day.exercises.length;
  const completedInDay = day.exercises.filter(
    (ex) => habits.exercisesDone[`${day.id}:${ex.id}`]
  ).length;
  const progressPct = Math.round(
    (Math.max(completedInDay, phase === 'complete' ? totalExercises : exIdx) /
      Math.max(1, totalExercises)) *
      100
  );

  const activePhrase =
    COACH_PHRASES[(exIdx + phraseSeed) % COACH_PHRASES.length];

  const totalSetsForCurrent = parseSetCount(currentEx.sets);
  const currentSets = setsDoneMap[currentEx.id] ?? Array(totalSetsForCurrent).fill(false);

  // Elapsed workout timer
  useEffect(() => {
    if (sessionPaused || phase === 'complete') return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionPaused, phase]);

  // Countdown rest timer (works both between sets and between exercises)
  useEffect(() => {
    if (!restRunning || sessionPaused) return;
    if (restLeftSec <= 0) {
      setRestRunning(false);
      if (soundEnabled) playCoachTone('finish');
      try {
        navigator.vibrate?.([140, 80, 140]);
      } catch {
        // Ignore
      }
      return;
    }

    const id = window.setInterval(() => {
      setRestLeftSec((prev) => {
        const next = Math.max(0, prev - 1);
        if (next > 0 && next <= 3 && soundEnabled) {
          playCoachTone('tick');
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, restLeftSec, sessionPaused, soundEnabled]);

  useEffect(() => {
    if (soundEnabled) playCoachTone('start');
  }, []);

  const startRest = (seconds: number) => {
    const safe = Math.max(15, seconds);
    setRestTotalSec(safe);
    setRestLeftSec(safe);
    setRestRunning(true);
  };

  const handleToggleSet = (setIdx: number) => {
    const copy = [...currentSets];
    const nextVal = !copy[setIdx];
    copy[setIdx] = nextVal;
    setSetsDoneMap((prev) => ({ ...prev, [currentEx.id]: copy }));

    if (nextVal) {
      const allDone = copy.every(Boolean);
      if (!allDone) {
        startRest(currentEx.restSeconds || 60);
      } else {
        handleFinishExercise();
      }
    }
  };

  const handleFinishExercise = () => {
    const exKey = `${day.id}:${currentEx.id}`;
    if (!habits.exercisesDone[exKey]) {
      onMarkExerciseDone(exKey);
    }

    if (exIdx >= totalExercises - 1) {
      setRestRunning(false);
      setPhase('complete');
      if (soundEnabled) playCoachTone('finish');
      if (!savedSummary) {
        setSavedSummary(true);
        onCompleteSession(Math.max(1, Math.round(elapsedSec / 60)));
      }
    } else {
      setPhraseSeed((prev) => prev + 1);
      setPhase('between');
      startRest(currentEx.restSeconds || 60);
    }
  };

  const handleGoNextExercise = () => {
    setRestRunning(false);
    setRestLeftSec(0);
    setExIdx((prev) => Math.min(totalExercises - 1, prev + 1));
    setPhase('exercise');
    if (soundEnabled) playCoachTone('start');
  };

  const restPct =
    restTotalSec > 0 ? Math.max(0, Math.min(100, (restLeftSec / restTotalSec) * 100)) : 0;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex flex-col bg-[#0D100F] text-[#F5F6F2]"
      role="dialog"
      aria-modal="true"
      aria-label="جلسة التدريب المباشرة VIP"
    >
      {/* Top VIP Bar */}
      <div className="border-b border-[#232B26] bg-[#111613]">
        <div className="mx-auto flex max-w-[920px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold text-[#D4F542]">
              <Crown className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">جلسة VIP مباشرة · {goalLabel}</span>
            </div>
            <p className="truncate text-sm font-bold text-[#F5F6F2]">{day.title}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="font-mono-num flex items-center gap-1.5 rounded-lg border border-[#2A352D] bg-[#0D100F] px-3 py-1.5 text-sm font-bold text-[#D4F542]">
              <Clock className="h-3.5 w-3.5" />
              {formatClock(elapsedSec)}
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A352D] bg-[#0D100F] text-[#A3ADA6] hover:text-white"
              aria-label={soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setSessionPaused((p) => !p)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A352D] bg-[#0D100F] text-[#A3ADA6] hover:text-white"
              aria-label={sessionPaused ? 'استئناف الجلسة' : 'إيقاف مؤقت'}
            >
              {sessionPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A352D] bg-[#0D100F] text-[#A3ADA6] hover:border-red-500/50 hover:text-red-300"
              aria-label="إغلاق الجلسة"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="h-1 w-full bg-[#1B221D]">
          <div
            className="h-full bg-[#D4F542] transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-[760px] space-y-6">
          {phase === 'exercise' && (
            <>
              {/* Active Exercise Card */}
              <div className="rounded-2xl border border-[#2B372E] bg-[#151A17] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#D4F542]">
                    التمرين {exIdx + 1} من {totalExercises}
                  </span>
                  <span className="text-[#9EA8A1]">{currentEx.muscle}</span>
                </div>

                <h2 className="mt-3 text-2xl font-extrabold leading-snug text-[#F5F6F2] sm:text-3xl">
                  {currentEx.name}
                </h2>

                <ExerciseIllustration
                  exerciseId={currentEx.id}
                  muscle={currentEx.muscle}
                  className="mx-auto mt-4 aspect-[220/140] w-full max-w-[380px]"
                />

                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  <div className="rounded-lg border border-[#232B26] bg-[#0D100F] px-3.5 py-2">
                    <span className="text-xs text-[#88938B]">المجموعات × التكرارات: </span>
                    <span className="font-mono-num font-bold text-[#D4F542]">{currentEx.sets}</span>
                  </div>
                  <div className="rounded-lg border border-[#232B26] bg-[#0D100F] px-3.5 py-2">
                    <span className="text-xs text-[#88938B]">الراحة المقترحة: </span>
                    <span className="font-mono-num font-bold text-[#F5F6F2]">{currentEx.rest}</span>
                  </div>
                </div>

                <div className="mt-5 border-r-2 border-[#D4F542] bg-[#0D100F]/80 px-4 py-3 text-sm leading-relaxed text-[#CBD3CD]">
                  <span className="font-bold text-[#D4F542]">نصيحة الكوتش: </span>
                  {currentEx.tip}
                </div>

                {/* Sets Tracker */}
                <div className="mt-6">
                  <p className="mb-3 text-xs font-medium text-[#9EA8A1]">
                    اضغط على كل مجموعة بعد إنهائها لتشغيل مؤقت الراحة تلقائيًا:
                  </p>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {currentSets.map((done, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => handleToggleSet(sIdx)}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition-colors ${
                          done
                            ? 'border-[#D4F542] bg-[#D4F542] text-[#0D100F]'
                            : 'border-[#2D3830] bg-[#0D100F] text-[#E4EAE6] hover:border-[#D4F542]'
                        }`}
                      >
                        {done && <Check className="h-3.5 w-3.5" />}
                        <span className="font-mono-num">مجموعة {sIdx + 1}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Inline Rest Timer Panel */}
              <div className="rounded-2xl border border-[#232B26] bg-[#151A17] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#9EA8A1]">مؤقت الراحة بين المجموعات</p>
                    <p className="font-mono-num mt-1 text-4xl font-extrabold text-[#D4F542]">
                      {restLeftSec > 0 ? formatClock(restLeftSec) : formatClock(currentEx.restSeconds)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        restRunning
                          ? setRestRunning(false)
                          : restLeftSec > 0
                            ? setRestRunning(true)
                            : startRest(currentEx.restSeconds || 60)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4F542] px-4 py-2 text-xs font-bold text-[#0D100F] hover:bg-[#C3E530]"
                    >
                      {restRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {restRunning ? 'إيقاف' : 'ابدأ المؤقت'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestLeftSec((p) => p + 15);
                        setRestTotalSec((t) => Math.max(t, restLeftSec + 15));
                      }}
                      className="font-mono-num rounded-lg border border-[#2A352D] bg-[#0D100F] px-3 py-2 text-xs font-semibold text-[#CBD3CD] hover:border-[#D4F542]"
                    >
                      +15 ث
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestRunning(false);
                        setRestLeftSec(0);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#2A352D] bg-[#0D100F] px-3 py-2 text-xs text-[#9EA8A1] hover:text-white"
                      aria-label="إعادة ضبط المؤقت"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {restLeftSec > 0 && (
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#0D100F]">
                    <div
                      className="h-full bg-[#D4F542] transition-[width] duration-300"
                      style={{ width: `${restPct}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={exIdx === 0}
                  onClick={() => {
                    setRestRunning(false);
                    setRestLeftSec(0);
                    setExIdx((p) => Math.max(0, p - 1));
                  }}
                  className="rounded-xl border border-[#232B26] bg-[#151A17] px-5 py-3 text-xs font-bold text-[#A3ADA6] hover:text-white disabled:opacity-40"
                >
                  التمرين السابق
                </button>
                <button
                  type="button"
                  onClick={handleFinishExercise}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4F542] px-6 py-3.5 text-sm font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530] sm:flex-none"
                >
                  {exIdx >= totalExercises - 1
                    ? 'إنهاء التمرينة وحفظ الإنجاز'
                    : 'أنهيت التمرين — التالي'}
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </>
          )}

          {phase === 'between' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#D4F542]/40 bg-[#151C14] p-7 text-center sm:p-9">
                <p className="text-xs font-bold text-[#D4F542]">عبارة الكوتش بين التمارين</p>
                <p className="mt-4 text-xl font-extrabold leading-relaxed text-[#F5F6F2] sm:text-2xl">
                  “{activePhrase}”
                </p>
                <button
                  type="button"
                  onClick={() => setPhraseSeed((p) => p + 1)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A3ADA6] hover:text-[#D4F542]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  عبارة تحفيزية أخرى
                </button>

                <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-[#263228] bg-[#0D100F] p-6">
                  <p className="text-xs text-[#9EA8A1]">استرح واستعد للتمرين القادم</p>
                  <p className="font-mono-num mt-2 text-6xl font-extrabold text-[#D4F542]">
                    {formatClock(restLeftSec)}
                  </p>
                  <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#1B221D]">
                    <div
                      className="h-full bg-[#D4F542] transition-[width] duration-300"
                      style={{ width: `${restPct}%` }}
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRestRunning((r) => !r)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A352D] bg-[#151A17] px-3.5 py-2 text-xs font-bold text-[#F5F6F2] hover:border-[#D4F542]"
                    >
                      {restRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {restRunning ? 'إيقاف مؤقت' : 'استئناف'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestLeftSec((p) => p + 15);
                        setRestTotalSec((t) => Math.max(t, restLeftSec + 15));
                      }}
                      className="font-mono-num rounded-lg border border-[#2A352D] bg-[#151A17] px-3.5 py-2 text-xs font-semibold text-[#CBD3CD] hover:border-[#D4F542]"
                    >
                      +15 ث راحة
                    </button>
                  </div>
                </div>

                {nextEx && (
                  <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-[#232B26] bg-[#0D100F]/80 p-4 text-right">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#88938B]">التمرين القادم</p>
                      <p className="mt-1 text-base font-bold text-[#F5F6F2]">{nextEx.name}</p>
                      <p className="font-mono-num mt-1 text-xs text-[#D4F542]">
                        {nextEx.muscle} · {nextEx.sets}
                      </p>
                    </div>
                    <ExerciseIllustration
                      exerciseId={nextEx.id}
                      muscle={nextEx.muscle}
                      className="h-[72px] w-[112px] shrink-0"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleGoNextExercise}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4F542] px-6 py-3.5 text-sm font-extrabold text-[#0D100F] hover:bg-[#C3E530] sm:w-auto"
                >
                  ابدأ التمرين التالي الآن
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {phase === 'complete' && (
            <div className="rounded-2xl border border-[#D4F542]/40 bg-[#151C14] p-8 text-center sm:p-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D4F542] text-[#0D100F]">
                <Crown className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-3xl font-extrabold text-[#F5F6F2]">
                عاش يا بطل! أنهيت تمرين اليوم
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#B2BDB5]">
                الالتزام في يوم زي ده هو اللي بيعمل الفرق الحقيقي. اشرب مية كويس، خد الكرياتين
                ووجبة بعد التمرين في وقتها.
              </p>

              <div className="mx-auto mt-7 grid max-w-md grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#232B26] bg-[#0D100F] p-4">
                  <p className="text-xs text-[#9EA8A1]">مدة الجلسة</p>
                  <p className="font-mono-num mt-1 text-2xl font-extrabold text-[#D4F542]">
                    {formatClock(elapsedSec)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#232B26] bg-[#0D100F] p-4">
                  <p className="text-xs text-[#9EA8A1]">التمارين المكتملة</p>
                  <p className="font-mono-num mt-1 text-2xl font-extrabold text-[#F5F6F2]">
                    {totalExercises} / {totalExercises}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-7 rounded-xl bg-[#D4F542] px-8 py-3.5 text-sm font-extrabold text-[#0D100F] hover:bg-[#C3E530]"
              >
                رجوع للجدول الأسبوعي
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
