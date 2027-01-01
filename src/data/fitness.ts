export type Gender = 'male' | 'female';
export type GoalType = 'cut' | 'recomp' | 'bulk' | 'athletic';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type CreatineMode = 'maintenance' | 'loading';
export type MealSlotKey = 'breakfast' | 'lunch' | 'snack' | 'dinner';
export type WorkoutLocation = 'gym' | 'home';

export interface UserProfile {
  name: string;
  gender: Gender;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activity: ActivityLevel;
  goal: GoalType;
  workoutLocation: WorkoutLocation;
  daysPerWeek: 3 | 4 | 5 | 6;
  useCreatine: boolean;
  creatineMode: CreatineMode;
  waistCm?: number;
  hipCm?: number;
  neckCm?: number;
  hasMedicalCondition: boolean;
  medicalNotes?: string;
}

export interface CalculatedPlan {
  bmr: number;
  tdee: number;
  targetCalories: number;
  dailyDelta: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  bmi: number;
  bmiLabel: string;
  bodyFatPct: number;
  bodyFatSource: 'navy' | 'bmi';
  fatMassKg: number;
  leanMassKg: number;
  waistToHeightRatio: number | null;
  waistRiskLabel: string | null;
  recommendedWeeklyLossKg: number;
  safeFloorCalories: number;
  fatLossPhaseNote: string;
  healthyMinKg: number;
  healthyMaxKg: number;
  weightDiffKg: number;
  estimatedWeeks: number;
  waterLiters: number;
  creatineDailyG: number;
  creatineLoadingG: number;
  creatineLoadingDays: number;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
}

export type MealBudgetTier = 'budget' | 'home' | 'high_protein';

export interface MealOption {
  id: string;
  title: string;
  budgetTier: MealBudgetTier;
  baseCalories: number;
  proteinRatio: number;
  carbsRatio: number;
  fatsRatio: number;
  ingredients: string[];
  prepTime: string;
}

export interface ExerciseItem {
  id: string;
  name: string;
  muscle: string;
  sets: string;
  rest: string;
  restSeconds: number;
  tip: string;
}

export interface WorkoutDay {
  id: string;
  title: string;
  focus: string;
  exercises: ExerciseItem[];
}

export interface DailyHabits {
  date: string;
  waterGlasses: number;
  creatineTaken: boolean;
  mealsDone: Record<MealSlotKey, boolean>;
  exercisesDone: Record<string, boolean>;
}

export interface GymReminderSettings {
  enabled: boolean;
  gymTime: string; // HH:MM 24h format
  leadMinutes: 15 | 30 | 45 | 60;
  activeDays: number[]; // 0 = Sun ... 6 = Sat
  soundEnabled: boolean;
  lastPreNotifiedDate: string;
  lastArrivalShownDate: string;
  lastCheckedInDate: string;
  snoozeUntilMs: number | null;
}

export interface WorkoutStats {
  totalSessions: number;
  totalMinutes: number;
  streakDays: number;
  lastCompletedDate: string | null;
}

export const FITNESS_IMAGES = {
  hero: '/src/assets/images/gym_hero_barbell_1798755883309.jpg',
  meal: '/src/assets/images/fitness_meal_prep_1798755882355.jpg',
  creatine: '/src/assets/images/creatine_minimal_studio_1798755882568.jpg',
  strength: '/src/assets/images/physique_strength_goals_1798755882930.jpg',
} as const;

export const GOAL_OPTIONS: Array<{
  key: GoalType;
  label: string;
  shortDesc: string;
  calorieDelta: number;
  proteinPerKg: number;
}> = [
  {
    key: 'cut',
    label: 'تنشيف وخسارة دهون',
    shortDesc: 'تقليل نسبة الدهون مع الحفاظ على الكتلة العضلية',
    calorieDelta: -450,
    proteinPerKg: 2.0,
  },
  {
    key: 'recomp',
    label: 'شد ونحت الجسم',
    shortDesc: 'خسارة دهون بطيئة وبناء عضل في نفس الوقت',
    calorieDelta: -150,
    proteinPerKg: 2.0,
  },
  {
    key: 'bulk',
    label: 'تضخيم وبناء عضل',
    shortDesc: 'زيادة وزن صافية مع أقل نسبة دهون ممكنة',
    calorieDelta: 350,
    proteinPerKg: 1.8,
  },
  {
    key: 'athletic',
    label: 'لياقة وقوة وثبات',
    shortDesc: 'رفع الأداء والقوة في الجيم مع ثبات الوزن',
    calorieDelta: 0,
    proteinPerKg: 1.7,
  },
];

export const ACTIVITY_OPTIONS: Array<{
  key: ActivityLevel;
  label: string;
  factor: number;
}> = [
  { key: 'sedentary', label: 'قليل الحركة (عمل مكتبي)', factor: 1.2 },
  { key: 'light', label: 'نشاط خفيف (1–2 يوم تمرين)', factor: 1.375 },
  { key: 'moderate', label: 'متوسط (3–4 أيام تمرين)', factor: 1.55 },
  { key: 'active', label: 'نشيط (5–6 أيام تمرين)', factor: 1.725 },
  { key: 'athlete', label: 'رياضي / مجهود بدني عالي يوميًا', factor: 1.9 },
];

export const DEFAULT_PROFILE: UserProfile = {
  name: 'بطل عزم',
  gender: 'male',
  age: 24,
  heightCm: 178,
  currentWeightKg: 84,
  targetWeightKg: 76,
  activity: 'moderate',
  goal: 'cut',
  workoutLocation: 'gym',
  daysPerWeek: 4,
  useCreatine: true,
  creatineMode: 'maintenance',
  hasMedicalCondition: false,
  medicalNotes: '',
};

export const SEED_WEIGHT_LOG: WeightEntry[] = [
  { id: 'w-1', date: '2026-12-03', weightKg: 86.2 },
  { id: 'w-2', date: '2026-12-10', weightKg: 85.6 },
  { id: 'w-3', date: '2026-12-17', weightKg: 85.0 },
  { id: 'w-4', date: '2026-12-24', weightKg: 84.5 },
  { id: 'w-5', date: '2026-12-31', weightKg: 84.0 },
];

