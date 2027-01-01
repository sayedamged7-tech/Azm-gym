import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Dumbbell,
  Flame,
  Home,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  buildForearmsDay,
  buildHomeForearmsDay,
  buildHomeWorkoutSplit,
  buildTricepsDay,
  buildWorkoutSplit,
  COACH_PHRASES,
  countDaySets,
  FITNESS_IMAGES,
  GOAL_OPTIONS,
  GOAL_WORKOUT_PROFILES,
  type DailyHabits,
  type ExerciseItem,
  type Gender,
  type GoalType,
  type GymReminderSettings,
  type UserProfile,
  type WorkoutLocation,
  type WorkoutStats,
} from '../data/fitness';
import { formatClock, playCoachTone } from '../utils/coachAudio';
import { ExerciseDiagramModal, ExerciseIllustration } from './ExerciseIllustration';
import { VipWorkoutSession } from './VipWorkoutSession';

interface WorkoutSplitViewProps {
  profile: UserProfile;
  habits: DailyHabits;
  reminderSettings: GymReminderSettings;
  workoutStats: WorkoutStats;
  autoStartVip: boolean;
  onClearAutoStartVip: () => void;
  onChangeDays: (days: 3 | 4 | 5 | 6) => void;
  onChangeGoal: (goal: GoalType) => void;
  onChangeLocation: (location: WorkoutLocation) => void;
  onChangeGender: (gender: Gender) => void;
  onToggleExercise: (key: string) => void;
  onUpdateReminder: (patch: Partial<GymReminderSettings>) => void;
  onCompleteSession: (durationMinutes: number) => void;
  onTriggerArrivalTest: () => void;
  onGoToGoal: () => void;
}

const WEEKDAYS: Array<{ idx: number; label: string }> = [
  { idx: 6, label: 'سبت' },
  { idx: 0, label: 'أحد' },
  { idx: 1, label: 'اثنين' },
  { idx: 2, label: 'ثلاثاء' },
  { idx: 3, label: 'أربعاء' },
  { idx: 4, label: 'خميس' },
  { idx: 5, label: 'جمعة' },
];

