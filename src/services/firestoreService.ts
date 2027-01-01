import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_PROFILE,
  DEFAULT_REMINDER_SETTINGS,
  DEFAULT_WORKOUT_STATS,
  defaultHabits,
  todayIso,
  type DailyHabits,
  type GymReminderSettings,
  type MealSlotKey,
  type UserProfile,
  type WeightEntry,
  type WorkoutStats,
} from '../data/fitness';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface HydratedUserData {
  profile: UserProfile;
  onboardingComplete: boolean;
  reminderSettings: GymReminderSettings;
  workoutStats: WorkoutStats;
  weightLog: WeightEntry[];
  habits: DailyHabits;
  habitsDocExists: boolean;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function sanitizeReminder(r: GymReminderSettings): GymReminderSettings {
  const validTime = /^[0-2][0-9]:[0-5][0-9]$/.test(r.gymTime) ? r.gymTime : '18:00';
  const validLead: 15 | 30 | 45 | 60 =
    r.leadMinutes === 15 || r.leadMinutes === 30 || r.leadMinutes === 45 || r.leadMinutes === 60
      ? r.leadMinutes
      : 30;
  const days = Array.isArray(r.activeDays)
    ? r.activeDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).slice(0, 7)
    : [6, 0, 1, 2, 3, 4];

  return {
    enabled: Boolean(r.enabled),
    gymTime: validTime,
    leadMinutes: validLead,
    activeDays: days,
    soundEnabled: Boolean(r.soundEnabled),
    lastPreNotifiedDate: String(r.lastPreNotifiedDate || '').slice(0, 10),
    lastArrivalShownDate: String(r.lastArrivalShownDate || '').slice(0, 10),
    lastCheckedInDate: String(r.lastCheckedInDate || '').slice(0, 10),
    snoozeUntilMs: typeof r.snoozeUntilMs === 'number' ? r.snoozeUntilMs : null,
  };
}

function sanitizeStats(s: WorkoutStats): WorkoutStats {
  return {
    totalSessions: Math.round(clamp(s.totalSessions, 0, 100000)),
    totalMinutes: Math.round(clamp(s.totalMinutes, 0, 5000000)),
    streakDays: Math.round(clamp(s.streakDays, 0, 10000)),
    lastCompletedDate:
      s.lastCompletedDate && /^\d{4}-\d{2}-\d{2}$/.test(s.lastCompletedDate)
        ? s.lastCompletedDate
        : null,
  };
}

function sanitizeProfileFields(p: UserProfile) {
  const safeName = (p.name || 'بطل عزم').trim().slice(0, 80) || 'بطل عزم';
  const validDays: 3 | 4 | 5 | 6 =
    p.daysPerWeek === 3 || p.daysPerWeek === 4 || p.daysPerWeek === 5 || p.daysPerWeek === 6
      ? p.daysPerWeek
      : 4;
  return {
    name: safeName,
    gender: p.gender === 'female' ? 'female' : 'male',
    age: Math.round(clamp(p.age, 14, 90)),
    heightCm: Math.round(clamp(p.heightCm, 120, 230)),
    currentWeightKg: Number(clamp(p.currentWeightKg, 35, 250).toFixed(1)),
    targetWeightKg: Number(clamp(p.targetWeightKg, 35, 250).toFixed(1)),
    activity: ['sedentary', 'light', 'moderate', 'active', 'athlete'].includes(p.activity)
      ? p.activity
      : 'moderate',
    goal: ['cut', 'recomp', 'bulk', 'athletic'].includes(p.goal) ? p.goal : 'recomp',
    daysPerWeek: validDays,
    useCreatine: Boolean(p.useCreatine),
    creatineMode: p.creatineMode === 'loading' ? 'loading' : 'maintenance',
  };
}

