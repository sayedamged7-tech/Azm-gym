import { useEffect, useMemo, useState } from 'react';
import { CreatineProtocolView } from './components/CreatineProtocolView';
import { GoalPlannerView } from './components/GoalPlannerView';
import { NutritionPlanView } from './components/NutritionPlanView';
import { OfflineNotice, PWAInstallButton } from './components/PWAInstallButton';
import { PricingPlansView } from './components/PricingPlansView';
import { QuranRecitationsView } from './components/QuranRecitationsView';
import { WorkoutSplitView } from './components/WorkoutSplitView';
import { GymReminderModal } from './components/GymReminderModal';
import {
  buildWorkoutSplit,
  calculatePlan,
  DEFAULT_PROFILE,
  DEFAULT_REMINDER_SETTINGS,
  DEFAULT_WORKOUT_STATS,
  defaultHabits,
  GOAL_OPTIONS,
  SEED_WEIGHT_LOG,
  STORAGE_KEYS,
  todayIso,
  type DailyHabits,
  type GymReminderSettings,
  type MealSlotKey,
  type UserProfile,
  type WeightEntry,
  type WorkoutStats,
} from './data/fitness';
import {
  ACTIVE_PLAN_KEY,
  SUB_REQUESTS_KEY,
  type PlanId,
  type SubscriptionRequest,
} from './data/plans';