export function WorkoutSplitView({
  profile,
  habits,
  reminderSettings,
  workoutStats,
  autoStartVip,
  onClearAutoStartVip,
  onChangeDays,
  onChangeGoal,
  onChangeLocation,
  onChangeGender,
  onToggleExercise,
  onUpdateReminder,
  onCompleteSession,
  onTriggerArrivalTest,
  onGoToGoal,
}: WorkoutSplitViewProps) {
  const isHome = profile.workoutLocation === 'home';

  const weeklySplit = useMemo(
    () =>
      isHome
        ? buildHomeWorkoutSplit(profile.daysPerWeek, profile.goal, profile.gender)
        : buildWorkoutSplit(profile.daysPerWeek, profile.goal),
    [isHome, profile.daysPerWeek, profile.goal, profile.gender]
  );
  const forearmsDay = useMemo(
    () => (isHome ? buildHomeForearmsDay(profile.goal) : buildForearmsDay(profile.goal)),
    [isHome, profile.goal]
  );
  const tricepsDay = useMemo(() => buildTricepsDay(profile.goal), [profile.goal]);
  const days = useMemo(
    () => (isHome ? [...weeklySplit, forearmsDay] : [...weeklySplit, forearmsDay, tricepsDay]),
    [isHome, weeklySplit, forearmsDay, tricepsDay]
  );

  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [vipOpen, setVipOpen] = useState(false);
  const [diagramEx, setDiagramEx] = useState<ExerciseItem | null>(null);

  // Quick inline rest timer for browsing mode
  const [quickTimerExId, setQuickTimerExId] = useState<string | null>(null);
  const [quickLeftSec, setQuickLeftSec] = useState(0);
  const [quickRunning, setQuickRunning] = useState(false);

  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const safeIdx = Math.min(selectedDayIdx, days.length - 1);
  const activeDay = days[safeIdx];
  const activeTotalSets = countDaySets(activeDay);
  const goalMeta = GOAL_OPTIONS.find((g) => g.key === profile.goal) ?? GOAL_OPTIONS[0];
  const goalRule = GOAL_WORKOUT_PROFILES[profile.goal];

  useEffect(() => {
    if (autoStartVip) {
      const splitCount = Math.max(1, weeklySplit.length);
      setSelectedDayIdx(new Date().getDay() % splitCount);
      setVipOpen(true);
      onClearAutoStartVip();
    }
  }, [autoStartVip, weeklySplit.length, onClearAutoStartVip]);

  useEffect(() => {
    if (!quickRunning) return;
    if (quickLeftSec <= 0) {
      setQuickRunning(false);
      if (reminderSettings.soundEnabled) playCoachTone('finish');
      try {
        navigator.vibrate?.([120, 60, 120]);
      } catch {
        // Ignore
      }
      return;
    }
    const id = window.setInterval(() => {
      setQuickLeftSec((prev) => {
        const next = Math.max(0, prev - 1);
        if (next > 0 && next <= 3 && reminderSettings.soundEnabled) {
          playCoachTone('tick');
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [quickRunning, quickLeftSec, reminderSettings.soundEnabled]);

  const completedCount = activeDay.exercises.filter(
    (ex) => habits.exercisesDone[`${activeDay.id}:${ex.id}`]
  ).length;
  const pct = Math.round((completedCount / Math.max(1, activeDay.exercises.length)) * 100);

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        playCoachTone('reminder');
      }
    } catch {
      // Ignore
    }
  };

  const handleToggleWeekday = (dayIdx: number) => {
    const exists = reminderSettings.activeDays.includes(dayIdx);
    const nextDays = exists
      ? reminderSettings.activeDays.filter((d) => d !== dayIdx)
      : [...reminderSettings.activeDays, dayIdx];
    onUpdateReminder({ activeDays: nextDays });
  };

  const startQuickTimer = (exId: string, seconds: number) => {
    if (quickTimerExId === exId && quickRunning) {
      setQuickRunning(false);
      return;
    }
    setQuickTimerExId(exId);
    setQuickLeftSec(Math.max(15, seconds));
    setQuickRunning(true);
    if (reminderSettings.soundEnabled) playCoachTone('start');
  };

  return (
    <div className="space-y-8">
      {/* Header Split: Auto Goal Program + Image */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#2B372E] bg-[#151A17] p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4F542]">
                <Crown className="h-3.5 w-3.5" />
                برنامج عزم VIP · {goalRule.badge}
              </p>
              <button
                type="button"
                onClick={onGoToGoal}
                className="text-xs font-semibold text-[#A3ADA6] underline-offset-4 hover:text-[#D4F542] hover:underline"
              >
                تغيير الهدف ({goalMeta.label})
              </button>
            </div>
            <h1 className="mt-2 text-3xl font-extrabold text-[#F5F6F2]">
              {isHome
                ? `تمارين في البيت بدون أدوات (${profile.gender === 'female' ? 'بنات' : 'رجالة'})`
                : 'تمارينك محددة تلقائيًا على هدفك'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">
              {isHome
                ? profile.gender === 'female'
                  ? 'خطة منزلية مجانية 100% بدون جيم أو معدات — مخصصة لشد ونحت الجسم وخسارة الدهون بأمان.'
                  : 'خطة منزلية مجانية 100% بوزن الجسم وفوطة فقط — لخسارة دهون البطن وتقوية العضلات بدون اشتراك جيم.'
                : goalRule.strategy}
            </p>

            {/* Location & Gender Quick Switch */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-[#2A352D] bg-[#0D100F] p-1">
                <button
                  type="button"
                  onClick={() => {
                    onChangeLocation('gym');
                    setSelectedDayIdx(0);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                    !isHome
                      ? 'bg-[#D4F542] text-[#0D100F]'
                      : 'text-[#9EA8A1] hover:text-white'
                  }`}
                >
                  <Dumbbell className="h-3.5 w-3.5" />
                  في الجيم
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeLocation('home');
                    setSelectedDayIdx(0);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                    isHome
                      ? 'bg-[#D4F542] text-[#0D100F]'
                      : 'text-[#9EA8A1] hover:text-white'
                  }`}
                >
                  <Home className="h-3.5 w-3.5" />
                  في البيت (مجاني)
                </button>
              </div>

              <div className="inline-flex rounded-xl border border-[#2A352D] bg-[#0D100F] p-1">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      onChangeGender(g);
                      setSelectedDayIdx(0);
                    }}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                      profile.gender === g
                        ? 'bg-[#1F2B1A] text-[#D4F542] border border-[#D4F542]/40'
                        : 'text-[#9EA8A1] hover:text-white'
                    }`}
                  >
                    {g === 'female' ? 'بنات' : 'رجالة'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 text-xs text-[#CBD3CD] sm:grid-cols-2">
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] px-3 py-2">
                <span className="text-[#88938B]">الحجم والمجموعات: </span>
                {goalRule.setsSummary}
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] px-3 py-2">
                <span className="text-[#88938B]">التكرارات والراحة: </span>
                {goalRule.repsSummary}
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] px-3 py-2">
                <span className="text-[#88938B]">الإيقاع: </span>
                {goalRule.tempo}
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] px-3 py-2">
                <span className="text-[#88938B]">توصية الختام: </span>
                {goalRule.cardioNote}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4 border-t border-[#232B26] pt-5">
            {/* Inline Goal Switcher for Instant Volume Recalculation */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#A3ADA6]">
                هدف التمرين (يغيّر التمارين والمجموعات فورًا)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {GOAL_OPTIONS.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => onChangeGoal(g.key)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      profile.goal === g.key
                        ? 'border-[#D4F542] bg-[#D4F542] text-[#0D100F]'
                        : 'border-[#232B26] bg-[#0D100F] text-[#9EA8A1] hover:text-white'
                    }`}
                  >
                    {g.key === 'cut'
                      ? 'تنشيف'
                      : g.key === 'recomp'
                        ? 'شد ونحت'
                        : g.key === 'bulk'
                          ? 'تضخيم'
                          : 'لياقة وقوة'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#A3ADA6]">عدد أيام التمرين أسبوعيًا</span>
              <div className="inline-flex rounded-lg border border-[#232B26] bg-[#0D100F] p-1">
                {([3, 4, 5, 6] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      onChangeDays(d);
                      setSelectedDayIdx(0);
                    }}
                    className={`font-mono-num rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      profile.daysPerWeek === d
                        ? 'bg-[#D4F542] text-[#0D100F]'
                        : 'text-[#9EA8A1] hover:text-white'
                    }`}
                  >
                    {d} أيام
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setVipOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4F542] px-5 py-3 text-sm font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530] sm:flex-none"
              >
                <Play className="h-4 w-4 fill-current" />
                ابدأ جلسة VIP المباشرة
              </button>
              <button
                type="button"
                onClick={onTriggerArrivalTest}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2F3D33] bg-[#0D100F] px-4 py-3 text-xs font-bold text-[#F5F6F2] transition-colors hover:border-[#D4F542] hover:text-[#D4F542]"
              >
                <CheckCircle2 className="h-4 w-4" />
                وصلت الجيم — أوك
              </button>
            </div>

            {/* VIP Stats Strip */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] py-2.5">
                <p className="inline-flex items-center gap-1 text-[11px] text-[#88938B]">
                  <Flame className="h-3 w-3 text-[#D4F542]" />
                  السلسلة
                </p>
                <p className="font-mono-num mt-0.5 text-base font-extrabold text-[#F5F6F2]">
                  {workoutStats.streakDays} يوم
                </p>
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] py-2.5">
                <p className="text-[11px] text-[#88938B]">جلسات VIP</p>
                <p className="font-mono-num mt-0.5 text-base font-extrabold text-[#D4F542]">
                  {workoutStats.totalSessions}
                </p>
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] py-2.5">
                <p className="text-[11px] text-[#88938B]">إجمالي الدقائق</p>
                <p className="font-mono-num mt-0.5 text-base font-extrabold text-[#F5F6F2]">
                  {workoutStats.totalMinutes} د
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17] lg:col-span-5">
          <div className="aspect-[4/3] w-full lg:h-full">
            <img
              src={FITNESS_IMAGES.strength}
              alt="أوزان حديد كيتل بيل وأربطة جلدية على أرضية جيم داكنة"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Daily Gym Reminder & Arrival Check-In Settings */}
      <section className="rounded-2xl border border-[#232B26] bg-[#151A17] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4F542]/30 bg-[#1B2415] text-[#D4F542]">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#F5F6F2]">
                إشعار الجيم اليومي ورسالة تأكيد الوصول
              </h2>
              <p className="mt-0.5 text-xs text-[#9EA8A1]">
                يبعتلك تذكير قبل معاد الجيم، ولما توصل تضغط «أوك» عشان يفتحلك التمرينة بالمؤقت فورًا.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateReminder({ soundEnabled: !reminderSettings.soundEnabled })}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A352D] bg-[#0D100F] text-[#A3ADA6] hover:text-white"
              aria-label={reminderSettings.soundEnabled ? 'كتم صوت التنبيه' : 'تفعيل صوت التنبيه'}
            >
              {reminderSettings.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#D4F542]" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onUpdateReminder({ enabled: !reminderSettings.enabled })}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                reminderSettings.enabled
                  ? 'bg-[#D4F542] text-[#0D100F]'
                  : 'border border-[#2A352D] bg-[#0D100F] text-[#9EA8A1]'
              }`}
            >
              {reminderSettings.enabled ? 'التذكير مفعّل' : 'التذكير متوقف'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#232B26] pt-5 md:grid-cols-12">
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-[#9EA8A1]" htmlFor="gym-time-input">
              معاد وصولك للجيم
            </label>
            <input
              id="gym-time-input"
              type="time"
              value={reminderSettings.gymTime}
              onChange={(e) =>
                onUpdateReminder({
                  gymTime: e.target.value,
                  lastPreNotifiedDate: '',
                  lastArrivalShownDate: '',
                  lastCheckedInDate: '',
                })
              }
              className="font-mono-num mt-1.5 w-full rounded-lg border border-[#2A352D] bg-[#0D100F] px-3 py-2 text-sm font-bold text-[#F5F6F2] focus:border-[#D4F542] focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <span className="block text-xs font-medium text-[#9EA8A1]">التذكير قبل الوصول بـ</span>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {([15, 30, 45, 60] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateReminder({ leadMinutes: m, lastPreNotifiedDate: '' })}
                  className={`font-mono-num rounded-lg border py-2 text-xs font-bold transition-colors ${
                    reminderSettings.leadMinutes === m
                      ? 'border-[#D4F542] bg-[#1C2416] text-[#D4F542]'
                      : 'border-[#232B26] bg-[#0D100F] text-[#9EA8A1] hover:text-white'
                  }`}
                >
                  {m} د
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-5">
            <span className="block text-xs font-medium text-[#9EA8A1]">الأيام النشطة</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {WEEKDAYS.map((d) => {
                const active = reminderSettings.activeDays.includes(d.idx);
                return (
                  <button
                    key={d.idx}
                    type="button"
                    onClick={() => handleToggleWeekday(d.idx)}
                    className={`rounded-lg border px-2.5 py-2 text-[11px] font-bold transition-colors ${
                      active
                        ? 'border-[#D4F542] bg-[#D4F542] text-[#0D100F]'
                        : 'border-[#232B26] bg-[#0D100F] text-[#88938B] hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#232B26] pt-4 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            {notifPermission === 'granted' ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D4F542]">
                <Check className="h-4 w-4" />
                إشعارات المتصفح/الهاتف مفعّلة
              </span>
            ) : notifPermission === 'unsupported' ? (
              <span className="text-[#9EA8A1]">
                الإشعارات ستظهر كرسالة داخل البرنامج مع صوت تنبيه.
              </span>
            ) : (
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="rounded-lg border border-[#D4F542]/50 bg-[#1B2415] px-3.5 py-2 font-bold text-[#D4F542] hover:bg-[#23301A]"
              >
                {notifPermission === 'denied'
                  ? 'الإشعارات محظورة من المتصفح (يعمل التنبيه الداخلي)'
                  : 'تفعيل إشعارات الجهاز'}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onTriggerArrivalTest}
            className="rounded-lg border border-[#2A352D] bg-[#0D100F] px-3.5 py-2 font-semibold text-[#CBD3CD] hover:border-[#D4F542] hover:text-[#D4F542]"
          >
            تجربة رسالة «وصلت الجيم؟» الآن
          </button>
        </div>
      </section>

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {days.map((day, idx) => {
          const isForearms = day.id === 'forearms-solo' || day.id === 'forearms-home';
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setSelectedDayIdx(idx)}
              className={`rounded-lg border px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                idx === safeIdx
                  ? 'border-[#D4F542] bg-[#1C2416] text-[#D4F542]'
                  : isForearms
                    ? 'border-[#D4F542]/40 bg-[#151A17] text-[#E7F699] hover:border-[#D4F542]'
                    : 'border-[#232B26] bg-[#151A17] text-[#A3ADA6] hover:border-[#3A473E] hover:text-white'
              }`}
            >
              {day.title}
              <span className="font-mono-num mr-2 text-[10px] opacity-80">
                ({day.exercises.length} تمارين)
              </span>
            </button>
          );
        })}
      </div>

      {/* Floating Inline Quick Timer Strip (when active) */}
      {quickTimerExId && (quickRunning || quickLeftSec > 0) && (
        <div className="sticky top-[70px] z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4F542]/50 bg-[#151C14] px-5 py-3 shadow-lg">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-[#D4F542]" />
            <div>
              <p className="text-[11px] text-[#A3ADA6]">مؤقت الراحة السريع</p>
              <p className="font-mono-num text-2xl font-extrabold text-[#D4F542]">
                {formatClock(quickLeftSec)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuickRunning((r) => !r)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#D4F542] px-3 py-1.5 text-xs font-bold text-[#0D100F]"
            >
              {quickRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {quickRunning ? 'إيقاف' : 'استئناف'}
            </button>
            <button
              type="button"
              onClick={() => setQuickLeftSec((p) => p + 15)}
              className="font-mono-num rounded-lg border border-[#2A352D] bg-[#0D100F] px-2.5 py-1.5 text-xs text-[#CBD3CD]"
            >
              +15 ث
            </button>
            <button
              type="button"
              onClick={() => {
                setQuickRunning(false);
                setQuickLeftSec(0);
                setQuickTimerExId(null);
              }}
              className="inline-flex items-center justify-center rounded-lg border border-[#2A352D] bg-[#0D100F] p-1.5 text-[#9EA8A1] hover:text-white"
              aria-label="إغلاق المؤقت"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Exercise Timeline with Motivational Phrase BETWEEN Every Exercise */}
      <section className="rounded-2xl border border-[#232B26] bg-[#151A17] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232B26] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#F5F6F2]">{activeDay.title}</h2>
            <p className="text-xs text-[#9EA8A1]">{activeDay.focus}</p>
            <p className="font-mono-num mt-1.5 text-xs font-bold text-[#D4F542]">
              {activeDay.exercises.length} تمارين · إجمالي {activeTotalSets} مجموعة ({goalMeta.label})
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-xs font-bold text-[#D4F542]">
              {completedCount} / {activeDay.exercises.length} ({pct}%)
            </span>
            <button
              type="button"
              onClick={() => setVipOpen(true)}
              className="rounded-lg bg-[#D4F542] px-3.5 py-1.5 text-xs font-bold text-[#0D100F] hover:bg-[#C3E530]"
            >
              فتح بالمؤقت الكامل
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#232B26]">
          {activeDay.exercises.map((ex, idx) => {
            const exKey = `${activeDay.id}:${ex.id}`;
            const isDone = Boolean(habits.exercisesDone[exKey]);
            const isTimerActive = quickTimerExId === ex.id && quickRunning;
            const phraseAfter = COACH_PHRASES[idx % COACH_PHRASES.length];

            return (
              <div key={exKey}>
                <div
                  className={`flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
                    isDone ? 'bg-[#182015]' : 'hover:bg-[#1A211D]'
                  }`}
                >
                  <div className="grid min-w-0 grid-cols-[auto_1fr] items-start gap-x-3.5 gap-y-3 sm:flex sm:items-center sm:gap-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleExercise(exKey)}
                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors sm:mt-0 ${
                        isDone
                          ? 'border-[#D4F542] bg-[#D4F542] text-[#0D100F]'
                          : 'border-[#333F37] bg-[#0D100F] text-transparent hover:border-[#D4F542]'
                      }`}
                      aria-label={`تحديد تمرين ${ex.name} كمكتمل`}
                    >
                      <Check className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDiagramEx(ex)}
                      className="group relative col-start-2 row-start-2 w-[156px] shrink-0 rounded-xl transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F542] sm:w-auto"
                      aria-label={`تكبير الرسم التوضيحي لتمرين ${ex.name}`}
                      title="اضغط لتكبير الرسم التوضيحي"
                    >
                      <ExerciseIllustration
                        exerciseId={ex.id}
                        muscle={ex.muscle}
                        className="aspect-[220/140] w-full transition-colors group-hover:border-[#D4F542]/70 sm:h-[68px] sm:w-[108px]"
                      />
                      <span className="pointer-events-none absolute bottom-1.5 left-1.5 inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#0D100F]/85 text-[#D4F542] opacity-80 transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-3 w-3" />
                      </span>
                    </button>

                    <div className="col-start-2 row-start-1 min-w-0">
                      <p
                        className={`text-sm font-bold sm:text-base ${
                          isDone ? 'text-[#9EA8A1] line-through' : 'text-[#F5F6F2]'
                        }`}
                      >
                        <span className="font-mono-num ml-2 text-xs text-[#D4F542]">
                          {idx + 1}.
                        </span>
                        {ex.name}
                      </p>
                      <p className="mt-1 text-xs text-[#9EA8A1]">
                        {ex.muscle} · {ex.tip}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pr-11 sm:pr-0 shrink-0">
                    <span className="font-mono-num rounded-lg border border-[#232B26] bg-[#0D100F] px-3 py-1.5 text-xs font-bold text-[#D4F542]">
                      {ex.sets}
                    </span>
                    <button
                      type="button"
                      onClick={() => startQuickTimer(ex.id, ex.restSeconds)}
                      className={`font-mono-num inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isTimerActive
                          ? 'border-[#D4F542] bg-[#D4F542] text-[#0D100F]'
                          : 'border-[#2A352D] bg-[#0D100F] text-[#CBD3CD] hover:border-[#D4F542] hover:text-[#D4F542]'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {isTimerActive ? formatClock(quickLeftSec) : `مؤقت ${ex.rest}`}
                    </button>
                  </div>
                </div>

                {/* Motivational Phrase Between Every Two Exercises */}
                {idx < activeDay.exercises.length - 1 && (
                  <div className="border-t border-dashed border-[#2A352D] bg-[#101512] px-6 py-2.5 text-xs text-[#A9B7AE]">
                    <span className="ml-2 font-bold text-[#D4F542]">بين التمارين:</span>
                    “{phraseAfter}”
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Full-Screen VIP Guided Session Overlay */}
      {vipOpen && (
        <VipWorkoutSession
          day={activeDay}
          goal={profile.goal}
          habits={habits}
          soundEnabled={reminderSettings.soundEnabled}
          onToggleSound={() => onUpdateReminder({ soundEnabled: !reminderSettings.soundEnabled })}
          onMarkExerciseDone={onToggleExercise}
          onCompleteSession={onCompleteSession}
          onClose={() => setVipOpen(false)}
        />
      )}

      {/* Enlarged Exercise Illustration Modal */}
      {diagramEx && (
        <ExerciseDiagramModal
          exercise={diagramEx}
          onClose={() => setDiagramEx(null)}
        />
      )}
    </div>
  );
}