export async function loadOrCreateUserWorkspace(user: User): Promise<HydratedUserData> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  let profileSnap;

  try {
    profileSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let profile: UserProfile;
  let onboardingComplete = false;
  let reminderSettings: GymReminderSettings = DEFAULT_REMINDER_SETTINGS;
  let workoutStats: WorkoutStats = DEFAULT_WORKOUT_STATS;

  if (!profileSnap.exists()) {
    const initialName = (user.displayName || user.email?.split('@')[0] || 'بطل عزم')
      .trim()
      .slice(0, 80);
    const initialEmail = (user.email || '').trim().toLowerCase().slice(0, 200);
    const safeProfile = sanitizeProfileFields({ ...DEFAULT_PROFILE, name: initialName });

    try {
      await setDoc(doc(db, 'users', uid), {
        ownerId: uid,
        email: initialEmail,
        ...safeProfile,
        onboardingComplete: false,
        reminderSettings: sanitizeReminder(DEFAULT_REMINDER_SETTINGS),
        workoutStats: sanitizeStats(DEFAULT_WORKOUT_STATS),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }

    profile = { ...DEFAULT_PROFILE, ...safeProfile } as UserProfile;
    onboardingComplete = false;
  } else {
    const data = profileSnap.data();
    profile = {
      name: String(data.name || user.displayName || 'بطل عزم'),
      gender: data.gender === 'female' ? 'female' : 'male',
      age: Number(data.age ?? DEFAULT_PROFILE.age),
      heightCm: Number(data.heightCm ?? DEFAULT_PROFILE.heightCm),
      currentWeightKg: Number(data.currentWeightKg ?? DEFAULT_PROFILE.currentWeightKg),
      targetWeightKg: Number(data.targetWeightKg ?? DEFAULT_PROFILE.targetWeightKg),
      activity: data.activity ?? DEFAULT_PROFILE.activity,
      goal: data.goal ?? DEFAULT_PROFILE.goal,
      workoutLocation: data.workoutLocation === 'home' ? 'home' : 'gym',
      daysPerWeek: ([3, 4, 5, 6].includes(data.daysPerWeek)
        ? data.daysPerWeek
        : DEFAULT_PROFILE.daysPerWeek) as 3 | 4 | 5 | 6,
      useCreatine: Boolean(data.useCreatine ?? DEFAULT_PROFILE.useCreatine),
      creatineMode: data.creatineMode === 'loading' ? 'loading' : 'maintenance',
      hasMedicalCondition: Boolean(data.hasMedicalCondition ?? false),
    };
    onboardingComplete = Boolean(data.onboardingComplete);
    reminderSettings = sanitizeReminder(
      (data.reminderSettings as GymReminderSettings) ?? DEFAULT_REMINDER_SETTINGS
    );
    workoutStats = sanitizeStats(
      (data.workoutStats as WorkoutStats) ?? DEFAULT_WORKOUT_STATS
    );
  }

  // Load weight history (scoped query matching allow list rule)
  const weightsPath = `users/${uid}/weights`;
  let weightLog: WeightEntry[] = [];
  try {
    const wq = query(
      collection(db, weightsPath),
      where('ownerId', '==', uid),
      limit(120)
    );
    const wSnap = await getDocs(wq);
    weightLog = wSnap.docs
      .map((d) => ({
        id: d.id,
        date: String(d.data().date || todayIso()),
        weightKg: Number(d.data().weightKg || profile.currentWeightKg),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, weightsPath);
  }

  // Load today's habits document
  const today = todayIso();
  const habitPath = `users/${uid}/dailyHabits/${today}`;
  let habits = defaultHabits();
  let habitsDocExists = false;
  try {
    const hSnap = await getDoc(doc(db, 'users', uid, 'dailyHabits', today));
    if (hSnap.exists()) {
      habitsDocExists = true;
      const hd = hSnap.data();
      const mealsRaw = (hd.mealsDone || {}) as Partial<Record<MealSlotKey, boolean>>;
      const keys = Array.isArray(hd.exercisesDoneKeys)
        ? (hd.exercisesDoneKeys as string[])
        : [];
      const exercisesDone: Record<string, boolean> = {};
      for (const k of keys) {
        if (typeof k === 'string') exercisesDone[k] = true;
      }
      habits = {
        date: today,
        waterGlasses: Number(hd.waterGlasses ?? 0),
        creatineTaken: Boolean(hd.creatineTaken),
        mealsDone: {
          breakfast: Boolean(mealsRaw.breakfast),
          lunch: Boolean(mealsRaw.lunch),
          snack: Boolean(mealsRaw.snack),
          dinner: Boolean(mealsRaw.dinner),
        },
        exercisesDone,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, habitPath);
  }

  return {
    profile,
    onboardingComplete,
    reminderSettings,
    workoutStats,
    weightLog,
    habits,
    habitsDocExists,
  };
}

export async function updateBodyProfileInFirestore(
  uid: string,
  profile: UserProfile,
  onboardingComplete: boolean
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...sanitizeProfileFields(profile),
      onboardingComplete: Boolean(onboardingComplete),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateReminderSettingsInFirestore(
  uid: string,
  settings: GymReminderSettings
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      reminderSettings: sanitizeReminder(settings),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateWorkoutStatsInFirestore(
  uid: string,
  stats: WorkoutStats
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      workoutStats: sanitizeStats(stats),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addWeightEntryInFirestore(
  uid: string,
  entry: WeightEntry
): Promise<void> {
  const safeId = entry.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || `w-${Date.now()}`;
  const path = `users/${uid}/weights/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'weights', safeId), {
      ownerId: uid,
      date: /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : todayIso(),
      weightKg: Number(clamp(entry.weightKg, 35, 250).toFixed(1)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteWeightEntryInFirestore(
  uid: string,
  weightId: string
): Promise<void> {
  const safeId = weightId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `users/${uid}/weights/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'weights', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveDailyHabitsInFirestore(
  uid: string,
  habits: DailyHabits,
  existsAlready: boolean
): Promise<void> {
  const dateId = /^\d{4}-\d{2}-\d{2}$/.test(habits.date) ? habits.date : todayIso();
  const path = `users/${uid}/dailyHabits/${dateId}`;
  const exercisesDoneKeys = Object.entries(habits.exercisesDone)
    .filter(([, done]) => Boolean(done))
    .map(([key]) => key.slice(0, 64))
    .slice(0, 60);

  const payload = {
    waterGlasses: Math.round(clamp(habits.waterGlasses, 0, 40)),
    creatineTaken: Boolean(habits.creatineTaken),
    mealsDone: {
      breakfast: Boolean(habits.mealsDone.breakfast),
      lunch: Boolean(habits.mealsDone.lunch),
      snack: Boolean(habits.mealsDone.snack),
      dinner: Boolean(habits.mealsDone.dinner),
    },
    exercisesDoneKeys,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existsAlready) {
      await updateDoc(doc(db, 'users', uid, 'dailyHabits', dateId), payload);
    } else {
      await setDoc(doc(db, 'users', uid, 'dailyHabits', dateId), {
        ownerId: uid,
        date: dateId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsAlready ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}
