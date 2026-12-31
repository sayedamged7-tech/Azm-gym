import { useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { MailCheck, User } from 'lucide-react';
import { AccountSettingsModal } from './components/AccountSettingsModal';
import { AuthGateView } from './components/AuthGateView';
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
  buildWorkoutSplit,
  calculatePlan,
  DEFAULT_PROFILE,
  DEFAULT_REMINDER_SETTINGS,
  DEFAULT_WORKOUT_STATS,
  defaultHabits,
  GOAL_OPTIONS,
  todayIso,
  type DailyHabits,
  type GymReminderSettings,
  type MealSlotKey,
  type UserProfile,
  type WeightEntry,
  type WorkoutStats,
} from './data/fitness';
import { type PlanId, type SubscriptionRequest } from './data/plans';
import { auth } from './firebase';
import {
  addWeightEntryInFirestore,
  deleteWeightEntryInFirestore,
  loadOrCreateUserWorkspace,
  saveDailyHabitsInFirestore,
  updateBodyProfileInFirestore,
  updateReminderSettingsInFirestore,
  updateWorkoutStatsInFirestore,
} from './services/firestoreService';

type ActiveTab = 'goal' | 'nutrition' | 'workout' | 'creatine' | 'quran' | 'plans';

function EmailVerificationGate({
  user,
  onVerified,
  onLogout,
}: {
  user: FirebaseUser;
  onVerified: () => void;
  onLogout: () => void;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCheck = async () => {
    setBusy(true);
    setStatus(null);
    try {
      await user.reload();
      await user.getIdToken(true);
      if (auth.currentUser?.emailVerified) {
        onVerified();
      } else {
        setStatus('لم يتم تفعيل البريد الإلكتروني بعد — افتح الرسالة في بريدك واضغط رابط التفعيل.');
      }
    } catch {
      setStatus('تعذر التحقق الآن، حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setBusy(true);
    setStatus(null);
    try {
      await sendEmailVerification(user);
      setStatus('تم إعادة إرسال رابط التفعيل إلى بريدك الإلكتروني.');
    } catch {
      setStatus('انتظر دقيقة قبل إعادة إرسال رابط التفعيل.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#0D100F] p-5 text-[#F5F6F2]"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#D4F542]/40 bg-[#151A17] p-7 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D4F542] text-[#0D100F]">
          <MailCheck className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-[#F5F6F2]">فعّل بريدك الإلكتروني</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">
          أرسلنا رابط تفعيل إلى{' '}
          <span className="font-mono-num font-bold text-[#F5F6F2]" dir="ltr">
            {user.email}
          </span>
          . هذه الخطوة مطلوبة لحماية بياناتك وعزل حسابك في Firestore.
        </p>

        {status && (
          <p className="mt-4 rounded-xl border border-[#2B352F] bg-[#0D100F] px-3 py-2.5 text-xs text-[#D4F542]">
            {status}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleCheck}
            className="w-full rounded-xl bg-[#D4F542] px-5 py-3.5 text-sm font-extrabold text-[#0D100F] hover:bg-[#C3E530] disabled:opacity-60"
          >
            {busy ? 'جاري التحقق...' : 'فعّلت بريدي الإلكتروني — متابعة'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleResend}
            className="w-full rounded-xl border border-[#2A352D] bg-[#0D100F] px-5 py-3 text-xs font-bold text-[#CBD3CD] hover:border-[#D4F542]"
          >
            إعادة إرسال رابط التفعيل
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="mt-1 text-xs font-medium text-[#88938B] hover:text-red-300"
          >
            تسجيل الخروج / تغيير البريد
          </button>
        </div>
      </div>
    </div>
  );
}

function AuthenticatedWorkspace({
  user,
  onLogout,
}: {
  user: FirebaseUser;
  onLogout: () => void;
}) {
  const uid = user.uid;
  const [tab, setTab] = useState<ActiveTab>('goal');
  const [accountModalSection, setAccountModalSection] = useState<'account' | 'body' | null>(null);

  const [hydrating, setHydrating] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>({
    ...DEFAULT_PROFILE,
    name: user.displayName || user.email?.split('@')[0] || 'بطل عزم',
  });
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [weightLog, setWeightLog] = useState<WeightEntry[]>([]);
  const [habits, setHabits] = useState<DailyHabits>(defaultHabits());
  const habitsExistsRef = useRef(false);
  const [currentPlanId, setCurrentPlanId] = useState<PlanId>('free');
  const [subRequests, setSubRequests] = useState<SubscriptionRequest[]>([]);
  const [reminderSettings, setReminderSettings] = useState<GymReminderSettings>(
    DEFAULT_REMINDER_SETTINGS
  );
  const [workoutStats, setWorkoutStats] = useState<WorkoutStats>(DEFAULT_WORKOUT_STATS);
  const [forceOpenArrival, setForceOpenArrival] = useState(false);
  const [autoStartVip, setAutoStartVip] = useState(false);

  // Hydrate all private per-user state from Firestore on sign-in
  useEffect(() => {
    let active = true;
    setHydrating(true);
    setLoadError(null);
    loadOrCreateUserWorkspace(user)
      .then((data) => {
        if (!active) return;
        setProfile(data.profile);
        setOnboardingComplete(data.onboardingComplete);
        setReminderSettings(data.reminderSettings);
        setWorkoutStats(data.workoutStats);
        setWeightLog(data.weightLog);
        setHabits(data.habits);
        habitsExistsRef.current = data.habitsDocExists;
      })
      .catch((err) => {
        if (!active) return;
        console.error(err);
        setLoadError('تعذر تحميل بيانات حسابك من Firestore. تحقق من الإنترنت وأعد المحاولة.');
      })
      .finally(() => {
        if (active) setHydrating(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const plan = useMemo(() => calculatePlan(profile), [profile]);
  const todayWorkout = useMemo(() => {
    const split = buildWorkoutSplit(profile.daysPerWeek, profile.goal);
    const dayIdx = new Date().getDay() % split.length;
    return split[dayIdx];
  }, [profile.daysPerWeek, profile.goal]);
  const goalLabel = GOAL_OPTIONS.find((g) => g.key === profile.goal)?.label ?? '';

  if (hydrating) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#0D100F] text-[#F5F6F2]"
      >
        <p className="text-sm font-bold text-[#D4F542]">جاري تحميل بيانات حسابك...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#0D100F] p-5 text-[#F5F6F2]"
      >
        <div className="w-full max-w-md rounded-2xl border border-red-500/35 bg-[#151A17] p-6 text-center">
          <p className="text-sm font-bold text-red-300">{loadError}</p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#D4F542] px-5 py-2.5 text-xs font-extrabold text-[#0D100F]"
            >
              إعادة المحاولة
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl border border-[#2A352D] px-4 py-2.5 text-xs text-[#CBD3CD]"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleChangeProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveProfileNow = async (nextOnboarding = onboardingComplete) => {
    await updateBodyProfileInFirestore(uid, profile, nextOnboarding);
  };

  const handleCompleteOnboarding = async () => {
    await updateBodyProfileInFirestore(uid, profile, true);
    const startEntry: WeightEntry = {
      id: `w-start-${Date.now()}`,
      date: todayIso(),
      weightKg: profile.currentWeightKg,
    };
    await addWeightEntryInFirestore(uid, startEntry);
    setWeightLog((prev) => (prev.length === 0 ? [startEntry] : prev));
    setOnboardingComplete(true);
  };

  if (!onboardingComplete) {
    return (
      <BodyOnboardingView
        accountName={profile.name}
        profile={profile}
        onChangeProfile={handleChangeProfile}
        onComplete={() => {
          void handleCompleteOnboarding();
        }}
      />
    );
  }

  const handleChangeDaysAndPersist = (days: 3 | 4 | 5 | 6) => {
    const next = { ...profile, daysPerWeek: days };
    setProfile(next);
    void updateBodyProfileInFirestore(uid, next, true);
  };

  const handleChangeProfileAndPersistInline = (patch: Partial<UserProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    void updateBodyProfileInFirestore(uid, next, true);
  };

  const handleUpdateReminder = (patch: Partial<GymReminderSettings>) => {
    setReminderSettings((prev) => {
      const next = { ...prev, ...patch };
      void updateReminderSettingsInFirestore(uid, next);
      return next;
    });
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
      const next: WorkoutStats = {
        totalSessions: prev.totalSessions + 1,
        totalMinutes: prev.totalMinutes + Math.max(1, durationMinutes),
        streakDays: nextStreak,
        lastCompletedDate: today,
      };
      void updateWorkoutStatsInFirestore(uid, next);
      return next;
    });
  };

  const persistHabits = (next: DailyHabits) => {
    const existed = habitsExistsRef.current;
    habitsExistsRef.current = true;
    void saveDailyHabitsInFirestore(uid, next, existed);
  };

  const handleAddWeight = (entry: WeightEntry) => {
    setWeightLog((prev) => [...prev, entry]);
    void addWeightEntryInFirestore(uid, entry);
  };

  const handleDeleteWeight = (id: string) => {
    setWeightLog((prev) => prev.filter((item) => item.id !== id));
    void deleteWeightEntryInFirestore(uid, id);
  };

  const handleToggleMeal = (slot: MealSlotKey) => {
    setHabits((prev) => {
      const next: DailyHabits = {
        ...prev,
        mealsDone: {
          ...prev.mealsDone,
          [slot]: !prev.mealsDone[slot],
        },
      };
      persistHabits(next);
      return next;
    });
  };

  const handleToggleExercise = (key: string) => {
    setHabits((prev) => {
      const next: DailyHabits = {
        ...prev,
        exercisesDone: {
          ...prev.exercisesDone,
          [key]: !prev.exercisesDone[key],
        },
      };
      persistHabits(next);
      return next;
    });
  };

  const handleToggleCreatine = () => {
    setHabits((prev) => {
      const next: DailyHabits = { ...prev, creatineTaken: !prev.creatineTaken };
      persistHabits(next);
      return next;
    });
  };

  const handleUpdateWater = (delta: number) => {
    setHabits((prev) => {
      const next: DailyHabits = {
        ...prev,
        waterGlasses: Math.max(0, Math.min(28, prev.waterGlasses + delta)),
      };
      persistHabits(next);
      return next;
    });
  };

  const navItems: Array<{ key: ActiveTab; label: string }> = [
    { key: 'goal', label: 'ملفي وهدفي' },
    { key: 'nutrition', label: 'النظام الغذائي' },
    { key: 'workout', label: 'خطة التمرين' },
    { key: 'creatine', label: 'الكرياتين' },
    { key: 'quran', label: 'التلاوات' },
  ];

  const firstName = profile.name.split(/\s+/)[0] || profile.name;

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
              onClick={() => setAccountModalSection('account')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2A352D] bg-[#151A17] px-3 py-2 text-xs font-bold text-[#F5F6F2] transition-colors hover:border-[#D4F542]"
              aria-label="حسابي وبيانات الجسم"
            >
              <User className="h-3.5 w-3.5 text-[#D4F542]" />
              <span className="max-w-[84px] truncate">{firstName}</span>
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
            onChangeProfile={handleChangeProfileAndPersistInline}
            onAddWeight={handleAddWeight}
            onDeleteWeight={handleDeleteWeight}
            onGoToSection={setTab}
            onTriggerArrival={() => setForceOpenArrival(true)}
            onOpenBodySettings={() => setAccountModalSection('body')}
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
            onChangeDays={handleChangeDaysAndPersist}
            onToggleExercise={handleToggleExercise}
            onUpdateReminder={handleUpdateReminder}
            onCompleteSession={handleCompleteSession}
            onTriggerArrivalTest={() => setForceOpenArrival(true)}
            onGoToGoal={() => setAccountModalSection('body')}
          />
        )}

        {tab === 'creatine' && (
          <CreatineProtocolView
            profile={profile}
            plan={plan}
            habits={habits}
            onChangeProfile={handleChangeProfileAndPersistInline}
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
          <p>© 2026 عزم · بيانات كل حساب معزولة ومحفوظة في Firebase Firestore.</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setAccountModalSection('body')}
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

      {accountModalSection && (
        <AccountSettingsModal
          userEmail={user.email || ''}
          emailVerified={user.emailVerified}
          profile={profile}
          plan={plan}
          initialSection={accountModalSection}
          onChangeProfile={handleChangeProfile}
          onSaveBodyProfile={() => handleSaveProfileNow(true)}
          onLogout={onLogout}
          onOpenPlans={() => setTab('plans')}
          onClose={() => setAccountModalSection(null)}
        />
      )}

      <OfflineNotice />
    </div>
  );
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [verifiedNonce, setVerifiedNonce] = useState(0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (!authReady) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#0D100F] text-[#F5F6F2]"
      >
        <p className="text-sm font-bold text-[#D4F542]">جاري التحقق من الحساب...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <ErrorBoundary>
        <AuthGateView />
      </ErrorBoundary>
    );
  }

  if (!firebaseUser.emailVerified) {
    return (
      <ErrorBoundary>
        <EmailVerificationGate
          key={verifiedNonce}
          user={firebaseUser}
          onVerified={() => setVerifiedNonce((n) => n + 1)}
          onLogout={() => {
            void handleLogout();
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AuthenticatedWorkspace
        key={firebaseUser.uid}
        user={firebaseUser}
        onLogout={() => {
          void handleLogout();
        }}
      />
    </ErrorBoundary>
  );
}