export function calculatePlan(profile: UserProfile): CalculatedPlan {
  const weight = Math.max(35, Math.min(220, profile.currentWeightKg));
  const height = Math.max(120, Math.min(230, profile.heightCm));
  const age = Math.max(14, Math.min(85, profile.age));

  // Mifflin-St Jeor equation
  const bmr = Math.round(
    10 * weight + 6.25 * height - 5 * age + (profile.gender === 'male' ? 5 : -161)
  );

  const actFactor =
    ACTIVITY_OPTIONS.find((a) => a.key === profile.activity)?.factor ?? 1.55;
  const tdee = Math.round(bmr * actFactor);

  const goalMeta = GOAL_OPTIONS.find((g) => g.key === profile.goal) ?? GOAL_OPTIONS[0];
  const safeFloorCalories = profile.gender === 'male' ? 1500 : 1200;

  // Accurate Body Fat %: U.S. Navy circumference formula when valid, otherwise Deurenberg BMI estimate
  const heightM = height / 100;
  const bmi = Number((weight / (heightM * heightM)).toFixed(1));
  const healthyMinKg = Math.round(18.5 * heightM * heightM);
  const healthyMaxKg = Math.round(24.9 * heightM * heightM);

  const waist = Number(profile.waistCm) || 0;
  const neck = Number(profile.neckCm) || 0;
  const hip = Number(profile.hipCm) || 0;

  let bodyFatPct = 0;
  let bodyFatSource: 'navy' | 'bmi' = 'bmi';

  if (profile.gender === 'male' && waist > neck + 5 && neck >= 25 && waist >= 50) {
    const rawNavy =
      495 /
        (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) -
      450;
    if (Number.isFinite(rawNavy)) {
      bodyFatPct = rawNavy;
      bodyFatSource = 'navy';
    }
  } else if (
    profile.gender === 'female' &&
    waist >= 45 &&
    hip >= 60 &&
    neck >= 22 &&
    waist + hip > neck + 10
  ) {
    const rawNavy =
      495 /
        (1.29579 -
          0.35004 * Math.log10(waist + hip - neck) +
          0.221 * Math.log10(height)) -
      450;
    if (Number.isFinite(rawNavy)) {
      bodyFatPct = rawNavy;
      bodyFatSource = 'navy';
    }
  }

  if (bodyFatSource === 'bmi') {
    const sexVal = profile.gender === 'male' ? 1 : 0;
    bodyFatPct = 1.2 * bmi + 0.23 * age - 10.8 * sexVal - 5.4;
  }

  bodyFatPct = Number(
    Math.max(profile.gender === 'male' ? 6 : 13, Math.min(52, bodyFatPct)).toFixed(1)
  );
  const fatMassKg = Number(((weight * bodyFatPct) / 100).toFixed(1));
  const leanMassKg = Number(Math.max(20, weight - fatMassKg).toFixed(1));

  const waistToHeightRatio =
    waist >= 45 && waist <= 190 ? Number((waist / height).toFixed(2)) : null;
  const waistRiskLabel =
    waistToHeightRatio === null
      ? null
      : waistToHeightRatio < 0.5
        ? 'ممتاز وصحي (أقل من 0.50)'
        : waistToHeightRatio < 0.6
          ? 'انتباه للدهون البطنية (0.50–0.59)'
          : 'مرتفع — يُنصح بتنشيف تدريجي';

  // Smart safe calorie delta: avoid aggressive deficits if user reports a medical condition
  const rawDelta =
    profile.hasMedicalCondition && goalMeta.calorieDelta < 0
      ? 0
      : goalMeta.key === 'cut'
        ? profile.gender === 'female'
          ? -350
          : -450
        : goalMeta.calorieDelta;

  const targetCalories = Math.max(safeFloorCalories, tdee + rawDelta);
  const dailyDelta = targetCalories - tdee;

  const proteinG = Math.round(
    (goalMeta.key === 'cut' ? leanMassKg * 2.2 : weight * goalMeta.proteinPerKg)
  );
  const proteinCalories = proteinG * 4;
  const fatsCalories = Math.round(targetCalories * 0.25);
  const fatsG = Math.round(fatsCalories / 9);
  const carbsG = Math.max(
    50,
    Math.round((targetCalories - proteinCalories - fatsCalories) / 4)
  );

  const bmiLabel =
    bmi < 18.5
      ? 'نحيف'
      : bmi < 25
        ? 'وزن طبيعي'
        : bmi < 30
          ? 'وزن زائد بسيط'
          : 'مرتفع (ينصح بخطة تنشيف)';

  const weightDiffKg = Number((profile.targetWeightKg - weight).toFixed(1));
  const absDiff = Math.abs(weightDiffKg);

  // Safe weekly fat-loss pace scales with body weight (~0.5% to 0.8% per week)
  const recommendedWeeklyLossKg = Number(
    Math.max(0.3, Math.min(0.9, weight * (profile.gender === 'female' ? 0.006 : 0.007))).toFixed(2)
  );
  const weeklyPace =
    profile.goal === 'cut'
      ? profile.hasMedicalCondition
        ? 0.25
        : recommendedWeeklyLossKg
      : profile.goal === 'bulk'
        ? 0.35
        : 0.25;
  const estimatedWeeks =
    absDiff < 0.5 ? 0 : Math.max(1, Math.round(absDiff / weeklyPace));

  const fatLossPhaseNote = profile.hasMedicalCondition
    ? 'تم ضبط السعرات على الثبات كإجراء أمان — يُرجى مراجعة طبيبك قبل أي عجز حراري.'
    : profile.gender === 'female'
      ? bodyFatPct > 32
        ? 'التركيز على مشي يومي + تمارين بدون ضغط على الركب + بروتين عالي في كل وجبة.'
        : 'التركيز على نحت الجزء السفلي والبطن بعجز خفيف وآمن للحفاظ على الحديد والطاقة.'
      : bodyFatPct > 25
        ? 'التركيز على خسارة دهون البطن بعجز معتدل وحرق يومي مع الحفاظ على الكتلة العضلية.'
        : 'تنشيف ذكي ومتوازن للحفاظ على العضل والقوة مع إبراز التفاصيل العضلية.';

  const baseWater = weight * 0.035;
  const creatineBonus = profile.useCreatine ? 0.7 : 0;
  const waterLiters = Number(
    Math.min(5.0, Math.max(2.5, baseWater + creatineBonus)).toFixed(1)
  );

  // Evidence-based creatine dosing: ~0.04–0.05 g/kg clamped between 3 and 5 g/day
  const rawDose = weight * 0.05;
  const creatineDailyG = Math.min(5, Math.max(3, Math.round(rawDose * 2) / 2));

  return {
    bmr,
    tdee,
    targetCalories,
    dailyDelta,
    proteinG,
    carbsG,
    fatsG,
    bmi,
    bmiLabel,
    bodyFatPct,
    bodyFatSource,
    fatMassKg,
    leanMassKg,
    waistToHeightRatio,
    waistRiskLabel,
    recommendedWeeklyLossKg,
    safeFloorCalories,
    fatLossPhaseNote,
    healthyMinKg,
    healthyMaxKg,
    weightDiffKg,
    estimatedWeeks,
    waterLiters,
    creatineDailyG,
    creatineLoadingG: 20,
    creatineLoadingDays: 5,
  };
}

export const MEAL_SLOTS: Array<{
  key: MealSlotKey;
  label: string;
  time: string;
  calorieShare: number;
  options: MealOption[];
}> = [
  {
    key: 'breakfast',
    label: 'الإفطار',
    time: '8:00 – 10:00 ص',
    calorieShare: 0.26,
    options: [
      {
        id: 'bf-eggs-foul',
        title: 'فول بالكمون وزيت الزيتون + بيض مسلوق + عيش بلدي',
        budgetTier: 'budget',
        baseCalories: 520,
        proteinRatio: 0.28,
        carbsRatio: 0.44,
        fatsRatio: 0.28,
        ingredients: ['3 بيضات مسلوقة', '5 ملاعق فول سادة بالليمون والكمون', 'نصف رغيف بلدي', 'ملعقة زيت زيتون + طماطم وخيار'],
        prepTime: '10 دقائق',
      },
      {
        id: 'bf-taamiya-oven',
        title: 'طعمية بيتي في الفرن + جبنة قريش + عيش بلدي',
        budgetTier: 'budget',
        baseCalories: 490,
        proteinRatio: 0.26,
        carbsRatio: 0.46,
        fatsRatio: 0.28,
        ingredients: ['3 أقراص طعمية مشوية بدون قلي', '120 جم جبنة قريش بالبقدونس', 'نصف رغيف بلدي', 'جرجير وطماطم'],
        prepTime: '12 دقيقة',
      },
      {
        id: 'bf-oats',
        title: 'شوفان باللبن والموز وزبدة الفول السوداني',
        budgetTier: 'home',
        baseCalories: 540,
        proteinRatio: 0.22,
        carbsRatio: 0.54,
        fatsRatio: 0.24,
        ingredients: ['70 جم شوفان', 'كوب لبن قليل الدسم', 'ثمرة موز متوسطة', 'ملعقة كبيرة زبدة فول سوداني'],
        prepTime: '5 دقائق',
      },
      {
        id: 'bf-cottage',
        title: 'جبنة قريش بالزعتر + 2 بيضة + توست أسمر',
        budgetTier: 'high_protein',
        baseCalories: 480,
        proteinRatio: 0.36,
        carbsRatio: 0.38,
        fatsRatio: 0.26,
        ingredients: ['180 جم جبنة قريش', '2 بيضة مسلوقة أو عيون بدون زيت كثير', '2 شريحة توست أسمر', 'خيار وطماطم وزعتر'],
        prepTime: '5 دقائق',
      },
    ],
  },
  {
    key: 'lunch',
    label: 'الغداء (الوجبة الأساسية)',
    time: '2:00 – 4:00 م',
    calorieShare: 0.36,
    options: [
      {
        id: 'ln-koshari-fit',
        title: 'كشري بيتي صحي (عدس أسود + أرز + حمص + بيض مسلوق)',
        budgetTier: 'budget',
        baseCalories: 640,
        proteinRatio: 0.26,
        carbsRatio: 0.56,
        fatsRatio: 0.18,
        ingredients: ['كوب عدس بجبة + حمص مسلوق', '6 ملاعق أرز مصري + 4 ملاعق مكرونة', 'صلصة طماطم خفيفة بالثوم والخل', '2 بيضة مسلوقة لرفع البروتين'],
        prepTime: '20 دقيقة',
      },
      {
        id: 'ln-kebda',
        title: 'كبدة إسكندراني دايت + عيش بلدي + سلطة طحينة خفيفة',
        budgetTier: 'budget',
        baseCalories: 630,
        proteinRatio: 0.34,
        carbsRatio: 0.42,
        fatsRatio: 0.24,
        ingredients: ['200 جم كبدة مشوحة في ملعقة زيت واحدة', 'فلفل رومي وثوم وكمون وليمون', 'رغيف إلا ربع بلدي', 'طبق سلطة خضراء كبير'],
        prepTime: '15 دقيقة',
      },
      {
        id: 'ln-chicken',
        title: 'صدور فراخ مشوية + أرز مصري + ملوخية أو خضار سوتيه',
        budgetTier: 'home',
        baseCalories: 700,
        proteinRatio: 0.34,
        carbsRatio: 0.48,
        fatsRatio: 0.18,
        ingredients: ['200 جم صدور فراخ مشوية', '8–10 ملاعق أرز مصري أو بسمتي', 'طبق ملوخية أو بامية مطبوخة خفيف', 'سلطة خضراء بالليمون'],
        prepTime: '20 دقيقة',
      },
      {
        id: 'ln-fish',
        title: 'سمك بلطي أو ماكريل مشوي + أرز صيادية خفيف + سلطة',
        budgetTier: 'home',
        baseCalories: 660,
        proteinRatio: 0.33,
        carbsRatio: 0.45,
        fatsRatio: 0.22,
        ingredients: ['250–300 جم سمك مشوي بالردة', '8 ملاعق أرز صيادية بزيت خفيف', 'سلطة بلدي بالليمون والكمون'],
        prepTime: '25 دقيقة',
      },
      {
        id: 'ln-beef',
        title: 'كفتة بيتي مشوية + بطاطس مشوية في الفرن + سلطة',
        budgetTier: 'high_protein',
        baseCalories: 720,
        proteinRatio: 0.34,
        carbsRatio: 0.40,
        fatsRatio: 0.26,
        ingredients: ['200 جم لحم صافي مفروم متبل مشوي', '220 جم بطاطس مشوية بالأعشاب', 'طبق سلطة خضراء + ملعقة زبادي بالخيار'],
        prepTime: '25 دقيقة',
      },
    ],
  },
  {
    key: 'snack',
    label: 'وجبة قبل / بعد التمرين',
    time: '6:00 – 7:30 م',
    calorieShare: 0.16,
    options: [
      {
        id: 'sn-termes',
        title: 'ترمس بالليمون والكمون + موزة أو بلح',
        budgetTier: 'budget',
        baseCalories: 310,
        proteinRatio: 0.30,
        carbsRatio: 0.56,
        fatsRatio: 0.14,
        ingredients: ['كوب ترمس أو حمص الشام مسلوق', 'ثمرة موز أو 3 حبات تمر', 'رشة كمون وليمون'],
        prepTime: '2 دقيقة',
      },
      {
        id: 'sn-yogurt',
        title: 'زبادي بلدي أو يوناني + تمر + سوداني نيء',
        budgetTier: 'home',
        baseCalories: 320,
        proteinRatio: 0.28,
        carbsRatio: 0.50,
        fatsRatio: 0.22,
        ingredients: ['كوب زبادي بلدي كبير أو يوناني', '3 حبات تمر', '15 جم سوداني أو مكسرات غير مملحة'],
        prepTime: '2 دقيقة',
      },
      {
        id: 'sn-potato',
        title: 'بطاطا حلوة مشوية + علبة تونة مصفاة',
        budgetTier: 'high_protein',
        baseCalories: 340,
        proteinRatio: 0.36,
        carbsRatio: 0.49,
        fatsRatio: 0.15,
        ingredients: ['150 جم بطاطا حلوة مشوية', 'علبة تونة مصفاة من الزيت أو الماء', 'ليمون وفلفل أسود'],
        prepTime: '5 دقائق',
      },
    ],
  },
  {
    key: 'dinner',
    label: 'العشاء',
    time: '9:00 – 10:30 م',
    calorieShare: 0.22,
    options: [
      {
        id: 'dn-quraish',
        title: 'جبنة قريش بالبقدونس + سوداني نيء + خيار',
        budgetTier: 'budget',
        baseCalories: 380,
        proteinRatio: 0.36,
        carbsRatio: 0.18,
        fatsRatio: 0.46,
        ingredients: ['200 جم جبنة قريش طازجة', '20 جم فول سوداني محمص بدون ملح', 'خيار وفلفل رومي وجرجير'],
        prepTime: '3 دقائق',
      },
      {
        id: 'dn-lentil',
        title: 'شوربة عدس أصفر خفيفة + 2 بيضة مسلوقة',
        budgetTier: 'home',
        baseCalories: 420,
        proteinRatio: 0.30,
        carbsRatio: 0.46,
        fatsRatio: 0.24,
        ingredients: ['طبق شوربة عدس أصفر بدون سمن زائد', '2 بيضة مسلوقة', 'رشة كمون وعصرة ليمون'],
        prepTime: '15 دقيقة',
      },
      {
        id: 'dn-tuna-salad',
        title: 'سلطة تونة بلدي + نصف رغيف أسمر أو بلدي',
        budgetTier: 'high_protein',
        baseCalories: 420,
        proteinRatio: 0.38,
        carbsRatio: 0.36,
        fatsRatio: 0.26,
        ingredients: ['علبة تونة قطعة واحدة مصفاة', 'خس وخيار وطماطم وبصل أخضر', 'نصف رغيف بلدي', 'ملعقة صغيرة زيت زيتون وليمون'],
        prepTime: '5 دقائق',
      },
    ],
  },
];

