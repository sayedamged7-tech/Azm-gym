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

export interface MealOption {
  id: string;
  title: string;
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
        title: 'بيض مسلوق + فول بزيت زيتون + عيش بلدي',
        baseCalories: 520,
        proteinRatio: 0.28,
        carbsRatio: 0.44,
        fatsRatio: 0.28,
        ingredients: ['3 بيضات كاملة', '5 ملاعق فول بدون طحينة كثيرة', 'نصف رغيف بلدي', 'ملعقة زيت زيتون + خضار'],
        prepTime: '10 دقائق',
      },
      {
        id: 'bf-oats',
        title: 'شوفان باللبن والموز وزبدة الفول السوداني',
        baseCalories: 540,
        proteinRatio: 0.22,
        carbsRatio: 0.54,
        fatsRatio: 0.24,
        ingredients: ['70 جم شوفان', 'كوب لبن خالي أو قليل الدسم', 'ثمرة موز متوسطة', 'ملعقة كبيرة زبدة فول سوداني'],
        prepTime: '5 دقائق',
      },
      {
        id: 'bf-cottage',
        title: 'جبنة قريش بالزعتر + توست أسمر + بيضتين',
        baseCalories: 480,
        proteinRatio: 0.36,
        carbsRatio: 0.38,
        fatsRatio: 0.26,
        ingredients: ['150 جم جبنة قريش', '2 بيضة مسلوقة', '2 شريحة توست أسمر', 'طماطم وخيار وزعتر'],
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
        id: 'ln-chicken',
        title: 'صدور فراخ مشوية + أرز أبيض + سلطة خضراء',
        baseCalories: 700,
        proteinRatio: 0.34,
        carbsRatio: 0.48,
        fatsRatio: 0.18,
        ingredients: ['200 جم صدور دجاج مشوية', '180–220 جم أرز مطبوخ', 'طبق سلطة كبير بالليمون', 'خضار سوتيه أو بروكلي'],
        prepTime: '20 دقيقة',
      },
      {
        id: 'ln-fish',
        title: 'سمك مشوي أو بلطي + بطاطا أو أرز صيادية',
        baseCalories: 660,
        proteinRatio: 0.33,
        carbsRatio: 0.45,
        fatsRatio: 0.22,
        ingredients: ['250 جم سمك مشوي', '200 جم أرز أو بطاطا مشوية', 'سلطة خضراء + ملعقة طحينة خفيفة'],
        prepTime: '25 دقيقة',
      },
      {
        id: 'ln-beef',
        title: 'كفتة أو لحم قليل الدسم + مكرونة مسلوقة',
        baseCalories: 740,
        proteinRatio: 0.30,
        carbsRatio: 0.44,
        fatsRatio: 0.26,
        ingredients: ['180 جم لحم صافي مشوي', '180 جم مكرونة مسلوقة', 'صلصة طماطم طبيعية بدون سمن', 'سلطة'],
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
        id: 'sn-yogurt',
        title: 'زبادي يوناني + تمر أو موزة',
        baseCalories: 320,
        proteinRatio: 0.28,
        carbsRatio: 0.54,
        fatsRatio: 0.18,
        ingredients: ['كوب زبادي يوناني أو زبادي بلدي', '3 حبات تمر أو موزة', 'رشة قرفة + مكسرات نيئة بسيطة'],
        prepTime: '2 دقيقة',
      },
      {
        id: 'sn-potato',
        title: 'بطاطا حلوة مشوية + علبة تونة مصفاة',
        baseCalories: 340,
        proteinRatio: 0.35,
        carbsRatio: 0.50,
        fatsRatio: 0.15,
        ingredients: ['150 جم بطاطا حلوة', 'علبة تونة في الماء أو المحلول الملحي مصفاة', 'عصرة ليمون وكمون'],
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
        id: 'dn-tuna-salad',
        title: 'سلطة تونة + نصف رغيف بلدي',
        baseCalories: 420,
        proteinRatio: 0.38,
        carbsRatio: 0.36,
        fatsRatio: 0.26,
        ingredients: ['علبة تونة مصفاة', 'خس وخيار وطماطم وفلفل ألوان', 'ملعقة صغيرة زيت زيتون', 'نصف رغيف بلدي'],
        prepTime: '5 دقائق',
      },
      {
        id: 'dn-quraish',
        title: 'جبنة قريش + مكسرات نيئة + خيار',
        baseCalories: 380,
        proteinRatio: 0.36,
        carbsRatio: 0.18,
        fatsRatio: 0.46,
        ingredients: ['200 جم جبنة قريش', '20 جم سوداني أو لوز نيء', 'خيار وفلفل رومي', 'رشة حبة البركة'],
        prepTime: '3 دقائق',
      },
      {
        id: 'dn-omelette',
        title: 'أومليت 3 بياض + بيضة كاملة + شوفان أو توست',
        baseCalories: 410,
        proteinRatio: 0.35,
        carbsRatio: 0.38,
        fatsRatio: 0.27,
        ingredients: ['بيضة كاملة + 3 بياض بيض', 'فلفل ومشروم أو سبانخ', 'شريحة توست أسمر'],
        prepTime: '8 دقائق',
      },
    ],
  },
];