type ActiveTab = 'goal' | 'nutrition' | 'workout' | 'creatine' | 'quran' | 'plans';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [tab, setTab] = useState<ActiveTab>('goal');
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStored<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [weightLog, setWeightLog] = useState<WeightEntry[]>(() =>
    readStored<WeightEntry[]>(STORAGE_KEYS.weightLog, SEED_WEIGHT_LOG)
  );
  const [habits, setHabits] = useState<DailyHabits>(() => {
    const stored = readStored<DailyHabits>(STORAGE_KEYS.habits, defaultHabits());
    return stored.date === todayIso() ? stored : defaultHabits();
  });
  const [currentPlanId, setCurrentPlanId] = useState<PlanId>(() =>
    readStored<PlanId>(ACTIVE_PLAN_KEY, 'free')
  );
  const [subRequests, setSubRequests] = useState<SubscriptionRequest[]>(() =>
    readStored<SubscriptionRequest[]>(SUB_REQUESTS_KEY, [])
  );
  const [reminderSettings, setReminderSettings] = useState<GymReminderSettings>(() =>
    readStored<GymReminderSettings>(STORAGE_KEYS.reminder, DEFAULT_REMINDER_SETTINGS)
  );
  const [workoutStats, setWorkoutStats] = useState<WorkoutStats>(() =>
    readStored<WorkoutStats>(STORAGE_KEYS.workoutStats, DEFAULT_WORKOUT_STATS)
  );
  const [forceOpenArrival, setForceOpenArrival] = useState(false);
  const [autoStartVip, setAutoStartVip] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(currentPlanId));
    } catch {
      // Ignore
    }
  }, [currentPlanId]);

  useEffect(() => {
    try {
      localStorage.setItem(SUB_REQUESTS_KEY, JSON.stringify(subRequests));
    } catch {
      // Ignore
    }
  }, [subRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.weightLog, JSON.stringify(weightLog));
    } catch {
      // Ignore
    }
  }, [weightLog]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits));
    } catch {
      // Ignore
    }
  }, [habits]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reminder, JSON.stringify(reminderSettings));
    } catch {
      // Ignore
    }
  }, [reminderSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.workoutStats, JSON.stringify(workoutStats));
    } catch {
      // Ignore
    }
  }, [workoutStats]);

  const plan = useMemo(() => calculatePlan(profile), [profile]);
  const todayWorkout = useMemo(() => {
    const split = buildWorkoutSplit(profile.daysPerWeek, profile.goal);
    const dayIdx = new Date().getDay() % split.length;
    return split[dayIdx];
  }, [profile.daysPerWeek, profile.goal]);
  const goalLabel = GOAL_OPTIONS.find((g) => g.key === profile.goal)?.label ?? '';

  const handleUpdateReminder = (patch: Partial<GymReminderSettings>) => {
    setReminderSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleCompleteSession = (durationMinutes: number) => {
    const today = todayIso();
    setWorkoutStats((prev) => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const nextStreak =
        prev.lastCompletedDate === today
          ? prev.streakDays
          : prev.lastCompletedDate === yesterday
            ? prev.streakDays + 1
            : 1;
      return {
        totalSessions: prev.totalSessions + 1,
        totalMinutes: prev.totalMinutes + Math.max(1, durationMinutes),
        streakDays: nextStreak,
        lastCompletedDate: today,
      };
    });
  };

  const handleChangeProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleAddWeight = (entry: WeightEntry) => {
    setWeightLog((prev) => [...prev, entry]);
  };

  const handleDeleteWeight = (id: string) => {
    setWeightLog((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleMeal = (slot: MealSlotKey) => {
    setHabits((prev) => ({
      ...prev,
      mealsDone: {
        ...prev.mealsDone,
        [slot]: !prev.mealsDone[slot],
      },
    }));
  };

  const handleToggleExercise = (key: string) => {
    setHabits((prev) => ({
      ...prev,
      exercisesDone: {
        ...prev.exercisesDone,
        [key]: !prev.exercisesDone[key],
      },
    }));
  };

  const handleToggleCreatine = () => {
    setHabits((prev) => ({
      ...prev,
      creatineTaken: !prev.creatineTaken,
    }));
  };

  const handleUpdateWater = (delta: number) => {
    setHabits((prev) => ({
      ...prev,
      waterGlasses: Math.max(0, Math.min(28, prev.waterGlasses + delta)),
    }));
  };

  const navItems: Array<{ key: ActiveTab; label: string }> = [
    { key: 'goal', label: 'ملفي وهدفي' },
    { key: 'nutrition', label: 'النظام الغذائي' },
    { key: 'workout', label: 'خطة التمرين' },
    { key: 'creatine', label: 'الكرياتين' },
    { key: 'quran', label: 'التلاوات' },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[#0D100F] text-[#F5F6F2] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#232B26] bg-[#0D100F]/95">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setTab('goal')}
            className="text-xl font-extrabold tracking-tight text-[#F5F6F2] whitespace-nowrap shrink-0"
          >
            عزم
          </button>

          {/* Zone 2: 4 single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9EA8A1]"
            aria-label="الأقسام الرئيسية"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  tab === item.key
                    ? 'border-[#D4F542] font-semibold text-[#F5F6F2]'
                    : 'border-transparent hover:border-[#3A473E] hover:text-[#F5F6F2]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTab('plans')}
              className="rounded-lg bg-[#D4F542] px-4 py-2 text-xs font-bold text-[#0D100F] transition-colors hover:bg-[#C3E530] whitespace-nowrap shrink-0"
            >
              الباقات
            </button>
          </div>
        </div>

        {/* Mobile single-row navigation */}
        <nav
          className="flex md:hidden items-center justify-between gap-4 overflow-x-auto border-t border-[#232B26] px-4 py-2 text-xs font-semibold text-[#9EA8A1]"
          aria-label="تنقل الهاتف"
        >
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`whitespace-nowrap shrink-0 pb-0.5 ${
                tab === item.key ? 'border-b-2 border-[#D4F542] text-[#F5F6F2]' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {tab === 'goal' && (
          <GoalPlannerView
            profile={profile}
            plan={plan}
            weightLog={weightLog}
            todayWorkoutTitle={todayWorkout.title}
            gymTime={reminderSettings.gymTime}
            onChangeProfile={handleChangeProfile}
            onAddWeight={handleAddWeight}
            onDeleteWeight={handleDeleteWeight}
            onGoToSection={setTab}
            onTriggerArrival={() => setForceOpenArrival(true)}
          />
        )}

        {tab === 'nutrition' && (
          <NutritionPlanView
            plan={plan}
            habits={habits}
            onToggleMeal={handleToggleMeal}
          />
        )}

        {tab === 'workout' && (
          <WorkoutSplitView
            profile={profile}
            habits={habits}
            reminderSettings={reminderSettings}
            workoutStats={workoutStats}
            autoStartVip={autoStartVip}
            onClearAutoStartVip={() => setAutoStartVip(false)}
            onChangeDays={(days) => handleChangeProfile({ daysPerWeek: days })}
            onToggleExercise={handleToggleExercise}
            onUpdateReminder={handleUpdateReminder}
            onCompleteSession={handleCompleteSession}
            onTriggerArrivalTest={() => setForceOpenArrival(true)}
            onGoToGoal={() => setTab('goal')}
          />
        )}

        {tab === 'creatine' && (
          <CreatineProtocolView
            profile={profile}
            plan={plan}
            habits={habits}
            onChangeProfile={handleChangeProfile}
            onToggleCreatineTaken={handleToggleCreatine}
            onUpdateWater={handleUpdateWater}
          />
        )}

        {tab === 'quran' && <QuranRecitationsView />}

        {tab === 'plans' && (
          <PricingPlansView
            currentPlanId={currentPlanId}
            requests={subRequests}
            onSelectFreePlan={() => {
              setCurrentPlanId('free');
              setTab('goal');
            }}
            onCreateRequest={(req) => {
              setSubRequests((prev) => [req, ...prev]);
            }}
          />
        )}
      </main>

      <footer className="border-t border-[#232B26] bg-[#0D100F]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#88938B] sm:flex-row sm:px-6">
          <p>© 2026 عزم · يعمل بالكامل أوفلاين وبياناتك محفوظة على جهازك.</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setTab('plans')}
              className="font-semibold text-[#D4F542] hover:underline whitespace-nowrap"
            >
              الباقات والاشتراكات
            </button>
            <PWAInstallButton />
            <p className="hidden sm:block">الأرقام الحسابية إرشادية للبالغين الأصحاء.</p>
          </div>
        </div>
      </footer>

      <GymReminderModal
        settings={reminderSettings}
        todayWorkout={todayWorkout}
        goalLabel={goalLabel}
        forceOpenArrival={forceOpenArrival}
        onClearForceArrival={() => setForceOpenArrival(false)}
        onUpdateSettings={handleUpdateReminder}
        onConfirmArrivedAndStart={() => {
          setTab('workout');
          setAutoStartVip(true);
        }}
      />

      <OfflineNotice />
    </div>
  );
}