export const EGYPTIAN_SWAPS: Array<{
  category: string;
  items: string;
}> = [
  {
    category: 'بدائل البروتين (نفس الكمية تقريبًا)',
    items: '150 جم صدور فراخ = 200 جم سمك بلطي مشوي = علبة تونة مصفاة = 200 جم جبنة قريش + بيضة = 140 جم كبدة أو لحم صافي',
  },
  {
    category: 'بدائل الكارب المصري',
    items: 'نصف رغيف بلدي = 6 ملاعق أرز مطبوخ = 6 ملاعق مكرونة = 180 جم بطاطس أو بطاطا مشوية = 50 جم شوفان جاف',
  },
  {
    category: 'بدائل الدهون الصحية',
    items: 'ملعقة كبيرة زيت زيتون = 15 جم سوداني نيء أو لوز = ملعقة صغيرة طحينة = نصف ثمرة أفوكادو',
  },
];

export const EGYPTIAN_GROCERY_ITEMS: Array<{ id: string; label: string; group: string }> = [
  { id: 'gr-1', label: 'طبق بيض بلدي أو أبيض (30 بيضة)', group: 'بروتين' },
  { id: 'gr-2', label: '1 كجم صدور فراخ أو وراك مخليّة', group: 'بروتين' },
  { id: 'gr-3', label: 'نصف كجم جبنة قريش طازجة', group: 'بروتين' },
  { id: 'gr-4', label: 'علبتين تونة قطعة واحدة + سمك بلطي مشوي', group: 'بروتين' },
  { id: 'gr-5', label: 'فول تدميس + عدس بجبة + عدس أصفر', group: 'اقتصادي' },
  { id: 'gr-6', label: 'ترمس أو حمص الشام للتسالي الصحية', group: 'اقتصادي' },
  { id: 'gr-7', label: 'عيش بلدي + أرز مصري + بطاطا حلوة + شوفان', group: 'كارب' },
  { id: 'gr-8', label: 'طماطم + خيار + جرجير + بقدونس + ليمون + موز', group: 'خضار وفاكهة' },
  { id: 'gr-9', label: 'زبادي بلدي + لبن + سوداني نيء + زيت زيتون', group: 'دهون وألبان' },
];

export const GOAL_WORKOUT_PROFILES: Record<
  GoalType,
  {
    badge: string;
    strategy: string;
    tempo: string;
    cardioNote: string;
    repsSummary: string;
    setsSummary: string;
  }
> = {
  cut: {
    badge: 'تلقائي لهدف التنشيف',
    strategy: 'حجم مركّز يحافظ على العضل بدون إرهاق زائد في العجز، مع تكرارات أعلى وراحة أقصر لرفع الحرق.',
    tempo: 'نزول 2 ثانية — صعود سريع ومنضبط',
    cardioNote: 'اختم بـ 15–20 دقيقة مشي مائل أو نط حبل بعد الحديد.',
    repsSummary: '10–15 تكرار · راحة 45–75 ثانية',
    setsSummary: '3 مجموعات (4 للأساسي الأول) · 5 تمارين مركّزة',
  },
  recomp: {
    badge: 'تلقائي لهدف الشد والنحت',
    strategy: 'توازن مثالي بين الأوزان الأساسية لتحفيز البناء والتمارين العازلة لنحت التفاصيل.',
    tempo: 'نزول 3 ثوانٍ — ثبات لحظة — صعود قوي',
    cardioNote: '10–12 دقيقة كارديو متوسط الشدة 3 مرات أسبوعيًا.',
    repsSummary: '8–12 تكرار · راحة 60–90 ثانية',
    setsSummary: '3–4 مجموعات · 5–6 تمارين متوازنة',
  },
  bulk: {
    badge: 'تلقائي لهدف التضخيم الصافي',
    strategy: 'أعلى حجم تدريبي مع تمرين عزل إضافي وأوقات راحة كاملة لاستهداف أقصى وزن وتحفيز النمو.',
    tempo: 'تحكم كامل بالوزن والتركيز على المدى الحركي الكامل',
    cardioNote: 'مشي خفيف 10 دقائق فقط للإحماء أو تنشيط الدورة الدموية.',
    repsSummary: '6–10 تكرارات ثقيلة · راحة 90–150 ثانية',
    setsSummary: '4 مجموعات للأساسية + تمرين عزل إضافي لكل يوم',
  },
  athletic: {
    badge: 'تلقائي لهدف اللياقة والقوة',
    strategy: 'تمارين مركبة انفجارية مع ثبات للجذع وقوة قبضة عالية لرفع الأداء البدني بدون حجم زائد.',
    tempo: 'انفجار في الدفع والسحب مع ثبات كامل للوسط',
    cardioNote: 'فواصل جري خفيفة أو حمل ثقيل لمدة 10 دقائق مرتين أسبوعيًا.',
    repsSummary: '5–8 تكرارات قوة · راحة 90–120 ثانية',
    setsSummary: '4 مجموعات للأساسي · 3 للمساعدة + فاصل انفجاري',
  },
};

export function countDaySets(day: WorkoutDay): number {
  return day.exercises.reduce((sum, ex) => {
    const match = ex.sets.match(/^(\d+)/);
    return sum + (match ? Number(match[1]) : 0);
  }, 0);
}

export const COACH_PHRASES: string[] = [
  'الراحة جزء من الشغل — خُد نفس عميق واضبط تركيزك للتمرين الجاي.',
  'الفرق بين العادي والبطل بيحصل في آخر تكرارين لما جسمك يقول كفاية.',
  'اشرب بوقين مية، افرد ضهرك، وخلّي كل عدة محسوبة بأداء نظيف.',
  'أنت مش جاي تعد تكرارات — أنت جاي تبني نسخة أقوى من نفسك النهارده.',
  'ثبّت إيقاع تنفسك وانسى الموبايل لحظة؛ التمرين الجاي يستاهل 100% من تركيزك.',
  'كل دقيقة التزام في الجيم بتقرّبك خطوة حقيقية من الجسم اللي بتحلم بيه.',
  'الوزن بيتقل بالتدريج، بس العزيمة بتتقال من أول ثانية — يلا بينا!',
  'خلّي النزول بطيء ومحكم، وسيطر على الوزن قبل ما يسيطر عليك.',
  'مفيش أعذار النهارده؛ اللي بدأ صح بيكمل للآخر بنفس الروح.',
  'ركّز على إحساس العضلة مش الرقم المكتوب بس — الجودة هي اللي بتكسب.',
  'نص التمرينة عدى وبقيت أقرب للنهاية — شد حيلك يا بطل عزم.',
  'نَفَس منتظم، قبضة ثابتة، وثقة كاملة في الخطوة الجاية.',
];

