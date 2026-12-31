import { useState } from 'react';
import { Check, RefreshCw } from 'lucide-react';
import {
  FITNESS_IMAGES,
  MEAL_SLOTS,
  type CalculatedPlan,
  type DailyHabits,
  type MealSlotKey,
} from '../data/fitness';

interface NutritionPlanViewProps {
  plan: CalculatedPlan;
  habits: DailyHabits;
  onToggleMeal: (slot: MealSlotKey) => void;
}

export function NutritionPlanView({ plan, habits, onToggleMeal }: NutritionPlanViewProps) {
  const [selectedIdx, setSelectedIdx] = useState<Record<MealSlotKey, number>>({
    breakfast: 0,
    lunch: 0,
    snack: 0,
    dinner: 0,
  });

  const cycleOption = (slot: MealSlotKey, total: number) => {
    setSelectedIdx((prev) => ({
      ...prev,
      [slot]: (prev[slot] + 1) % total,
    }));
  };

  const mealCards = MEAL_SLOTS.map((slot) => {
    const opt = slot.options[selectedIdx[slot.key] % slot.options.length];
    const targetCals = Math.round(plan.targetCalories * slot.calorieShare);
    const proteinG = Math.round((targetCals * opt.proteinRatio) / 4);
    const carbsG = Math.round((targetCals * opt.carbsRatio) / 4);
    const fatsG = Math.round((targetCals * opt.fatsRatio) / 9);
    const done = Boolean(habits.mealsDone[slot.key]);
    return { slot, opt, targetCals, proteinG, carbsG, fatsG, done };
  });

  const eatenCalories = mealCards
    .filter((m) => m.done)
    .reduce((sum, m) => sum + m.targetCals, 0);
  const eatenProtein = mealCards
    .filter((m) => m.done)
    .reduce((sum, m) => sum + m.proteinG, 0);
  const pct = Math.min(100, Math.round((eatenCalories / Math.max(1, plan.targetCalories)) * 100));

  return (
    <div className="space-y-8">
      {/* Header Split */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#D4F542]">النظام الغذائي المصري المحسوب</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#F5F6F2]">
              وجبات يومية تناسب سعراتك وهدفك
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">
              كل وجبة محسوبة تلقائيًا بناءً على سعراتك اليومية ({plan.targetCalories} سعرة). تقدر
              تبدّل أي وجبة بخيار مصري عملي آخر مع الحفاظ على الماكروز.
            </p>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#232B26] pt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A3ADA6]">إنجاز اليوم من السعرات</span>
              <span className="font-mono-num font-semibold text-[#D4F542]">
                {eatenCalories} / {plan.targetCalories} سعرة ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0D100F]">
              <div
                className="h-full bg-[#D4F542] transition-[width] duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-center font-mono-num">
              <div className="rounded-lg bg-[#0D100F] p-3 border border-[#232B26]">
                <p className="text-[11px] text-[#9EA8A1] font-sans">البروتين</p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F6F2]">
                  {eatenProtein}/{plan.proteinG}جم
                </p>
              </div>
              <div className="rounded-lg bg-[#0D100F] p-3 border border-[#232B26]">
                <p className="text-[11px] text-[#9EA8A1] font-sans">الكارب</p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F6F2]">{plan.carbsG}جم</p>
              </div>
              <div className="rounded-lg bg-[#0D100F] p-3 border border-[#232B26]">
                <p className="text-[11px] text-[#9EA8A1] font-sans">الدهون الصحية</p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F6F2]">{plan.fatsG}جم</p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17] lg:col-span-5">
          <div className="aspect-[4/3] w-full lg:h-full">
            <img
              src={FITNESS_IMAGES.meal}
              alt="وجبة صحية متوازنة من صدور الدجاج المشوي والأرز والبروكلي والأفوكادو"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Meal Cards Grid */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {mealCards.map(({ slot, opt, targetCals, proteinG, carbsG, fatsG, done }) => (
          <article
            key={slot.key}
            className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
              done
                ? 'border-[#D4F542]/60 bg-[#182015]'
                : 'border-[#232B26] bg-[#151A17]'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#9EA8A1]">
                    <span>{slot.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{slot.time}</span>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-[#F5F6F2]">{opt.title}</h2>
                </div>

                <button
                  type="button"
                  onClick={() => cycleOption(slot.key, slot.options.length)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-1.5 text-xs font-semibold text-[#C6CFC8] transition-colors hover:border-[#D4F542] hover:text-[#D4F542] whitespace-nowrap shrink-0"
                  title="تبديل الوجبة بخيار آخر"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  تبديل
                </button>
              </div>

              <div className="font-mono-num mt-3 flex flex-wrap items-center gap-3 text-xs text-[#A3ADA6] border-y border-[#232B26] py-2.5">
                <span className="font-semibold text-[#D4F542]">{targetCals} سعرة</span>
                <span aria-hidden="true">·</span>
                <span>{proteinG}جم بروتين</span>
                <span aria-hidden="true">·</span>
                <span>{carbsG}جم كارب</span>
                <span aria-hidden="true">·</span>
                <span>{fatsG}جم دهون</span>
              </div>

              <ul className="mt-4 space-y-1.5 text-sm text-[#CFD6D1]">
                {opt.ingredients.map((ing) => (
                  <li key={ing} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-[#68736B] shrink-0" aria-hidden="true" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-between pt-3">
              <span className="text-xs text-[#9EA8A1]">مدة التحضير: {opt.prepTime}</span>
              <button
                type="button"
                onClick={() => onToggleMeal(slot.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                  done
                    ? 'bg-[#D4F542] text-[#0D100F]'
                    : 'border border-[#2B352F] bg-[#0D100F] text-[#F5F6F2] hover:border-[#D4F542]'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {done ? 'تم تناول الوجبة' : 'تحديد كمكتملة'}
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
