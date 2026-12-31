import { useState } from 'react';
import { CheckCircle2, Crown, Play, Plus, Trash2 } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  FITNESS_IMAGES,
  GOAL_OPTIONS,
  todayIso,
  type ActivityLevel,
  type CalculatedPlan,
  type Gender,
  type GoalType,
  type UserProfile,
  type WeightEntry,
} from '../data/fitness';

interface GoalPlannerViewProps {
  profile: UserProfile;
  plan: CalculatedPlan;
  weightLog: WeightEntry[];
  todayWorkoutTitle: string;
  gymTime: string;
  onChangeProfile: (patch: Partial<UserProfile>) => void;
  onAddWeight: (entry: WeightEntry) => void;
  onDeleteWeight: (id: string) => void;
  onGoToSection: (tab: 'nutrition' | 'workout' | 'creatine') => void;
  onTriggerArrival: () => void;
}

export function GoalPlannerView({
  profile,
  plan,
  weightLog,
  todayWorkoutTitle,
  gymTime,
  onChangeProfile,
  onAddWeight,
  onDeleteWeight,
  onGoToSection,
  onTriggerArrival,
}: GoalPlannerViewProps) {
  const [newWeight, setNewWeight] = useState(String(profile.currentWeightKg));

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(newWeight);
    if (!Number.isFinite(val) || val < 35 || val > 220) return;
    onAddWeight({
      id: `w-${Date.now()}`,
      date: todayIso(),
      weightKg: Number(val.toFixed(1)),
    });
    onChangeProfile({ currentWeightKg: Number(val.toFixed(1)) });
  };

  // Build crisp SVG line chart for weight trend vs target weight
  const sortedLog = [...weightLog].sort((a, b) => a.date.localeCompare(b.date));
  const chartW = 540;
  const chartH = 180;
  const padX = 28;
  const padY = 20;
  const allValues = [...sortedLog.map((d) => d.weightKg), profile.targetWeightKg];
  const minVal = Math.min(...allValues) - 1.5;
  const maxVal = Math.max(...allValues) + 1.5;
  const range = Math.max(1, maxVal - minVal);

  const mapX = (idx: number) => {
    if (sortedLog.length <= 1) return chartW / 2;
    return padX + (idx / (sortedLog.length - 1)) * (chartW - padX * 2);
  };
  const mapY = (val: number) =>
    chartH - padY - ((val - minVal) / range) * (chartH - padY * 2);

  const polylinePoints = sortedLog
    .map((entry, idx) => `${mapX(idx)},${mapY(entry.weightKg)}`)
    .join(' ');
  const targetY = mapY(profile.targetWeightKg);

  return (
    <div className="space-y-10">
      {/* Split Hero Banner */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between py-2 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-[#D4F542]">
              تحديد الجسم المستهدف · سعرات دقيقة · خطة قابلة للتطبيق
            </p>
            <h1 className="mt-4 text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.15] text-[#F5F6F2]">
              حدد وزنك وجسمك، واستلم خطتك الكاملة فورًا.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#A3ADA6]">
              احسب احتياجك اليومي من السعرات والبروتين والكارب والدهون بمعادلة Mifflin-St Jeor،
              واختر نظامك الغذائي وجدول التمرين وجرعة الكرياتين المناسبة لوزنك.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onGoToSection('workout')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4F542] px-5 py-2.5 text-sm font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530]"
            >
              <Crown className="h-4 w-4" />
              خطة التمرين VIP والمؤقت
            </button>
            <button
              type="button"
              onClick={() => onGoToSection('nutrition')}
              className="rounded-lg border border-[#2B352F] bg-[#151A17] px-5 py-2.5 text-sm font-semibold text-[#F5F6F2] transition-colors hover:border-[#D4F542]"
            >
              النظام الغذائي المصري
            </button>
            <button
              type="button"
              onClick={() => onGoToSection('creatine')}
              className="rounded-lg border border-[#2B352F] bg-[#151A17] px-4 py-2.5 text-sm font-semibold text-[#A3ADA6] transition-colors hover:border-[#415147] hover:text-white"
            >
              الكرياتين
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17] lg:h-full lg:min-h-[320px]">
            <img
              src={FITNESS_IMAGES.hero}
              alt="بار أولمبي وأوزان في صالة جيم حديثة"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D100F]/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-4 left-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs text-[#C6CFC8]">هدفك الحالي</p>
                <p className="text-lg font-extrabold text-[#F5F6F2]">
                  {GOAL_OPTIONS.find((g) => g.key === profile.goal)?.label}
                </p>
              </div>
              <div className="text-left font-mono-num">
                <p className="text-xs text-[#C6CFC8]">الوزن المستهدف</p>
                <p className="text-xl font-semibold text-[#D4F542]">
                  {profile.targetWeightKg} كجم
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct VIP Workout & Daily Gym Reminder Strip */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[#D4F542]/40 bg-[#151C14] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4F542]">
            <Crown className="h-3.5 w-3.5" />
            جاهز في قسم «خطة التمرين» — تذكيرك اليومي الساعة {gymTime}
          </p>
          <p className="text-base font-extrabold text-[#F5F6F2]">
            تمرينة النهارده التلقائية: {todayWorkoutTitle}
          </p>
          <p className="text-xs text-[#A9B7AE]">
            بالمؤقت، وعبارات تحفيزية بين كل تمرين وتمرين، ورسالة «وصلت الجيم؟» عند الوصول.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onGoToSection('workout')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4F542] px-5 py-2.5 text-xs font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            افتح التمارين والإشعارات
          </button>
          <button
            type="button"
            onClick={onTriggerArrival}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4F542]/50 bg-[#0D100F] px-4 py-2.5 text-xs font-bold text-[#D4F542] transition-colors hover:bg-[#1B2415]"
          >
            <CheckCircle2 className="h-4 w-4" />
            جرّب رسالة «وصلت الجيم»
          </button>
        </div>
      </section>

      {/* 4-column Summary KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-5">
          <p className="text-xs text-[#9EA8A1]">السعرات المستهدفة يوميًا</p>
          <p className="font-mono-num mt-2 text-3xl font-semibold text-[#D4F542]">
            {plan.targetCalories.toLocaleString('en-US')}
          </p>
          <p className="mt-1 text-xs text-[#9EA8A1]">
            سعرة / يوم ({plan.dailyDelta > 0 ? `+${plan.dailyDelta}` : plan.dailyDelta} عن الثبات)
          </p>
        </div>

        <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-5">
          <p className="text-xs text-[#9EA8A1]">الماكروز اليومية</p>
          <p className="font-mono-num mt-2 text-lg font-semibold text-[#F5F6F2]">
            {plan.proteinG}جم بروتين
          </p>
          <p className="font-mono-num mt-1 text-xs text-[#9EA8A1]">
            {plan.carbsG}جم كارب · {plan.fatsG}جم دهون
          </p>
        </div>

        <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-5">
          <p className="text-xs text-[#9EA8A1]">المدة المتوقعة للهدف</p>
          <p className="font-mono-num mt-2 text-3xl font-semibold text-[#F5F6F2]">
            {plan.estimatedWeeks === 0 ? 'وصلت' : `${plan.estimatedWeeks}`}
          </p>
          <p className="mt-1 text-xs text-[#9EA8A1]">
            {plan.estimatedWeeks === 0
              ? 'حافظ على ثبات وزنك'
              : `أسبوع (${plan.weightDiffKg > 0 ? `+${plan.weightDiffKg}` : plan.weightDiffKg} كجم)`}
          </p>
        </div>

        <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-5">
          <p className="text-xs text-[#9EA8A1]">الماء {profile.useCreatine ? 'والكرياتين' : 'اليومي'}</p>
          <p className="font-mono-num mt-2 text-3xl font-semibold text-[#F5F6F2]">
            {plan.waterLiters} لتر
          </p>
          <p className="font-mono-num mt-1 text-xs text-[#9EA8A1]">
            {profile.useCreatine
              ? `كرياتين: ${plan.creatineDailyG} جم يوميًا`
              : 'بدون كرياتين حاليًا'}
          </p>
        </div>
      </section>

      {/* Main Configurator & Goal Selection */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-7">
          <div>
            <h2 className="text-xl font-bold text-[#F5F6F2]">بيانات جسمك وهدفك</h2>
            <p className="mt-1 text-xs text-[#9EA8A1]">
              كل تغيير هنا يحدّث السعرات، النظام الغذائي، جدول التمرين، وجرعة الكرياتين فورًا.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">النوع</label>
              <div className="grid grid-cols-2 rounded-lg bg-[#0D100F] p-1 border border-[#232B26]">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeProfile({ gender: g })}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      profile.gender === g
                        ? 'bg-[#D4F542] text-[#0D100F]'
                        : 'text-[#9EA8A1] hover:text-white'
                    }`}
                  >
                    {g === 'male' ? 'ذكر' : 'أنثى'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">العمر (سنة)</label>
              <input
                type="number"
                min={14}
                max={80}
                value={profile.age}
                onChange={(e) => onChangeProfile({ age: Number(e.target.value) || 18 })}
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">الطول (سم)</label>
              <input
                type="number"
                min={130}
                max={225}
                value={profile.heightCm}
                onChange={(e) => onChangeProfile({ heightCm: Number(e.target.value) || 170 })}
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">
                الوزن الحالي (كجم)
              </label>
              <input
                type="number"
                step="0.5"
                min={35}
                max={220}
                value={profile.currentWeightKg}
                onChange={(e) =>
                  onChangeProfile({ currentWeightKg: Number(e.target.value) || 70 })
                }
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">
                الوزن المستهدف (كجم)
              </label>
              <input
                type="number"
                step="0.5"
                min={35}
                max={220}
                value={profile.targetWeightKg}
                onChange={(e) =>
                  onChangeProfile({ targetWeightKg: Number(e.target.value) || 70 })
                }
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#D4F542] outline-none focus:border-[#D4F542]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">أيام الجيم</label>
              <select
                value={profile.daysPerWeek}
                onChange={(e) =>
                  onChangeProfile({ daysPerWeek: Number(e.target.value) as 3 | 4 | 5 | 6 })
                }
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
              >
                <option value={3}>3 أيام / أسبوع</option>
                <option value={4}>4 أيام / أسبوع</option>
                <option value={5}>5 أيام / أسبوع</option>
                <option value={6}>6 أيام / أسبوع</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">مستوى النشاط اليومي</label>
            <select
              value={profile.activity}
              onChange={(e) => onChangeProfile({ activity: e.target.value as ActivityLevel })}
              className="w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2.5 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
            >
              {ACTIVITY_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#A3ADA6]">شكل الجسم اللي عاوز توصله</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => onChangeProfile({ goal: g.key as GoalType })}
                  className={`rounded-xl border p-3.5 text-right transition-colors ${
                    profile.goal === g.key
                      ? 'border-[#D4F542] bg-[#1C2416]'
                      : 'border-[#232B26] bg-[#0D100F] hover:border-[#3A473E]'
                  }`}
                >
                  <p
                    className={`text-sm font-bold ${
                      profile.goal === g.key ? 'text-[#D4F542]' : 'text-[#F5F6F2]'
                    }`}
                  >
                    {g.label}
                  </p>
                  <p className="mt-1 text-xs text-[#9EA8A1]">{g.shortDesc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#232B26] pt-4">
            <div>
              <p className="text-sm font-bold text-[#F5F6F2]">استخدام مكمل الكرياتين</p>
              <p className="text-xs text-[#9EA8A1]">
                يحسب لك الجرعة اليومية والماء الإضافي تلقائيًا.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeProfile({ useCreatine: !profile.useCreatine })}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                profile.useCreatine
                  ? 'bg-[#D4F542] text-[#0D100F]'
                  : 'border border-[#2B352F] bg-[#0D100F] text-[#9EA8A1]'
              }`}
            >
              {profile.useCreatine ? 'مفعّل — استخدم الكرياتين' : 'غير مفعّل'}
            </button>
          </div>
        </div>

        {/* Body Health Analysis + Weight Chart */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#F5F6F2]">تحليل مؤشر الجسم (BMI)</h2>
            <div className="flex items-baseline justify-between">
              <div>
                <p className="font-mono-num text-3xl font-semibold text-[#F5F6F2]">{plan.bmi}</p>
                <p className="text-xs text-[#D4F542]">{plan.bmiLabel}</p>
              </div>
              <div className="text-left text-xs text-[#9EA8A1]">
                <p>النطاق الصحي لطولك</p>
                <p className="font-mono-num mt-0.5 text-sm font-semibold text-[#F5F6F2]">
                  {plan.healthyMinKg} – {plan.healthyMaxKg} كجم
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#232B26] pt-4 text-xs">
              <div className="flex justify-between text-[#A3ADA6]">
                <span>معدل الحرق الأساسي (BMR)</span>
                <span className="font-mono-num text-[#F5F6F2]">{plan.bmr} سعرة</span>
              </div>
              <div className="flex justify-between text-[#A3ADA6]">
                <span>سعرات الثبات اليومية (TDEE)</span>
                <span className="font-mono-num text-[#F5F6F2]">{plan.tdee} سعرة</span>
              </div>
              <div className="flex justify-between text-[#A3ADA6]">
                <span>الفارق للوصول للوزن المثالي</span>
                <span className="font-mono-num text-[#D4F542]">
                  {plan.weightDiffKg > 0 ? `+${plan.weightDiffKg}` : plan.weightDiffKg} كجم
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#F5F6F2]">تتبع الوزن</h2>
              <span className="font-mono-num text-xs text-[#9EA8A1]">
                الهدف: {profile.targetWeightKg} كجم
              </span>
            </div>

            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full rounded-lg bg-[#0D100F] border border-[#232B26]"
              role="img"
              aria-label="منحنى تطور الوزن مقابل الهدف"
            >
              {/* Target dashed horizontal line */}
              <line
                x1={padX}
                y1={targetY}
                x2={chartW - padX}
                y2={targetY}
                stroke="#D4F542"
                strokeDasharray="5 5"
                strokeWidth={1.5}
                opacity={0.75}
              />
              {sortedLog.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#F5F6F2"
                  strokeWidth={2.5}
                  points={polylinePoints}
                />
              )}
              {sortedLog.map((pt, idx) => (
                <circle
                  key={pt.id}
                  cx={mapX(idx)}
                  cy={mapY(pt.weightKg)}
                  r={4.5}
                  fill="#D4F542"
                  stroke="#0D100F"
                  strokeWidth={1.5}
                />
              ))}
            </svg>

            <form onSubmit={handleLogWeight} className="flex gap-2">
              <input
                type="number"
                step="0.1"
                min={35}
                max={220}
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="سجّل وزن اليوم"
                className="font-mono-num flex-1 rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#D4F542] px-4 py-2 text-xs font-bold text-[#0D100F] hover:bg-[#C3E530] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                تسجيل
              </button>
            </form>

            {sortedLog.length > 0 && (
              <div className="max-h-36 overflow-y-auto divide-y divide-[#232B26] text-xs">
                {[...sortedLog].reverse().map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2">
                    <span className="font-mono-num text-[#9EA8A1]">{item.date}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num font-semibold text-[#F5F6F2]">
                        {item.weightKg} كجم
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteWeight(item.id)}
                        className="text-[#6F7972] hover:text-[#EF4444]"
                        aria-label={`حذف قراءة ${item.date}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