function setSetsPrefix(setsText: string, count: number): string {
  return setsText.replace(/^\d+/, String(Math.max(1, count)));
}

function tuneForGoal(
  ex: ExerciseItem,
  goal: GoalType,
  index: number,
  category: 'main' | 'forearms' | 'triceps'
): ExerciseItem {
  if (category === 'forearms') {
    if (goal === 'cut') {
      const restSec = Math.max(30, Math.round((ex.restSeconds * 0.75) / 5) * 5);
      const reps = ex.sets
        .replace('12–15', '15–20')
        .replace('10–12', '12–15');
      return { ...ex, sets: setSetsPrefix(reps, 3), restSeconds: restSec, rest: `${restSec} ث` };
    }
    if (goal === 'bulk') {
      const restSec = Math.min(90, Math.round((ex.restSeconds * 1.2) / 5) * 5);
      const reps = ex.sets
        .replace('15–20', '12–15')
        .replace('12–15', '10–12');
      const count = ex.id === 'fa-twist' || ex.id === 'ft-9' ? 2 : 3;
      return { ...ex, sets: setSetsPrefix(reps, count), restSeconds: restSec, rest: `${restSec} ث` };
    }
    if (goal === 'athletic') {
      const restSec = Math.min(90, Math.round((ex.restSeconds * 1.1) / 5) * 5);
      const reps = ex.sets
        .replace('12–15', '8–10')
        .replace('10–12', '8–10')
        .replace('40 ثانية', '45 ثانية');
      const count = ex.id === 'ft-8' ? 4 : 3;
      return { ...ex, sets: setSetsPrefix(reps, count), restSeconds: restSec, rest: `${restSec} ث` };
    }
    // recomp
    const count = index === 0 ? 4 : 3;
    return { ...ex, sets: setSetsPrefix(ex.sets, count) };
  }

  if (category === 'triceps') {
    if (goal === 'cut') {
      const restSec = Math.max(40, Math.round((ex.restSeconds * 0.75) / 5) * 5);
      const reps = ex.sets
        .replace('8–10', '12–15')
        .replace('10–12', '12–15');
      return { ...ex, sets: setSetsPrefix(reps, 3), restSeconds: restSec, rest: `${restSec} ث` };
    }
    if (goal === 'bulk') {
      const restSec = Math.min(120, Math.round((ex.restSeconds * 1.2) / 5) * 5);
      const reps = ex.sets.replace('10–12', '8–10');
      const count = ex.id === 'ft-1' || ex.id === 'ft-4' ? 4 : 3;
      return { ...ex, sets: setSetsPrefix(reps, count), restSeconds: restSec, rest: `${restSec} ث` };
    }
    if (goal === 'athletic') {
      const restSec = Math.min(105, Math.round((ex.restSeconds * 1.1) / 5) * 5);
      const reps = ex.sets
        .replace('10–12', '8–10')
        .replace('8–10', '6–8');
      return { ...ex, sets: setSetsPrefix(reps, 3), restSeconds: restSec, rest: `${restSec} ث` };
    }
    return { ...ex, sets: setSetsPrefix(ex.sets, 3) };
  }

  // Main split days
  if (goal === 'cut') {
    const restSec = Math.max(40, Math.round((ex.restSeconds * 0.75) / 5) * 5);
    const reps = ex.sets
      .replace('6–8', '10–12')
      .replace('8–10', '12–15')
      .replace('10–12', '12–15');
    // Keep muscle-preserving 4 sets only on the first main compound exercise; 3 sets on the rest
    const count = index === 0 ? 4 : 3;
    return { ...ex, sets: setSetsPrefix(reps, count), restSeconds: restSec, rest: `${restSec} ث` };
  }
  if (goal === 'bulk') {
    const restSec = Math.min(150, Math.round((ex.restSeconds * 1.2) / 5) * 5);
    const reps = ex.sets
      .replace('12–15', '10–12')
      .replace('10–12', '8–10');
    // Higher hypertrophy volume: 4 sets on the first 3 primary lifts, 3 on later isolation
    const count = index < 3 ? 4 : 3;
    return { ...ex, sets: setSetsPrefix(reps, count), restSeconds: restSec, rest: `${restSec} ث` };
  }
  if (goal === 'athletic') {
    const restSec = Math.min(135, Math.round((ex.restSeconds * 1.1) / 5) * 5);
    const reps = ex.sets
      .replace('10–12', '6–8')
      .replace('8–10', '5–8');
    // Quality explosive strength: 4 sets on first 2 compounds, 3 on accessories
    const count = index < 2 ? 4 : 3;
    return { ...ex, sets: setSetsPrefix(reps, count), restSeconds: restSec, rest: `${restSec} ث` };
  }
  // recomp
  const count = index < 2 ? 4 : 3;
  return { ...ex, sets: setSetsPrefix(ex.sets, count) };
}

export function buildForearmsDay(goal: GoalType = 'recomp'): WorkoutDay {
  const pool: Record<string, ExerciseItem> = {
    'ft-5': {
      id: 'ft-5',
      name: 'لف معصم أمامي بالبار أو الدمبل (Wrist Curl)',
      muscle: 'سواعد داخلية (Flexors)',
      sets: '4 × 15–20',
      rest: '45 ث',
      restSeconds: 45,
      tip: 'مدى حركي كامل من أطراف الأصابع لأعلى ثني ممكن.',
    },
    'ft-6': {
      id: 'ft-6',
      name: 'لف معصم عكسي بالبار (Reverse Wrist Curl)',
      muscle: 'سواعد خارجية (Extensors)',
      sets: '3 × 15–20',
      rest: '45 ث',
      restSeconds: 45,
      tip: 'استخدم وزن متوسط وحركة هادئة لحماية مفصل الرسغ.',
    },
    'ft-7': {
      id: 'ft-7',
      name: 'مرجحة عكسية بالبار المتعرج (Reverse Curl)',
      muscle: 'ساعد علوي (Brachioradialis)',
      sets: '3 × 12–15',
      rest: '60 ث',
      restSeconds: 60,
      tip: 'اقبض بقوة على البار بدون هز الضهر أو الأكتاف.',
    },
    'fa-hammer': {
      id: 'fa-hammer',
      name: 'مرجحة شاكوش بالدمبل (Hammer Curl)',
      muscle: 'ساعد علوي وسمك الذراع',
      sets: '3 × 10–12',
      rest: '60 ث',
      restSeconds: 60,
      tip: 'ثبّت الكوعين جنب جسمك وارفع بالقبضة المحايدة بدون تأرجح.',
    },
    'fa-twist': {
      id: 'fa-twist',
      name: 'تدوير معصم بدمبل خفيف (Pronation / Supination)',
      muscle: 'تدوير وثبات الساعد',
      sets: '3 × 12 لكل اتجاه',
      rest: '45 ث',
      restSeconds: 45,
      tip: 'أسند الساعد على الفخذ أو البنش ولف الرسغ ببطء وتحكم كامل.',
    },
    'ft-8': {
      id: 'ft-8',
      name: 'مشية المزارع بدمبل ثقيل (Farmer’s Carry)',
      muscle: 'قبضة وسواعد',
      sets: '3 × 40 ثانية',
      rest: '60 ث',
      restSeconds: 60,
      tip: 'الصدر مرفوع والأكتاف للخلف بخطوات ثابتة ومتوازنة.',
    },
    'ft-9': {
      id: 'ft-9',
      name: 'تعلّق ثابت على العقلة (Dead Hang)',
      muscle: 'قوة القبضة',
      sets: '3 × أقصى وقت',
      rest: '60 ث',
      restSeconds: 60,
      tip: 'تنفس بعمق واضغط بكف إيدك بالكامل على البار.',
    },
  };

  const orderByGoal: Record<GoalType, string[]> = {
    bulk: ['ft-5', 'ft-6', 'ft-7', 'fa-hammer', 'fa-twist', 'ft-8', 'ft-9'],
    recomp: ['ft-5', 'ft-6', 'ft-7', 'fa-twist', 'ft-8'],
    cut: ['ft-5', 'ft-6', 'ft-7', 'ft-9'],
    athletic: ['ft-7', 'fa-hammer', 'ft-8', 'ft-9'],
  };

  const focusByGoal: Record<GoalType, string> = {
    bulk: 'حجم كامل لبروز السواعد وزيادة سمكها وقوة القبضة',
    recomp: 'توازن مثالي بين الساعد الداخلي والخارجي وثبات الرسغ',
    cut: '4 تمارين مركّزة بوقت راحة قصير لحماية الرسغ وشده',
    athletic: 'تركيز خاص على قوة القبضة الانفجارية والتحمل الوظيفي',
  };

  const exercises = orderByGoal[goal].map((id, idx) =>
    tuneForGoal(pool[id], goal, idx, 'forearms')
  );

  return {
    id: 'forearms-solo',
    title: 'يوم مستقل: السواعد',
    focus: focusByGoal[goal],
    exercises,
  };
}

