import { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Play,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  FITNESS_IMAGES,
  GOAL_OPTIONS,
  todayIso,
  type CalculatedPlan,
  type UserProfile,
  type WeightEntry,
} from '../data/fitness';

interface GoalPlannerViewProps {
  accountName: string;
  profile: UserProfile;
  plan: CalculatedPlan;
  weightLog: WeightEntry[];
  todayWorkoutTitle: string;
  gymTime: string;
  onChangeProfile: (patch: Partial<UserProfile>) => void;
  onAddWeight: (entry: WeightEntry) => void;
  onDeleteWeight: (id: string) => void;
  onGoToSection: (tab: 'nutrition' | 'workout' | 'creatine' | 'coach') => void;
  onTriggerArrival: () => void;
  onOpenBodySettings: () => void;
}

export function GoalPlannerView({
  accountName,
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
  onOpenBodySettings,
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
    <div className="space-y-8">
      {/* Split Hero Banner */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between py-2 lg:col-span-5">
          <div>
            <p className="text-xs font-bold text-[#D4F542]">
              أهلاً بك يا {accountName} · لوحة المتابعة اليومية
            </p>
            <h1 className="mt-4 text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.15] text-[#F5F6F2]">
              خطتك جاهزة لليوم، ركّز على التنفيذ فقط.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#A3ADA6]">
              تم حفظ بيانات جسمك بشكل خاص داخل حسابك — تقدر تعدّلها في أي وقت من زر الحساب في
              الأعلى.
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
            <button
              type="button"
              onClick={() => onGoToSection('coach')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4F542]/50 bg-[#182015] px-4 py-2.5 text-sm font-bold text-[#D4F542] transition-colors hover:bg-[#22301C]"
            >
              <Sparkles className="h-4 w-4" />
              المدرب الذكي AI
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17] lg:h-full lg:min-h-[300px]">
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
              <div className="font-mono-num text-left">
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
            تذكير الجيم اليومي الساعة {gymTime}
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
            وصلت الجيم — أوك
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
          <p className="text-xs text-[#9EA8A1]">
            الماء {profile.useCreatine ? 'والكرياتين' : 'اليومي'}
          </p>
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

      {/* Clean 2-Column Body Summary (Read-Only) + Weight Tracking */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#F5F6F2]">التحليل الدقيق لجسمك</h2>
              <button
                type="button"
                onClick={onOpenBodySettings}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A352D] bg-[#0D100F] px-3 py-1.5 text-xs font-bold text-[#D4F542] hover:border-[#D4F542]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                تعديل البيانات
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] p-3">
                <p className="text-[11px] text-[#88938B]">مؤشر الكتلة (BMI)</p>
                <p className="font-mono-num mt-0.5 text-2xl font-bold text-[#F5F6F2]">{plan.bmi}</p>
                <p className="text-[11px] text-[#D4F542]">{plan.bmiLabel}</p>
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] p-3">
                <p className="text-[11px] text-[#88938B]">
                  نسبة الدهون ({plan.bodyFatSource === 'navy' ? 'Navy دقيقة' : 'تقديرية'})
                </p>
                <p className="font-mono-num mt-0.5 text-2xl font-bold text-[#D4F542]">
                  {plan.bodyFatPct}%
                </p>
                <p className="font-mono-num text-[11px] text-[#A3ADA6]">
                  عضل {plan.leanMassKg} / دهون {plan.fatMassKg} كجم
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#232B26] pt-3.5 text-xs">
              <div className="flex justify-between text-[#A3ADA6]">
                <span>النطاق الصحي لطولك</span>
                <span className="font-mono-num text-[#F5F6F2]">
                  {plan.healthyMinKg} – {plan.healthyMaxKg} كجم
                </span>
              </div>
              <div className="flex justify-between text-[#A3ADA6]">
                <span>الحرق الأساسي / الثبات اليومي</span>
                <span className="font-mono-num text-[#F5F6F2]">
                  {plan.bmr} / {plan.tdee} سعرة
                </span>
              </div>
              <div className="flex justify-between text-[#A3ADA6]">
                <span>معدل النزول الآمن أسبوعيًا</span>
                <span className="font-mono-num text-[#D4F542]">
                  {plan.recommendedWeeklyLossKg} كجم / أسبوع
                </span>
              </div>
              <div className="flex justify-between text-[#A3ADA6]">
                <span>مكان التمرين المختار</span>
                <span className="text-[#F5F6F2] font-semibold">
                  {profile.workoutLocation === 'home' ? 'في البيت (بدون أدوات)' : 'في الجيم'}
                </span>
              </div>
              {plan.waistToHeightRatio !== null && (
                <div className="flex justify-between gap-2 text-[#A3ADA6]">
                  <span>نسبة الخصر للطول</span>
                  <span className="font-mono-num text-[#D4F542]">
                    {plan.waistToHeightRatio} · {plan.waistRiskLabel}
                  </span>
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 border-r-2 border-[#D4F542]/70 bg-[#0D100F]/80 px-3 py-2 text-[11px] leading-relaxed text-[#B2BDB5]">
            {plan.fatLossPhaseNote}
            {plan.bodyFatSource === 'bmi' && ' (أضف مقاس الخصر والرقبة من «تعديل البيانات» لحساب أدق)'}
          </p>
        </div>

        <div className="space-y-4 rounded-xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F5F6F2]">تتبع الوزن</h2>
            <span className="font-mono-num text-xs text-[#9EA8A1]">
              الهدف: {profile.targetWeightKg} كجم
            </span>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full rounded-lg border border-[#232B26] bg-[#0D100F]"
            role="img"
            aria-label="منحنى تطور الوزن مقابل الهدف"
          >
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
            <div className="max-h-36 divide-y divide-[#232B26] overflow-y-auto text-xs">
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
      </section>
    </div>
  );
}