export const FOREARMS_TRICEPS_DAY: WorkoutDay = {
  id: 'forearms-triceps',
  title: 'يوم خاص: السواعد والتراي',
  focus: 'تقوية القبضة وبروز السواعد وتكبير وتفصيل الترايسبس',
  exercises: [
    { id: 'ft-1', name: 'دفع كابل بالحبل (Rope Triceps Pushdown)', muscle: 'ترايسبس', sets: '4 × 10–12', rest: '60 ث' },
    { id: 'ft-2', name: 'تمديد ترايسبس فوق الرأس بالدمبل أو الكابل (Overhead Extension)', muscle: 'ترايسبس (الرأس الطويل)', sets: '3 × 10–12', rest: '75 ث' },
    { id: 'ft-3', name: 'سكل كراشر بالبار المتعرج (Skull Crushers)', muscle: 'ترايسبس', sets: '3 × 8–10', rest: '90 ث' },
    { id: 'ft-4', name: 'ضغط بنش قبضة ضيقة أو متوازي (Close-Grip Press / Dips)', muscle: 'ترايسبس (قوة)', sets: '3 × 8–10', rest: '90 ث' },
    { id: 'ft-5', name: 'لف معصم أمامي بالبار أو الدمبل (Wrist Curl)', muscle: 'سواعد داخلية', sets: '4 × 15–20', rest: '45 ث' },
    { id: 'ft-6', name: 'لف معصم عكسي بالبار (Reverse Wrist Curl)', muscle: 'سواعد خارجية', sets: '3 × 15–20', rest: '45 ث' },
    { id: 'ft-7', name: 'مرجحة عكسية بالبار المتعرج (Reverse Curl)', muscle: 'ساعد علوي', sets: '3 × 12–15', rest: '60 ث' },
    { id: 'ft-8', name: 'مشية المزارع بدمبل ثقيل (Farmer’s Carry)', muscle: 'قبضة وسواعد', sets: '3 × 40 ثانية', rest: '60 ث' },
    { id: 'ft-9', name: 'تعلّق ثابت على العقلة (Dead Hang)', muscle: 'قوة القبضة', sets: '3 × أقصى وقت', rest: '60 ث' },
  ],
};