export function buildTricepsDay(goal: GoalType = 'recomp'): WorkoutDay {
  const pool: Record<string, ExerciseItem> = {
    'ft-1': {
      id: 'ft-1',
      name: 'دفع كابل بالحبل (Rope Triceps Pushdown)',
      muscle: 'ترايسبس',
      sets: '4 × 10–12',
      rest: '60 ث',
      restSeconds: 60,
      tip: 'افصل الحبل للخارج آخر الحركة وثبّت الكوعين جنب جسمك.',
    },
    'ft-2': {
      id: 'ft-2',
      name: 'تمديد ترايسبس فوق الرأس بالدمبل أو الكابل (Overhead Extension)',
      muscle: 'ترايسبس (الرأس الطويل)',
      sets: '3 × 10–12',
      rest: '75 ث',
      restSeconds: 75,
      tip: 'انزل لحد ما تحس بشد كامل في الرأس الطويل قبل الدفع.',
    },
    'ft-3': {
      id: 'ft-3',
      name: 'سكل كراشر بالبار المتعرج (Skull Crushers)',
      muscle: 'ترايسبس',
      sets: '3 × 8–10',
      rest: '90 ث',
      restSeconds: 90,
      tip: 'تحكم في النزول البطيء فوق الجبهة مباشرة دون فتح الكوعين.',
    },
    'ft-4': {
      id: 'ft-4',
      name: 'ضغط بنش قبضة ضيقة أو متوازي (Close-Grip Press / Dips)',
      muscle: 'ترايسبس (قوة)',
      sets: '3 × 8–10',
      rest: '90 ث',
      restSeconds: 90,
      tip: 'خلي جسمك مستقيم نسبيًا للتركيز الأكبر على الترايسبس.',
    },
  };

  const orderByGoal: Record<GoalType, string[]> = {
    bulk: ['ft-1', 'ft-2', 'ft-3', 'ft-4'],
    recomp: ['ft-1', 'ft-2', 'ft-3', 'ft-4'],
    cut: ['ft-1', 'ft-2', 'ft-4'],
    athletic: ['ft-4', 'ft-1', 'ft-3'],
  };

  const exercises = orderByGoal[goal].map((id, idx) =>
    tuneForGoal(pool[id], goal, idx, 'triceps')
  );

  return {
    id: 'triceps-solo',
    title: 'يوم خاص: الترايسبس',
    focus: 'تكبير وتفصيل الرؤوس الثلاثة للترايسبس بشكل منفصل عن السواعد',
    exercises,
  };
}

