export type Gender = 'male' | 'female';
export type GoalType = 'cut' | 'recomp' | 'bulk' | 'athletic';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type CreatineMode = 'maintenance' | 'loading';
export type MealSlotKey = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export interface UserProfile {
  name: string;
  gender: Gender;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activity: ActivityLevel;
  goal: GoalType;
  daysPerWeek: 3 | 4 | 5 | 6;
  useCreatine: boolean;
  creatineMode: CreatineMode;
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
  daysPerWeek: 4,
  useCreatine: true,
  creatineMode: 'maintenance',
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
  const minSafeCalories = profile.gender === 'male' ? 1450 : 1200;
  const targetCalories = Math.max(minSafeCalories, tdee + goalMeta.calorieDelta);
  const dailyDelta = targetCalories - tdee;

  const proteinG = Math.round(weight * goalMeta.proteinPerKg);
  const proteinCalories = proteinG * 4;
  const fatsCalories = Math.round(targetCalories * 0.25);
  const fatsG = Math.round(fatsCalories / 9);
  const carbsG = Math.max(50, Math.round((targetCalories - proteinCalories - fatsCalories) / 4));

  const heightM = height / 100;
  const bmi = Number((weight / (heightM * heightM)).toFixed(1));
  const healthyMinKg = Math.round(18.5 * heightM * heightM);
  const healthyMaxKg = Math.round(24.9 * heightM * heightM);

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
  const weeklyPace =
    profile.goal === 'cut' ? 0.5 : profile.goal === 'bulk' ? 0.35 : 0.25;
  const estimatedWeeks =
    absDiff < 0.5 ? 0 : Math.max(1, Math.round(absDiff / weeklyPace));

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
  }
> = {
  cut: {
    badge: 'تلقائي لهدف التنشيف',
    strategy: 'تكرارات أعلى مع راحة أقصر للحفاظ على العضلة ورفع معدل الحرق طوال التمرينة.',
    tempo: 'نزول 2 ثانية — صعود سريع ومنضبط',
    cardioNote: 'اختم بـ 15–20 دقيقة مشي مائل أو نط حبل بعد الحديد.',
    repsSummary: '10–15 تكرار · راحة 45–75 ثانية',
  },
  recomp: {
    badge: 'تلقائي لهدف الشد والنحت',
    strategy: 'توازن بين الأوزان الأساسية لتحفيز البناء والتمارين العازلة لنحت التفاصيل.',
    tempo: 'نزول 3 ثوانٍ — ثبات لحظة — صعود قوي',
    cardioNote: '10–12 دقيقة كارديو متوسط الشدة 3 مرات أسبوعيًا.',
    repsSummary: '8–12 تكرار · راحة 60–90 ثانية',
  },
  bulk: {
    badge: 'تلقائي لهدف التضخيم الصافي',
    strategy: 'أحجام تدريبية أعلى وأوقات راحة كاملة لاستهداف أقصى وزن وتحفيز النمو العضلي.',
    tempo: 'تحكم كامل بالوزن والتركيز على المدى الحركي الكامل',
    cardioNote: 'مشي خفيف 10 دقائق فقط للإحماء أو تنشيط الدورة الدموية.',
    repsSummary: '6–10 تكرارات ثقيلة · راحة 90–150 ثانية',
  },
  athletic: {
    badge: 'تلقائي لهدف اللياقة والقوة',
    strategy: 'تمارين مركبة انفجارية مع ثبات عالٍ للجذع لرفع الأداء البدني والقوة العامة.',
    tempo: 'انفجار في الدفع والسحب مع ثبات كامل للوسط',
    cardioNote: 'فواصل جري خفيفة أو HIIT لمدة 10 دقائق مرتين أسبوعيًا.',
    repsSummary: '5–8 تكرارات قوة · راحة 90–120 ثانية',
  },
};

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

