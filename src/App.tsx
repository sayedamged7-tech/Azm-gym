import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { AccountSettingsModal } from './components/AccountSettingsModal';
import { AiCoachView } from './components/AiCoachView';
import { BodyOnboardingView } from './components/BodyOnboardingView';
import { CreatineProtocolView } from './components/CreatineProtocolView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GoalPlannerView } from './components/GoalPlannerView';
import { GymReminderModal } from './components/GymReminderModal';
import { NutritionPlanView } from './components/NutritionPlanView';
import { OfflineNotice, PWAInstallButton } from './components/PWAInstallButton';
import { PricingPlansView } from './components/PricingPlansView';
import { QuranRecitationsView } from './components/QuranRecitationsView';
import { WorkoutSplitView } from './components/WorkoutSplitView';
import {
  buildHomeWorkoutSplit,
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

type ActiveTab = 'goal' | 'nutrition' | 'workout' | 'coach' | 'creatine' | 'quran' | 'plans';
const ONBOARDING_KEY = 'azm_onboarding_done_v1';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function AzmApp() {
  const [tab, setTab] = useState<ActiveTab>('goal');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [onboardingDone, setOnboardingDone] = useState<boolean>(() =>
    readStored<boolean>(ONBOARDING_KEY, false)
  );
  const [profile, setProfile] = useState<UserProfile>(() => ({
    ...DEFAULT_PROFILE,
    ...readStored<Partial<UserProfile>>(STORAGE_KEYS.profile, DEFAULT_PROFILE),
  }));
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

  useEffect(() => writeStored(ONBOARDING_KEY, onboardingDone), [onboardingDone]);
  useEffect(() => writeStored(STORAGE_KEYS.profile, profile), [profile]);
  useEffect(() => writeStored(STORAGE_KEYS.weightLog, weightLog), [weightLog]);
  useEffect(() => writeStored(STORAGE_KEYS.habits, habits), [habits]);
  useEffect(() => writeStored(ACTIVE_PLAN_KEY, currentPlanId), [currentPlanId]);
  useEffect(() => writeStored(SUB_REQUESTS_KEY, subRequests), [subRequests]);
  useEffect(() => writeStored(STORAGE_KEYS.reminder, reminderSettings), [reminderSettings]);
  useEffect(() => writeStored(STORAGE_KEYS.workoutStats, workoutStats), [workoutStats]);

  const plan = useMemo(() => calculatePlan(profile), [profile]);
  const todayWorkout = useMemo(() => {
    const split =
      profile.workoutLocation === 'home'
        ? buildHomeWorkoutSplit(profile.daysPerWeek, profile.goal, profile.gender)
        : buildWorkoutSplit(profile.daysPerWeek, profile.goal);
    const dayIdx = new Date().getDay() % split.length;
    return split[dayIdx];
  }, [profile.workoutLocation, profile.daysPerWeek, profile.goal, profile.gender]);
  const goalLabel = GOAL_OPTIONS.find((g) => g.key === profile.goal)?.label ?? '';

  const handleChangeProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleCompleteOnboarding = () => {
    setWeightLog((prev) =>
      prev.length > 0
        ? prev
        : [
            {
              id: `w-start-${Date.now()}`,
              date: todayIso(),
              weightKg: profile.currentWeightKg,
            },
          ]
    );
    setOnboardingDone(true);
  };

  const handleResetOnboarding = () => {
    setOnboardingDone(false);
  };

  if (!onboardingDone) {
    return (
      <BodyOnboardingView
        accountName={profile.name || 'بطل عزم'}
        profile={profile}
        onChangeProfile={handleChangeProfile}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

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
    { key: 'workout', label: 'التمارين' },
    { key: 'coach', label: 'المدرب AI' },
    { key: 'creatine', label: 'الكرياتين' },
    { key: 'quran', label: 'التلاوات' },
  ];

  const firstName = (profile.name || 'بطل عزم').split(/\s+/)[0] || 'بطل';

  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-[#0D100F] text-[#F5F6F2]">
      <header className="sticky top-0 z-30 border-b border-[#232B26] bg-[#0D100F]/95">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setTab('goal')}
            className="shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-[#F5F6F2]"
          >
            عزم
          </button>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-[#9EA8A1] md:flex"
            aria-label="الأقسام الرئيسية"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                  tab === item.key
                    ? 'border-[#D4F542] font-semibold text-[#F5F6F2]'
                    : 'border-transparent hover:border-[#3A473E] hover:text-[#F5F6F2]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2A352D] bg-[#151A17] px-3 py-2 text-xs font-bold text-[#F5F6F2] transition-colors hover:border-[#D4F542]"
              aria-label="تعديل بيانات الجسم"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#D4F542]" />
              <span className="hidden sm:inline">بياناتي</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('plans')}
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#D4F542] px-3.5 py-2 text-xs font-bold text-[#0D100F] transition-colors hover:bg-[#C3E530]"
            >
              الباقات
            </button>
          </div>
        </div>

        <nav
          className="flex items-center justify-between gap-4 overflow-x-auto border-t border-[#232B26] px-4 py-2 text-xs font-semibold text-[#9EA8A1] md:hidden"
          aria-label="تنقل الهاتف"
        >
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`shrink-0 whitespace-nowrap pb-0.5 ${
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
            accountName={firstName}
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
            onOpenBodySettings={() => setSettingsOpen(true)}
          />
        )}

        {tab === 'nutrition' && (
          <NutritionPlanView
            profile={profile}
            plan={plan}
            habits={habits}
            onChangeProfile={handleChangeProfile}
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
            onChangeGoal={(goal) => handleChangeProfile({ goal })}
            onChangeLocation={(workoutLocation) => handleChangeProfile({ workoutLocation })}
            onChangeGender={(gender) => handleChangeProfile({ gender })}
            onToggleExercise={handleToggleExercise}
            onUpdateReminder={handleUpdateReminder}
            onCompleteSession={handleCompleteSession}
            onTriggerArrivalTest={() => setForceOpenArrival(true)}
            onGoToGoal={() => setSettingsOpen(true)}
          />
        )}

        {tab === 'coach' && <AiCoachView profile={profile} plan={plan} />}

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
          <p>© 2026 عزم · يعمل فورًا وأوفلاين بالكامل وبياناتك محفوظة على جهازك.</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="whitespace-nowrap text-[#CBD3CD] hover:text-[#D4F542]"
            >
              تعديل بيانات الجسم
            </button>
            <button
              type="button"
              onClick={() => setTab('plans')}
              className="whitespace-nowrap font-semibold text-[#D4F542] hover:underline"
            >
              الباقات والاشتراكات
            </button>
            <PWAInstallButton />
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

      {settingsOpen && (
        <AccountSettingsModal
          profile={profile}
          plan={plan}
          onChangeProfile={handleChangeProfile}
          onResetAllData={handleResetOnboarding}
          onOpenPlans={() => setTab('plans')}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <OfflineNotice />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AzmApp />
    </ErrorBoundary>
  );
}