export function buildWorkoutSplit(
  daysPerWeek: 3 | 4 | 5 | 6,
  goal: GoalType = 'recomp'
): WorkoutDay[] {
  const finishForGoal: Record<GoalType, ExerciseItem> = {
    cut: {
      id: 'fin-cut',
      name: 'فاصل حرق: مشي مائل سريع أو نط حبل',
      muscle: 'لياقة وحرق دهون',
      sets: '1 × 15 دقيقة',
      rest: '0 ث',
      restSeconds: 30,
      tip: 'حافظ على نبض متوسط إلى مرتفع وتنفس منتظم لرفع الحرق بعد الحديد.',
    },
    recomp: {
      id: 'fin-recomp',
      name: 'ثبات بطن + كارديو خفيف (Plank + Incline Walk)',
      muscle: 'كور ولياقة',
      sets: '2 × 45 ث / 10 د',
      rest: '45 ث',
      restSeconds: 45,
      tip: 'شد البطن للداخل مع استقامة كاملة من الكتف للكعب.',
    },
    bulk: {
      id: 'fin-bulk',
      name: 'إطالات وتفكيك عضلي للعضلات المجهدة',
      muscle: 'استشفاء ونمو',
      sets: '1 × 6 دقائق',
      rest: '0 ث',
      restSeconds: 30,
      tip: 'يساعد على تحسين تدفق الدم وتقليل الشد لتسريع التعافي.',
    },
    athletic: {
      id: 'fin-ath',
      name: 'سبرنتات خفيفة أو Farmer Carry انفجاري',
      muscle: 'أداء انفجاري وكور',
      sets: '4 × 30 ثانية',
      rest: '60 ث',
      restSeconds: 60,
      tip: 'ابدأ كل جولة بسرعة عالية وثبّت الوسط طوال الحركة.',
    },
  };

  const bulkExtraByType: Record<string, ExerciseItem> = {
    push: {
      id: 'p-6',
      name: 'تفتيح صدر بالكابل (Cable Chest Fly)',
      muscle: 'صدر داخلي (عزل)',
      sets: '3 × 10–12',
      rest: '75 ث',
      restSeconds: 75,
      tip: 'اضغط بالصدر في المنتصف لثانية كاملة مع فتح بطيء للذراعين.',
    },
    pull: {
      id: 'pl-6',
      name: 'سحب كابل مستقيم الذراعين (Straight-Arm Pulldown)',
      muscle: 'مجنص وعرض الظهر',
      sets: '3 × 10–12',
      rest: '75 ث',
      restSeconds: 75,
      tip: 'ثبّت ميل الجذع واسحب البار للفخذ بالتركيز على المجنص فقط.',
    },
    legs: {
      id: 'lg-6',
      name: 'رفرفة أرجل أمامي (Leg Extension)',
      muscle: 'فخذ أمامي (عزل)',
      sets: '3 × 10–12',
      rest: '75 ث',
      restSeconds: 75,
      tip: 'اثبت ثانية واحدة في القمة لعصر العضلة الرباعية بالكامل.',
    },
    upper: {
      id: 'u-6',
      name: 'رفرفة كتف خلفي بالدمبل أو الجهاز (Rear Delt Fly)',
      muscle: 'كتف خلفي وأعلى الظهر',
      sets: '3 × 12–15',
      rest: '60 ث',
      restSeconds: 60,
      tip: 'ارفع بالكوعين للخارج بدون شد الرقبة أو رفع الكتفين.',
    },
    lower: {
      id: 'lo-5',
      name: 'دفع الحوض بالبار (Barbell Hip Thrust)',
      muscle: 'أرداف وفخذ خلفي',
      sets: '3 × 8–10',
      rest: '90 ث',
      restSeconds: 90,
      tip: 'اعصر الأرداف في القمة لثانية كاملة وحافظ على استقامة الظهر.',
    },
  };

  const applyGoal = (day: WorkoutDay, baseType: string): WorkoutDay => {
    const baseExercises =
      goal === 'bulk' && bulkExtraByType[baseType]
        ? [...day.exercises, bulkExtraByType[baseType]]
        : day.exercises;

    return {
      ...day,
      focus: `${day.focus} · ${GOAL_WORKOUT_PROFILES[goal].repsSummary}`,
      exercises: [
        ...baseExercises.map((ex, idx) => tuneForGoal(ex, goal, idx, 'main')),
        finishForGoal[goal],
      ],
    };
  };

  const pushDay: WorkoutDay = {
    id: 'push',
    title: 'دفع (صدر + أكتاف + ترايسبس)',
    focus: 'تمارين الدفع العلوي والقوة',
    exercises: [
      { id: 'p-1', name: 'بنش برس بالبار (Flat Barbell Bench)', muscle: 'صدر', sets: '4 × 6–8', rest: '120 ث', restSeconds: 120, tip: 'اثني لوحي الكتف للخلف وثبّت قدميك جيدًا على الأرض.' },
      { id: 'p-2', name: 'بنش عالي بالدمبل (Incline Dumbbell Press)', muscle: 'صدر علوي', sets: '3 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'اضبط زاوية البنش على 30° وانزل بالدمبل بمحاذاة الصدر العلوي.' },
      { id: 'p-3', name: 'تجميع أكتاف بالدمبل (Overhead Press)', muscle: 'كتف أمامي', sets: '3 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'شد بطنك وتجنب تقويس أسفل الضهر وقت الدفع لأعلى.' },
      { id: 'p-4', name: 'رفرفة جانبي بالدمبل أو الكابل', muscle: 'كتف جانبي', sets: '4 × 12–15', rest: '60 ث', restSeconds: 60, tip: 'ارفع بكوعيك لمستوى الكتف مع ثبات الرقبة بدون تأرجح.' },
      { id: 'p-5', name: 'ترايسبس بوش داون بالحبل', muscle: 'ترايسبس', sets: '3 × 10–12', rest: '60 ث', restSeconds: 60, tip: 'اضغط بالكامل في الأسفل لثانية كاملة ثم اصعد ببطء.' },
    ],
  };

  const pullDay: WorkoutDay = {
    id: 'pull',
    title: 'سحب (ظهر + كتف خلفي + بايسبس)',
    focus: 'عرض الظهر وسماكة العضلات',
    exercises: [
      { id: 'pl-1', name: 'عقلة أو سحب عالي واسع (Lat Pulldown)', muscle: 'ظهر علوي', sets: '4 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'اسحب بمرفقيك نحو الجانبين مش بس بذراعيك.' },
      { id: 'pl-2', name: 'تجديف بالبار أو الجهاز (Barbell Row)', muscle: 'منتصف الظهر', sets: '4 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'حافظ على ظهرك مستقيمًا واعصر لوحي الكتف في أعلى نقطة.' },
      { id: 'pl-3', name: 'سحب أرضي ضيق (Seated Cable Row)', muscle: 'ظهر داخلي', sets: '3 × 10–12', rest: '75 ث', restSeconds: 75, tip: 'مد ذراعك للأمام بالكامل ثم اسحب لأسفل الصدر.' },
      { id: 'pl-4', name: 'فيس بول (Face Pulls)', muscle: 'كتف خلفي', sets: '3 × 12–15', rest: '60 ث', restSeconds: 60, tip: 'اسحب الحبل باتجاه الجبهة مع فتح المرفقين للخارج.' },
      { id: 'pl-5', name: 'بايسبس بالبار المتعرج (EZ Curl)', muscle: 'بايسبس', sets: '3 × 10–12', rest: '60 ث', restSeconds: 60, tip: 'ثبّت الكوعين واستمتع بالنزول البطيء دون مساعدة الضهر.' },
    ],
  };

  const legsDay: WorkoutDay = {
    id: 'legs',
    title: 'أرجل وبطن (كامل الجزء السفلي)',
    focus: 'قوة الأرجل وحرق السعرات',
    exercises: [
      { id: 'lg-1', name: 'سكوات بالبار أو الهاك سكوات', muscle: 'فخذ أمامي', sets: '4 × 6–8', rest: '120 ث', restSeconds: 120, tip: 'افتح الركب بمحاذاة مشط القدم وانزل بعمق آمن ومسيطر.' },
      { id: 'lg-2', name: 'رومانيان ديدلفت (RDL)', muscle: 'فخذ خلفي', sets: '3 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'ارجع بالحوض للخلف مع بقاء البار قريبًا من الساقين.' },
      { id: 'lg-3', name: 'دفع أرجل (Leg Press)', muscle: 'أرجل كاملة', sets: '3 × 10–12', rest: '90 ث', restSeconds: 90, tip: 'لا تقفل ركبتك بالكامل عند الدفع؛ حافظ على التوتر العضلي.' },
      { id: 'lg-4', name: 'سمانة واقف (Standing Calf Raise)', muscle: 'سمانة', sets: '4 × 12–15', rest: '60 ث', restSeconds: 60, tip: 'اثبت ثانية فوق وثانية تحت في كل عدة.' },
      { id: 'lg-5', name: 'بلانك + كرانش بالكابل', muscle: 'بطن وثبات', sets: '3 × 45 ث / 12', rest: '60 ث', restSeconds: 60, tip: 'اطرد الزفير بقوة أثناء الانقباض لنتيجة مضاعفة.' },
    ],
  };

  const upperDay: WorkoutDay = {
    id: 'upper',
    title: 'جزء علوي متكامل (Upper Body)',
    focus: 'صدر وظهر وأكتاف وذراعين',
    exercises: [
      { id: 'u-1', name: 'بنش عالي بالدمبل', muscle: 'صدر', sets: '4 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'تحكم في مسار الدمبل للأسفل وادفع بثبات.' },
      { id: 'u-2', name: 'سحب عالي واسع', muscle: 'ظهر', sets: '4 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'ركز على شد المجنص وتجنب جذب الجسم للخلف.' },
      { id: 'u-3', name: 'تجديف دمبل فردي', muscle: 'ظهر', sets: '3 × 10', rest: '75 ث', restSeconds: 75, tip: 'اسحب الدمبل نحو الحوض وليس للأعلى عموديًا.' },
      { id: 'u-4', name: 'رفرفة جانبي بالكابل', muscle: 'أكتاف', sets: '3 × 12–15', rest: '60 ث', restSeconds: 60, tip: 'وزن مناسب مع تحكم ممتاز بدون خطف.' },
      { id: 'u-5', name: 'سوبر ست بايسبس + ترايسبس', muscle: 'ذراعين', sets: '3 × 12', rest: '60 ث', restSeconds: 60, tip: 'انتقل مباشرة من الباي للتراي بدون راحة بينهم ثم استرح.' },
    ],
  };

  const lowerDay: WorkoutDay = {
    id: 'lower',
    title: 'جزء سفلي + كور (Lower Body)',
    focus: 'توازن وقوة الأرجل والوسط',
    exercises: [
      { id: 'lo-1', name: 'دفع أرجل (Leg Press)', muscle: 'فخذ أمامي', sets: '4 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'ثبّت أسفل ضهرك ملاصقًا للمقعد طوال المجموعة.' },
      { id: 'lo-2', name: 'ثني أرجل خلفي (Leg Curl)', muscle: 'فخذ خلفي', sets: '3 × 10–12', rest: '75 ث', restSeconds: 75, tip: 'انزل ببطء لمدة 3 ثوانٍ لأقصى تحفيز للعضلة الخلفية.' },
      { id: 'lo-3', name: 'طعن مشي بالدمبل (Walking Lunges)', muscle: 'أرداف وفخذ', sets: '3 × 10 لكل رجل', rest: '75 ث', restSeconds: 75, tip: 'خطوة طويلة ومستقرة مع إبقاء الصدر مرفوعًا.' },
      { id: 'lo-4', name: 'رفع أرجل للبطن (Hanging Leg Raise)', muscle: 'بطن سفلي', sets: '3 × 12–15', rest: '60 ث', restSeconds: 60, tip: 'لف الحوض للأعلى بدل التأرجح بالرجلين فقط.' },
    ],
  };

  let split: Array<{ day: WorkoutDay; baseType: string }>;
  if (daysPerWeek === 3) {
    split = [
      { day: { ...pushDay, id: 'fb-1', title: 'اليوم 1 — جسم كامل (تركيز دفع وسكوات)' }, baseType: 'push' },
      { day: { ...pullDay, id: 'fb-2', title: 'اليوم 2 — جسم كامل (تركيز سحب وديدلفت)' }, baseType: 'pull' },
      { day: { ...upperDay, id: 'fb-3', title: 'اليوم 3 — جسم كامل (تضخيم وقوة)' }, baseType: 'upper' },
    ];
  } else if (daysPerWeek === 4) {
    split = [
      { day: { ...upperDay, id: 'ul-1', title: 'اليوم 1 — علوي (قوة وأوزان)' }, baseType: 'upper' },
      { day: { ...legsDay, id: 'ul-2', title: 'اليوم 2 — سفلي (سكوات وخلفي)' }, baseType: 'legs' },
      { day: { ...pushDay, id: 'ul-3', title: 'اليوم 3 — علوي (دفع وتضخيم)' }, baseType: 'push' },
      { day: { ...lowerDay, id: 'ul-4', title: 'اليوم 4 — سفلي + كور' }, baseType: 'lower' },
    ];
  } else if (daysPerWeek === 5) {
    split = [
      { day: { ...pushDay, id: 'p-1', title: 'اليوم 1 — دفع (Push)' }, baseType: 'push' },
      { day: { ...pullDay, id: 'p-2', title: 'اليوم 2 — سحب (Pull)' }, baseType: 'pull' },
      { day: { ...legsDay, id: 'p-3', title: 'اليوم 3 — أرجل (Legs)' }, baseType: 'legs' },
      { day: { ...upperDay, id: 'p-4', title: 'اليوم 4 — علوي (Upper)' }, baseType: 'upper' },
      { day: { ...lowerDay, id: 'p-5', title: 'اليوم 5 — سفلي + بطن (Lower)' }, baseType: 'lower' },
    ];
  } else {
    split = [
      { day: { ...pushDay, id: 'ppl-1', title: 'اليوم 1 — دفع A (قوة)' }, baseType: 'push' },
      { day: { ...pullDay, id: 'ppl-2', title: 'اليوم 2 — سحب A (قوة)' }, baseType: 'pull' },
      { day: { ...legsDay, id: 'ppl-3', title: 'اليوم 3 — أرجل A (سكوات)' }, baseType: 'legs' },
      { day: { ...pushDay, id: 'ppl-4', title: 'اليوم 4 — دفع B (تضخيم)' }, baseType: 'push' },
      { day: { ...pullDay, id: 'ppl-5', title: 'اليوم 5 — سحب B (تضخيم)' }, baseType: 'pull' },
      { day: { ...lowerDay, id: 'ppl-6', title: 'اليوم 6 — أرجل B + كور' }, baseType: 'lower' },
    ];
  }

  return split.map(({ day, baseType }) => applyGoal(day, baseType));
}

export function buildHomeForearmsDay(goal: GoalType = 'recomp'): WorkoutDay {
  const pool: ExerciseItem[] = [
    {
      id: 'hf-towel',
      name: 'عصر فوطة مبلولة أو ملفوفة بقوة (Towel Wring)',
      muscle: 'قبضة وسواعد داخلية وخارجية',
      sets: goal === 'bulk' ? '4 × 45 ثانية' : '3 × 40 ثانية',
      rest: '45 ث',
      restSeconds: 45,
      tip: 'اضغط بكل قوة إيدك ولف الفوطة في اتجاهين متعاكسين كأنك بتعصر مية.',
    },
    {
      id: 'hf-bottle',
      name: 'لف معصم أمامي بزجاجة مية 1.5 لتر',
      muscle: 'سواعد داخلية (في البيت)',
      sets: goal === 'cut' ? '3 × 20' : '4 × 15',
      rest: '40 ث',
      restSeconds: 40,
      tip: 'أسند الساعد على ركبتك أو الترابيزة ولف الرسغ لأعلى ببطء تام.',
    },
    {
      id: 'hf-rev-bottle',
      name: 'لف معصم عكسي بزجاجة مية أو شنطة',
      muscle: 'سواعد خارجية (في البيت)',
      sets: '3 × 15',
      rest: '40 ث',
      restSeconds: 40,
      tip: 'حركة هادئة وبطيئة لتقوية ظهر الساعد وحماية مفصل الرسغ.',
    },
    {
      id: 'hf-finger',
      name: 'ثبات ضغط على أطراف الأصابع (Fingertip Hold)',
      muscle: 'قوة الأصابع والساعد',
      sets: '3 × 30 ثانية',
      rest: '45 ث',
      restSeconds: 45,
      tip: 'على الحائط للمبتدئين أو على الأرض للمتقدمين لرفع قوة القبضة.',
    },
    {
      id: 'hf-squeeze',
      name: 'قبض وفتح الكف السريع + حمل شنطة كتب (Grip Burnout)',
      muscle: 'تحمل وبروز عروق الساعد',
      sets: goal === 'athletic' ? '4 × 45 ثانية' : '3 × 40 ثانية',
      rest: '45 ث',
      restSeconds: 45,
      tip: 'اقبض إيدك بأقصى قوة ثم افتح الأصابع بالكامل باستمرار حتى الإحساس بحرقان.',
    },
  ];

  return {
    id: 'forearms-home',
    title: 'يوم مستقل: السواعد في البيت',
    focus: 'بدون أي أدوات أو جيم — زجاجة مية وفوطة فقط',
    exercises: goal === 'cut' ? pool.slice(0, 4) : pool,
  };
}

export function buildHomeWorkoutSplit(
  daysPerWeek: 3 | 4 | 5 | 6,
  goal: GoalType = 'cut',
  gender: Gender = 'male'
): WorkoutDay[] {
  const isFemale = gender === 'female';
  const restShort = goal === 'cut' ? 40 : goal === 'bulk' ? 75 : 55;
  const setsMain = goal === 'bulk' ? 4 : goal === 'cut' ? 3 : 4;
  const setsSub = goal === 'bulk' ? 4 : 3;

  const cardioDay: WorkoutDay = {
    id: 'home-cardio',
    title: isFemale ? 'حرق ونحت خفيف (بدون نط مؤذي)' : 'كارديو وحرق دهون منزلي (HIIT)',
    focus: isFemale
      ? 'رفع معدل الحرق مع حماية الركب وتحديد الخصر'
      : 'حرق دهون البطن ورفع اللياقة القلبية في 25 دقيقة',
    exercises: isFemale
      ? [
          { id: 'hm-march', name: 'مشي سريع في المكان مع رفع الركب', muscle: 'حرق دهون كامل', sets: `${setsMain} × 45 ثانية`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'حافظي على سرعة ثابتة وذراعين نشيطين بدون ضغط قوي على المفاصل.' },
          { id: 'hm-glute', name: 'رفع الحوض للغلوتس (Glute Bridge)', muscle: 'أرداف وخلفي', sets: `${setsMain} × 15–20`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'اعصري الأرداف ثانيتين في أعلى نقطة كل عدة.' },
          { id: 'hm-abduct', name: 'رفع الساق الجانبي لنحت الخصر والأرداف', muscle: 'أرداف جانبية وورك', sets: '3 × 15 لكل رجل', rest: '35 ث', restSeconds: 35, tip: 'حركة بطيئة ومحكومة بدون ميل الوسط.' },
          { id: 'hm-plank', name: 'ثبات بلانك على الكوعين (Plank)', muscle: 'شد البطن والخصر', sets: '3 × 35–45 ثانية', rest: '40 ث', restSeconds: 40, tip: 'شدّي البطن للداخل مع تنفس منتظم وعدم تقويس أسفل الضهر.' },
          { id: 'hm-birddog', name: 'تمرين التوازن للضهر والبطن (Bird-Dog)', muscle: 'كور وأسفل ضهر', sets: '3 × 12 لكل جهة', rest: '35 ث', restSeconds: 35, tip: 'افردي الذراع اليمنى مع الرجل اليسرى بثبات تام.' },
        ]
      : [
          { id: 'hm-burpee', name: 'بيربي منزلي (أو بالخطوة للمبتدئين)', muscle: 'حرق دهون كامل', sets: `${setsMain} × 10–12`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'لو وزنك عالي ارجع برجليك خطوة خطوة بدل النط لحماية الركب.' },
          { id: 'hm-climb', name: 'تسلق الجبل (Mountain Climbers)', muscle: 'بطن وحرق دهون', sets: `${setsMain} × 35–45 ثانية`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'ثبّت الأكتاف فوق المعصم واجلب الركبتين للصدر بإيقاع منتظم.' },
          { id: 'hm-squat', name: 'سكوات وزن الجسم السريع', muscle: 'أرجل وحرق عالي', sets: `${setsSub} × 15–20`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'انزل بعمق آمن والكعب ثابت على الأرض.' },
          { id: 'hm-plank', name: 'ثبات بلانك (Plank)', muscle: 'بطن وثبات', sets: '3 × 45–60 ثانية', rest: '40 ث', restSeconds: 40, tip: 'جسمك خط مستقيم من الرأس للكعب طوال الوقت.' },
          { id: 'hm-march', name: 'جري خفيف في المكان مع رفع الركب', muscle: 'لياقة وحرق ختامي', sets: '3 × 45 ثانية', rest: '35 ث', restSeconds: 35, tip: 'نفس منتظم لتحقيق أعلى حرق بعد التمرينة.' },
        ],
  };

  const lowerHome: WorkoutDay = {
    id: 'home-lower',
    title: isFemale ? 'نحت الجزء السفلي والبطن' : 'أرجل وقوة سفلية في البيت',
    focus: isFemale
      ? 'شد الفخذين والأرداف مع حرق الدهون بدون أدوات'
      : 'تقوية الفخذين والأرداف والوسط بوزن الجسم فقط',
    exercises: isFemale
      ? [
          { id: 'hm-squat', name: 'سكوات واسع للأرداف (Sumo Bodyweight Squat)', muscle: 'فخذ داخلي وأرداف', sets: `${setsMain} × 15`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'افتحي القدمين أوسع من الكتفين وانزلي ببطء 3 ثوانٍ.' },
          { id: 'hm-lunge', name: 'طعن خلفي متبادل (Reverse Lunges)', muscle: 'فخذ وأرداف', sets: `${setsSub} × 12 لكل رجل`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'الرجوع للخلف أسهل وأأمن على الركب من الطعن الأمامي.' },
          { id: 'hm-glute', name: 'رفع الحوض بثبات فوق (Glute Bridge)', muscle: 'أرداف وخلفي', sets: `${setsMain} × 15–20`, rest: '40 ث', restSeconds: 40, tip: 'حطي شنطة فيها كتب على الحوض لزيادة المقاومة لو سهل.' },
          { id: 'hm-abduct', name: 'رفع الساق الجانبي أثناء الاستلقاء', muscle: 'أرداف جانبية', sets: '3 × 15 لكل رجل', rest: '35 ث', restSeconds: 35, tip: 'تركيز على انقباض جانب الحوض بدون هز الجسم.' },
          { id: 'hm-wallsit', name: 'ثبات الحائط (Wall Sit)', muscle: 'شد الفخذين', sets: '3 × 35–45 ثانية', rest: '45 ث', restSeconds: 45, tip: 'ضهرك لازق في الحائط والركبة بزاوية قائمة.' },
        ]
      : [
          { id: 'hm-squat', name: 'سكوات وزن الجسم ببطء وتحكم', muscle: 'فخذ أمامي وأرداف', sets: `${setsMain} × 15–20`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'نزول بطيء 3 ثوانٍ وطلوع قوي لتشغيل العضلة لأقصى درجة.' },
          { id: 'hm-lunge', name: 'طعن متبادل (Alternating Lunges)', muscle: 'فخذ وأرداف وتوازن', sets: `${setsMain} × 12 لكل رجل`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'حافظ على استقامة الصدر وخطوة متوازنة.' },
          { id: 'hm-glute', name: 'رفع الحوض بوزن الجسم (Glute Bridge)', muscle: 'فخذ خلفي وأرداف', sets: '3 × 15', rest: '45 ث', restSeconds: 45, tip: 'اضغط بالكعبين وارفَع الحوض بالكامل لأعلى.' },
          { id: 'hm-wallsit', name: 'ثبات الحائط (Wall Sit)', muscle: 'تحمل وقوة الأرجل', sets: '3 × 45–60 ثانية', rest: '45 ث', restSeconds: 45, tip: 'اختبر ثباتك وتنفس بهدوء طوال الثبات.' },
          { id: 'hm-climb', name: 'تسلق الجبل للبطن والحرق', muscle: 'بطن وحرق دهون', sets: '3 × 35 ثانية', rest: '40 ث', restSeconds: 40, tip: 'تحكم كامل بدون تقويس أسفل الضهر.' },
        ],
  };

  const upperHome: WorkoutDay = {
    id: 'home-upper',
    title: isFemale ? 'شد العلوي والذراعين والضهر' : 'صدر وظهر وذراعين في البيت',
    focus: isFemale
      ? 'شد الذراعين والأكتاف واستقامة الضهر بدون أدوات'
      : 'ضغط وسحب بالفوطة لبناء وحماية عضلات الجزء العلوي',
    exercises: isFemale
      ? [
          { id: 'hm-knee-push', name: 'ضغط على الركبتين أو الحائط (Modified Push-Up)', muscle: 'صدر وذراعين', sets: `${setsMain} × 10–12`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'اختاري الحائط لو لسه مبتدئة، والركبتين لتحدي أكبر.' },
          { id: 'hm-super', name: 'سوبرمان لتقوية الضهر (Superman Hold)', muscle: 'ظهر وكتف خلفي', sets: `${setsSub} × 12–15`, rest: '40 ث', restSeconds: 40, tip: 'ارفعي الصدر والذراعين برفق واثبتي ثانيتين فوق.' },
          { id: 'hm-row', name: 'سحب بالفوطة أو زجاجتين مية للضهر', muscle: 'ظهر وأكتاف', sets: `${setsSub} × 15`, rest: '40 ث', restSeconds: 40, tip: 'اعصري لوحي الكتف للخلف مع كل سحبة.' },
          { id: 'hm-birddog', name: 'تمرين التوازن للبطن وأسفل الضهر', muscle: 'كور واستقامة', sets: '3 × 12 لكل جهة', rest: '35 ث', restSeconds: 35, tip: 'ثبات تام للبطن بدون ميل الحوض.' },
          { id: 'hm-plank', name: 'ثبات بلانك', muscle: 'بطن وذراعين', sets: '3 × 35–45 ثانية', rest: '40 ث', restSeconds: 40, tip: 'الكتفين فوق الكوعين مباشرة.' },
        ]
      : [
          { id: 'hm-push', name: 'ضغط كامل (Push-Ups)', muscle: 'صدر وترايسبس وكتف', sets: `${setsMain} × 12–15`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'الجسم مستقيم والكوعين بزاوية 45° — حط شنطة كتب لتقليل التكرارات في التضخيم.' },
          { id: 'hm-row', name: 'سحب ضهر بالفوطة أو تحت ترابيزة متينة (Towel Row)', muscle: 'ظهر وبايسبس', sets: `${setsMain} × 12`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'تأكد من ثبات الفوطة أو الباب تمامًا واسحب بكوعيك للخلف.' },
          { id: 'hm-super', name: 'سوبرمان لعضلات الضهر والكتف الخلفي', muscle: 'أسفل وأعلى الضهر', sets: '3 × 15', rest: '40 ث', restSeconds: 40, tip: 'ثبات ثانيتين في الأعلى لعصر الضهر.' },
          { id: 'hm-knee-push', name: 'ضغط ضيق للترايسبس (Diamond / Close Push-Up)', muscle: 'ترايسبس وصدر داخلي', sets: '3 × 10–12', rest: '45 ث', restSeconds: 45, tip: 'اضغط باليدين قريبًا من بعضهما تحت منتصف الصدر.' },
          { id: 'hm-climb', name: 'تسلق الجبل (ختام بطن وحرق)', muscle: 'بطن ولياقة', sets: '3 × 40 ثانية', rest: '40 ث', restSeconds: 40, tip: 'تنفس منتظم وسرعة ثابتة.' },
        ],
  };

  const fullBodyHome: WorkoutDay = {
    id: 'home-full',
    title: isFemale ? 'جسم كامل ونحت منزلي' : 'جسم كامل وحرق دهون منزلي',
    focus: 'تمرينة شاملة بدون جيم أو معدات لكل الجسم',
    exercises: [
      { id: 'hm-squat', name: 'سكوات وزن الجسم', muscle: 'أرجل وأرداف', sets: `${setsMain} × 15`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'انزل ببطء وافرد ضهرك مع كل عدة.' },
      { id: isFemale ? 'hm-knee-push' : 'hm-push', name: isFemale ? 'ضغط على الركب أو الحائط' : 'ضغط كامل (Push-Ups)', muscle: 'صدر وذراعين', sets: `${setsSub} × 10–12`, rest: `${restShort} ث`, restSeconds: restShort, tip: 'جسم مشدود ونفس منتظم.' },
      { id: 'hm-glute', name: 'رفع الحوض للغلوتس (Glute Bridge)', muscle: 'أرداف وخلفي', sets: '3 × 15', rest: '40 ث', restSeconds: 40, tip: 'اعصر الأرداف في القمة ثانيتين.' },
      { id: 'hm-row', name: 'سحب بالفوطة أو زجاجتين مية', muscle: 'ظهر وكتف خلفي', sets: '3 × 15', rest: '40 ث', restSeconds: 40, tip: 'شد لوحي الكتف للخلف.' },
      { id: isFemale ? 'hm-march' : 'hm-climb', name: isFemale ? 'مشي سريع في المكان مع رفع الركب' : 'تسلق الجبل (Mountain Climbers)', muscle: 'حرق دهون وبطن', sets: '3 × 40 ثانية', rest: '40 ث', restSeconds: 40, tip: 'خلي الحرق عالي بدون ألم في المفاصل.' },
    ],
  };

  if (daysPerWeek === 3) {
    return [
      { ...fullBodyHome, id: 'hb-1', title: 'اليوم 1 — جسم كامل (منزلي)' },
      { ...cardioDay, id: 'hb-2', title: 'اليوم 2 — حرق وبطن (منزلي)' },
      { ...lowerHome, id: 'hb-3', title: isFemale ? 'اليوم 3 — نحت سفلي وأرداف' : 'اليوم 3 — أرجل وقوة (منزلي)' },
    ];
  }
  if (daysPerWeek === 4) {
    return [
      { ...upperHome, id: 'hb-1', title: 'اليوم 1 — علوي وذراعين (منزلي)' },
      { ...lowerHome, id: 'hb-2', title: isFemale ? 'اليوم 2 — نحت سفلي وأرداف' : 'اليوم 2 — أرجل (منزلي)' },
      { ...cardioDay, id: 'hb-3', title: isFemale ? 'اليوم 3 — حرق خفيف وخصر' : 'اليوم 3 — حرق HIIT وبطن' },
      { ...fullBodyHome, id: 'hb-4', title: 'اليوم 4 — جسم كامل (منزلي)' },
    ];
  }
  if (daysPerWeek === 5) {
    return [
      { ...lowerHome, id: 'hb-1', title: isFemale ? 'اليوم 1 — نحت سفلي' : 'اليوم 1 — أرجل وقوة' },
      { ...upperHome, id: 'hb-2', title: 'اليوم 2 — علوي وذراعين' },
      { ...cardioDay, id: 'hb-3', title: 'اليوم 3 — حرق دهون وبطن' },
      { ...fullBodyHome, id: 'hb-4', title: 'اليوم 4 — جسم كامل' },
      { ...lowerHome, id: 'hb-5', title: isFemale ? 'اليوم 5 — أرداف وخصر' : 'اليوم 5 — سفلي وحرق' },
    ];
  }
  return [
    { ...upperHome, id: 'hb-1', title: 'اليوم 1 — علوي A' },
    { ...lowerHome, id: 'hb-2', title: 'اليوم 2 — سفلي A' },
    { ...cardioDay, id: 'hb-3', title: 'اليوم 3 — حرق وبطن A' },
    { ...upperHome, id: 'hb-4', title: 'اليوم 4 — علوي B' },
    { ...lowerHome, id: 'hb-5', title: 'اليوم 5 — سفلي B' },
    { ...fullBodyHome, id: 'hb-6', title: 'اليوم 6 — جسم كامل خفيف' },
  ];
}

export const FAT_LOSS_GUIDES: Record<Gender, { title: string; points: string[] }> = {
  female: {
    title: 'قواعد التخسيس الصحي للبنات (بدون حرمان)',
    points: [
      'متنزليش أبدًا تحت 1200 سعرة يوميًا عشان الهرمونات والشعر ونشاط الحرق ما يتأثروش.',
      'ابدئي كل وجبة بالبروتين والسلطة (بيض، جبنة قريش، فراخ، تونة، عدس) لتقليل الجوع ونوبات الحلويات.',
      'اهتمي بالأكل الغني بالحديد (كبدة، عدس، سبانخ) ومعاه ليمون لتحسين الامتصاص والطاقة.',
      'المشي اليومي 7,000–9,000 خطوة مع 3–4 أيام تمارين في البيت أو الجيم بيدي شد ملحوظ للخصر والأرداف.',
      'الوزن طبيعي يثبت أو يزيد 0.5–1.5 كجم وقت الدورة بسبب احتباس السوائل — قيسي محيط الخصر جنب الميزان.',
    ],
  },
  male: {
    title: 'قواعد التخسيس الصحي للرجالة (حفاظ على العضل)',
    points: [
      'متنزلش تحت 1500 سعرة يوميًا وخلي العجز معتدل (400–500 سعرة) عشان تخس دهون مش عضل.',
      'التزم بالبروتين اليومي العالي مع تمارين المقاومة أو الضغط في البيت عشان دهون البطن تنزل أسرع.',
      'قلل السكر السائل (الشاي بالسكر، العصاير، المياه الغازية) وده لوحده ممكن ينزّل 1–2 كجم في الشهر.',
      'النوم 7 ساعات يوميًا أساسي جدًا لتنظيم هرمون الشبع والحرق وتقليل دهون البطن العنيدة.',
      'المشي السريع 30 دقيقة بعد الشغل أو بعد التمرين بيضاعف حرق الدهون بدون تعب مفاصل.',
    ],
  },
};

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function defaultHabits(): DailyHabits {
  return {
    date: todayIso(),
    waterGlasses: 4,
    creatineTaken: false,
    mealsDone: {
      breakfast: false,
      lunch: false,
      snack: false,
      dinner: false,
    },
    exercisesDone: {},
  };
}

export const DEFAULT_REMINDER_SETTINGS: GymReminderSettings = {
  enabled: true,
  gymTime: '18:00',
  leadMinutes: 30,
  activeDays: [6, 0, 1, 2, 3, 4], // Sat - Thu
  soundEnabled: true,
  lastPreNotifiedDate: '',
  lastArrivalShownDate: '',
  lastCheckedInDate: '',
  snoozeUntilMs: null,
};

export const DEFAULT_WORKOUT_STATS: WorkoutStats = {
  totalSessions: 0,
  totalMinutes: 0,
  streakDays: 0,
  lastCompletedDate: null,
};

export const STORAGE_KEYS = {
  profile: 'azm_fitness_profile_v1',
  weightLog: 'azm_fitness_weights_v1',
  habits: 'azm_fitness_habits_v1',
  reminder: 'azm_gym_reminder_v1',
  workoutStats: 'azm_vip_workout_stats_v1',
} as const;