export function buildWorkoutSplit(daysPerWeek: 3 | 4 | 5 | 6): WorkoutDay[] {
  const pushDay: WorkoutDay = {
    id: 'push',
    title: 'دفع (صدر + أكتاف + ترايسبس)',
    focus: 'تمارين الدفع العلوي والقوة',
    exercises: [
      { id: 'p-1', name: 'بنش برس بالبار (Flat Barbell Bench)', muscle: 'صدر', sets: '4 × 6–8', rest: '120 ث' },
      { id: 'p-2', name: 'بنش عالي بالدمبل (Incline Dumbbell Press)', muscle: 'صدر علوي', sets: '3 × 8–10', rest: '90 ث' },
      { id: 'p-3', name: 'تجميع أكتاف بالدمبل (Overhead Press)', muscle: 'كتف أمامي', sets: '3 × 8–10', rest: '90 ث' },
      { id: 'p-4', name: 'رفرفة جانبي بالدمبل أو الكابل', muscle: 'كتف جانبي', sets: '4 × 12–15', rest: '60 ث' },
      { id: 'p-5', name: 'ترايسبس بوش داون بالحبل', muscle: 'ترايسبس', sets: '3 × 10–12', rest: '60 ث' },
    ],
  };

  const pullDay: WorkoutDay = {
    id: 'pull',
    title: 'سحب (ظهر + كتف خلفي + بايسبس)',
    focus: 'عرض الظهر وسماكة العضلات',
    exercises: [
      { id: 'pl-1', name: 'عقلة أو سحب عالي واسع (Lat Pulldown)', muscle: 'ظهر علوي', sets: '4 × 8–10', rest: '90 ث' },
      { id: 'pl-2', name: 'تجديف بالبار أو الجهاز (Barbell Row)', muscle: 'منتصف الظهر', sets: '4 × 8–10', rest: '90 ث' },
      { id: 'pl-3', name: 'سحب أرضي ضيق (Seated Cable Row)', muscle: 'ظهر داخلي', sets: '3 × 10–12', rest: '75 ث' },
      { id: 'pl-4', name: 'فيس بول (Face Pulls)', muscle: 'كتف خلفي', sets: '3 × 12–15', rest: '60 ث' },
      { id: 'pl-5', name: 'بايسبس بالبار المتعرج (EZ Curl)', muscle: 'بايسبس', sets: '3 × 10–12', rest: '60 ث' },
    ],
  };

  const legsDay: WorkoutDay = {
    id: 'legs',
    title: 'أرجل وبطن (كامل الجزء السفلي)',
    focus: 'قوة الأرجل وحرق السعرات',
    exercises: [
      { id: 'lg-1', name: 'سكوات بالبار أو الهاك سكوات', muscle: 'فخذ أمامي', sets: '4 × 6–8', rest: '120 ث' },
      { id: 'lg-2', name: 'رومانيان ديدلفت (RDL)', muscle: 'فخذ خلفي', sets: '3 × 8–10', rest: '90 ث' },
      { id: 'lg-3', name: 'دفع أرجل (Leg Press)', muscle: 'أرجل كاملة', sets: '3 × 10–12', rest: '90 ث' },
      { id: 'lg-4', name: 'سمانة واقف (Standing Calf Raise)', muscle: 'سمانة', sets: '4 × 12–15', rest: '60 ث' },
      { id: 'lg-5', name: 'بلانك + كرانش بالكابل', muscle: 'بطن وثبات', sets: '3 × 45 ث / 12', rest: '60 ث' },
    ],
  };

  const upperDay: WorkoutDay = {
    id: 'upper',
    title: 'جزء علوي متكامل (Upper Body)',
    focus: 'صدر وظهر وأكتاف وذراعين',
    exercises: [
      { id: 'u-1', name: 'بنش عالي بالدمبل', muscle: 'صدر', sets: '4 × 8–10', rest: '90 ث' },
      { id: 'u-2', name: 'سحب عالي واسع', muscle: 'ظهر', sets: '4 × 8–10', rest: '90 ث' },
      { id: 'u-3', name: 'تجديف دمبل فردي', muscle: 'ظهر', sets: '3 × 10', rest: '75 ث' },
      { id: 'u-4', name: 'رفرفة جانبي بالكابل', muscle: 'أكتاف', sets: '3 × 12–15', rest: '60 ث' },
      { id: 'u-5', name: 'سوبر ست بايسبس + ترايسبس', muscle: 'ذراعين', sets: '3 × 12', rest: '60 ث' },
    ],
  };

  const lowerDay: WorkoutDay = {
    id: 'lower',
    title: 'جزء سفلي + كور (Lower Body)',
    focus: 'توازن وقوة الأرجل والوسط',
    exercises: [
      { id: 'lo-1', name: 'دفع أرجل (Leg Press)', muscle: 'فخذ أمامي', sets: '4 × 8–10', rest: '90 ث' },
      { id: 'lo-2', name: 'ثني أرجل خلفي (Leg Curl)', muscle: 'فخذ خلفي', sets: '3 × 10–12', rest: '75 ث' },
      { id: 'lo-3', name: 'طعن مشي بالدمبل (Walking Lunges)', muscle: 'أرداف وفخذ', sets: '3 × 10 لكل رجل', rest: '75 ث' },
      { id: 'lo-4', name: 'رفع أرجل للبطن (Hanging Leg Raise)', muscle: 'بطن سفلي', sets: '3 × 12–15', rest: '60 ث' },
    ],
  };

  if (daysPerWeek === 3) {
    return [
      { ...pushDay, id: 'fb-1', title: 'اليوم 1 — جسم كامل (تركيز دفع وسكوات)' },
      { ...pullDay, id: 'fb-2', title: 'اليوم 2 — جسم كامل (تركيز سحب وديدلفت)' },
      { ...upperDay, id: 'fb-3', title: 'اليوم 3 — جسم كامل (تضخيم وقوة)' },
    ];
  }
  if (daysPerWeek === 4) {
    return [
      { ...upperDay, id: 'ul-1', title: 'اليوم 1 — علوي (قوة وأوزان)' },
      { ...legsDay, id: 'ul-2', title: 'اليوم 2 — سفلي (سكوات وخلفي)' },
      { ...pushDay, id: 'ul-3', title: 'اليوم 3 — علوي (دفع وتضخيم)' },
      { ...lowerDay, id: 'ul-4', title: 'اليوم 4 — سفلي + كور' },
    ];
  }
  if (daysPerWeek === 5) {
    return [
      { ...pushDay, id: 'p-1', title: 'اليوم 1 — دفع (Push)' },
      { ...pullDay, id: 'p-2', title: 'اليوم 2 — سحب (Pull)' },
      { ...legsDay, id: 'p-3', title: 'اليوم 3 — أرجل (Legs)' },
      { ...upperDay, id: 'p-4', title: 'اليوم 4 — علوي (Upper)' },
      { ...lowerDay, id: 'p-5', title: 'اليوم 5 — سفلي + بطن (Lower)' },
    ];
  }
  return [
    { ...pushDay, id: 'ppl-1', title: 'اليوم 1 — دفع A (قوة)' },
    { ...pullDay, id: 'ppl-2', title: 'اليوم 2 — سحب A (قوة)' },
    { ...legsDay, id: 'ppl-3', title: 'اليوم 3 — أرجل A (سكوات)' },
    { ...pushDay, id: 'ppl-4', title: 'اليوم 4 — دفع B (تضخيم)' },
    { ...pullDay, id: 'ppl-5', title: 'اليوم 5 — سحب B (تضخيم)' },
    { ...lowerDay, id: 'ppl-6', title: 'اليوم 6 — أرجل B + كور' },
  ];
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

export const STORAGE_KEYS = {
  profile: 'azm_fitness_profile_v1',
  weightLog: 'azm_fitness_weights_v1',
  habits: 'azm_fitness_habits_v1',
} as const;