export const FOREARMS_TRICEPS_DAY: WorkoutDay = {
  id: 'forearms-triceps',
  title: 'يوم خاص: السواعد والتراي',
  focus: 'تقوية القبضة وبروز السواعد وتكبير وتفصيل الترايسبس',
  exercises: [
    { id: 'ft-1', name: 'دفع كابل بالحبل (Rope Triceps Pushdown)', muscle: 'ترايسبس', sets: '4 × 10–12', rest: '60 ث', restSeconds: 60, tip: 'افصل الحبل للخارج آخر الحركة وثبّت الكوعين جنب جسمك.' },
    { id: 'ft-2', name: 'تمديد ترايسبس فوق الرأس بالدمبل أو الكابل (Overhead Extension)', muscle: 'ترايسبس (الرأس الطويل)', sets: '3 × 10–12', rest: '75 ث', restSeconds: 75, tip: 'انزل لحد ما تحس بشد كامل في الرأس الطويل قبل الدفع.' },
    { id: 'ft-3', name: 'سكل كراشر بالبار المتعرج (Skull Crushers)', muscle: 'ترايسبس', sets: '3 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'تحكم في النزول البطيء فوق الجبهة مباشرة دون فتح الكوعين.' },
    { id: 'ft-4', name: 'ضغط بنش قبضة ضيقة أو متوازي (Close-Grip Press / Dips)', muscle: 'ترايسبس (قوة)', sets: '3 × 8–10', rest: '90 ث', restSeconds: 90, tip: 'خلي جسمك مستقيم نسبيًا للتركيز الأكبر على الترايسبس.' },
    { id: 'ft-5', name: 'لف معصم أمامي بالبار أو الدمبل (Wrist Curl)', muscle: 'سواعد داخلية', sets: '4 × 15–20', rest: '45 ث', restSeconds: 45, tip: 'مدى حركي كامل من أطراف الأصابع لأعلى ثني ممكن.' },
    { id: 'ft-6', name: 'لف معصم عكسي بالبار (Reverse Wrist Curl)', muscle: 'سواعد خارجية', sets: '3 × 15–20', rest: '45 ث', restSeconds: 45, tip: 'استخدم وزن متوسط وحركة هادئة لحماية مفصل الرسغ.' },
    { id: 'ft-7', name: 'مرجحة عكسية بالبار المتعرج (Reverse Curl)', muscle: 'ساعد علوي', sets: '3 × 12–15', rest: '60 ث', restSeconds: 60, tip: 'اقبض بقوة على البار بدون هز الضهر أو الأكتاف.' },
    { id: 'ft-8', name: 'مشية المزارع بدمبل ثقيل (Farmer’s Carry)', muscle: 'قبضة وسواعد', sets: '3 × 40 ثانية', rest: '60 ث', restSeconds: 60, tip: 'الصدر مرفوع والأكتاف للخلف بخطوات ثابتة ومتوازنة.' },
    { id: 'ft-9', name: 'تعلّق ثابت على العقلة (Dead Hang)', muscle: 'قوة القبضة', sets: '3 × أقصى وقت', rest: '60 ث', restSeconds: 60, tip: 'تنفس بعمق واضغط بكف إيدك بالكامل على البار.' },
  ],
};

function tuneForGoal(ex: ExerciseItem, goal: GoalType): ExerciseItem {
  if (goal === 'cut') {
    const restSec = Math.max(40, Math.round(ex.restSeconds * 0.75 / 5) * 5);
    const sets = ex.sets
      .replace('6–8', '10–12')
      .replace('8–10', '12–15')
      .replace('10–12', '12–15');
    return { ...ex, sets, restSeconds: restSec, rest: `${restSec} ث` };
  }
  if (goal === 'bulk') {
    const restSec = Math.min(150, Math.round(ex.restSeconds * 1.2 / 5) * 5);
    const sets = ex.sets
      .replace('12–15', '8–10')
      .replace('10–12', '8–10');
    return { ...ex, sets, restSeconds: restSec, rest: `${restSec} ث` };
  }
  if (goal === 'athletic') {
    const restSec = Math.min(135, Math.round(ex.restSeconds * 1.1 / 5) * 5);
    const sets = ex.sets
      .replace('10–12', '6–8')
      .replace('8–10', '5–8');
    return { ...ex, sets, restSeconds: restSec, rest: `${restSec} ث` };
  }
  return ex;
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

  const applyGoal = (day: WorkoutDay): WorkoutDay => ({
    ...day,
    focus: `${day.focus} · ${GOAL_WORKOUT_PROFILES[goal].repsSummary}`,
    exercises: [...day.exercises.map((ex) => tuneForGoal(ex, goal)), finishForGoal[goal]],
  });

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

  let split: WorkoutDay[];
  if (daysPerWeek === 3) {
    split = [
      { ...pushDay, id: 'fb-1', title: 'اليوم 1 — جسم كامل (تركيز دفع وسكوات)' },
      { ...pullDay, id: 'fb-2', title: 'اليوم 2 — جسم كامل (تركيز سحب وديدلفت)' },
      { ...upperDay, id: 'fb-3', title: 'اليوم 3 — جسم كامل (تضخيم وقوة)' },
    ];
  } else if (daysPerWeek === 4) {
    split = [
      { ...upperDay, id: 'ul-1', title: 'اليوم 1 — علوي (قوة وأوزان)' },
      { ...legsDay, id: 'ul-2', title: 'اليوم 2 — سفلي (سكوات وخلفي)' },
      { ...pushDay, id: 'ul-3', title: 'اليوم 3 — علوي (دفع وتضخيم)' },
      { ...lowerDay, id: 'ul-4', title: 'اليوم 4 — سفلي + كور' },
    ];
  } else if (daysPerWeek === 5) {
    split = [
      { ...pushDay, id: 'p-1', title: 'اليوم 1 — دفع (Push)' },
      { ...pullDay, id: 'p-2', title: 'اليوم 2 — سحب (Pull)' },
      { ...legsDay, id: 'p-3', title: 'اليوم 3 — أرجل (Legs)' },
      { ...upperDay, id: 'p-4', title: 'اليوم 4 — علوي (Upper)' },
      { ...lowerDay, id: 'p-5', title: 'اليوم 5 — سفلي + بطن (Lower)' },
    ];
  } else {
    split = [
      { ...pushDay, id: 'ppl-1', title: 'اليوم 1 — دفع A (قوة)' },
      { ...pullDay, id: 'ppl-2', title: 'اليوم 2 — سحب A (قوة)' },
      { ...legsDay, id: 'ppl-3', title: 'اليوم 3 — أرجل A (سكوات)' },
      { ...pushDay, id: 'ppl-4', title: 'اليوم 4 — دفع B (تضخيم)' },
      { ...pullDay, id: 'ppl-5', title: 'اليوم 5 — سحب B (تضخيم)' },
      { ...lowerDay, id: 'ppl-6', title: 'اليوم 6 — أرجل B + كور' },
    ];
  }

  return split.map(applyGoal);
}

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
