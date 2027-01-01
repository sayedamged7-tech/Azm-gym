import { useEffect, useState } from 'react';
import { AlertTriangle, Check, RefreshCw, ShieldCheck } from 'lucide-react';
import {
  EGYPTIAN_GROCERY_ITEMS,
  EGYPTIAN_SWAPS,
  FAT_LOSS_GUIDES,
  FITNESS_IMAGES,
  MEAL_SLOTS,
  type CalculatedPlan,
  type DailyHabits,
  type MealBudgetTier,
  type MealSlotKey,
  type UserProfile,
} from '../data/fitness';

interface NutritionPlanViewProps {
  profile: UserProfile;
  plan: CalculatedPlan;
  habits: DailyHabits;
  onChangeProfile: (patch: Partial<UserProfile>) => void;
  onToggleMeal: (slot: MealSlotKey) => void;
}

const GROCERY_STORAGE_KEY = 'azm_egyptian_grocery_v1';

const TIER_LABELS: Record<'all' | MealBudgetTier, string> = {
  all: 'الكل',
  budget: 'اقتصادي مصري',
  home: 'بيتي متوازن',
  high_protein: 'بروتيني عالي',
};

const TIER_BADGE_TEXT: Record<MealBudgetTier, string> = {
  budget: 'اقتصادي مصري',
  home: 'بيتي متوازن',
  high_protein: 'بروتيني عالي',
};

export function NutritionPlanView({
  profile,
  plan,
  habits,
  onChangeProfile,
  onToggleMeal,
}: NutritionPlanViewProps) {
  const [tier, setTier] = useState<'all' | MealBudgetTier>('budget');
  const [selectedIdx, setSelectedIdx] = useState<Record<MealSlotKey, number>>({
    breakfast: 0,
    lunch: 0,
    snack: 0,
    dinner: 0,
  });
  const [groceryDone, setGroceryDone] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(GROCERY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(GROCERY_STORAGE_KEY, JSON.stringify(groceryDone));
    } catch {
      // Ignore
    }
  }, [groceryDone]);

  const handleSelectTier = (nextTier: 'all' | MealBudgetTier) => {
    setTier(nextTier);
    setSelectedIdx({ breakfast: 0, lunch: 0, snack: 0, dinner: 0 });
  };

  const getPool = (slotIndex: number) => {
    const slot = MEAL_SLOTS[slotIndex];
    if (tier === 'all') return slot.options;
    const filtered = slot.options.filter((o) => o.budgetTier === tier);
    return filtered.length > 0 ? filtered : slot.options;
  };

  const cycleOption = (slot: MealSlotKey, total: number) => {
    setSelectedIdx((prev) => ({
      ...prev,
      [slot]: (prev[slot] + 1) % total,
    }));
  };

  const mealCards = MEAL_SLOTS.map((slot, slotIdx) => {
    const pool = getPool(slotIdx);
    const opt = pool[selectedIdx[slot.key] % pool.length];
    const targetCals = Math.round(plan.targetCalories * slot.calorieShare);
    const proteinG = Math.round((targetCals * opt.proteinRatio) / 4);
    const carbsG = Math.round((targetCals * opt.carbsRatio) / 4);
    const fatsG = Math.round((targetCals * opt.fatsRatio) / 9);
    const done = Boolean(habits.mealsDone[slot.key]);
    return { slot, pool, opt, targetCals, proteinG, carbsG, fatsG, done };
  });

  const eatenCalories = mealCards
    .filter((m) => m.done)
    .reduce((sum, m) => sum + m.targetCals, 0);
  const eatenProtein = mealCards
    .filter((m) => m.done)
    .reduce((sum, m) => sum + m.proteinG, 0);
  const pct = Math.min(100, Math.round((eatenCalories / Math.max(1, plan.targetCalories)) * 100));

  const toggleGrocery = (id: string) => {
    setGroceryDone((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-8">
      {/* Header Split */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#D4F542]">النظام الغذائي المصري المحسوب</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#F5F6F2]">
              أكل مصري بيتي واقتصادي على قد سعراتك
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">
              فول، جبنة قريش، بيض، طعمية في الفرن، كشري صحي، كبدة، فراخ وسمك مشوي — كلها محسوبة
              تلقائيًا على سعراتك ({plan.targetCalories} سعرة) وبتشتغل أوفلاين.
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
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] p-3">
                <p className="font-sans text-[11px] text-[#9EA8A1]">البروتين</p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F6F2]">
                  {eatenProtein}/{plan.proteinG}جم
                </p>
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] p-3">
                <p className="font-sans text-[11px] text-[#9EA8A1]">الكارب</p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F6F2]">{plan.carbsG}جم</p>
              </div>
              <div className="rounded-lg border border-[#232B26] bg-[#0D100F] p-3">
                <p className="font-sans text-[11px] text-[#9EA8A1]">الدهون الصحية</p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F6F2]">{plan.fatsG}جم</p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17] lg:col-span-5">
          <div className="aspect-[4/3] w-full lg:h-full">
            <img
              src={FITNESS_IMAGES.meal}
              alt="وجبة صحية متوازنة من الدجاج المشوي والأرز والخضار"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Health Screening & Gender-Specific Weight Loss Guide */}
      <section
        className={`rounded-2xl border p-5 sm:p-6 ${
          profile.hasMedicalCondition
            ? 'border-amber-500/45 bg-amber-500/10'
            : 'border-[#2B372E] bg-[#151A17]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                profile.hasMedicalCondition
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-[#1B2415] text-[#D4F542]'
              }`}
            >
              {profile.hasMedicalCondition ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#F5F6F2]">
                {profile.hasMedicalCondition
                  ? 'تنبيه صحي هام: تم ضبط الخطة على الثبات الآمن'
                  : FAT_LOSS_GUIDES[profile.gender].title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#B2BDB5]">
                {profile.hasMedicalCondition
                  ? 'بما إنك أبلغت عن مرض مزمن أو إصابة (أو حمل/رضاعة)، لا يُنصح باتباع عجز سعرات أو دايت تخسيس تلقائي بدون استشارة طبيبك أو أخصائي تغذية علاجية.'
                  : `${plan.fatLossPhaseNote} · معدل النزول الآمن المقترح لجسمك: ${plan.recommendedWeeklyLossKg} كجم أسبوعيًا.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onChangeProfile({ hasMedicalCondition: !profile.hasMedicalCondition })
            }
            className={`shrink-0 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
              profile.hasMedicalCondition
                ? 'border-amber-400/60 bg-[#0D100F] text-amber-200 hover:bg-amber-500/20'
                : 'border-[#2A352D] bg-[#0D100F] text-[#CBD3CD] hover:border-[#D4F542] hover:text-[#D4F542]'
            }`}
          >
            {profile.hasMedicalCondition
              ? 'أنا سليم (تفعيل خطة التخسيس)'
              : 'أعاني من مرض أو إصابة'}
          </button>
        </div>

        {!profile.hasMedicalCondition && (
          <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-[#232B26] pt-4 text-xs leading-relaxed text-[#CFD6D1] md:grid-cols-2">
            {FAT_LOSS_GUIDES[profile.gender].points.map((pt) => (
              <li key={pt} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4F542]" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Budget Tier Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-lg border border-[#232B26] bg-[#151A17] p-1">
          {(['budget', 'home', 'high_protein', 'all'] as Array<'all' | MealBudgetTier>).map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectTier(key)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  tier === key
                    ? 'bg-[#D4F542] text-[#0D100F]'
                    : 'text-[#9EA8A1] hover:text-white'
                }`}
              >
                {TIER_LABELS[key]}
              </button>
            )
          )}
        </div>
        <p className="text-xs text-[#9EA8A1]">
          اضغط «تبديل» داخل أي وجبة لاختيار بديل مصري مختلف بنفس السعرات
        </p>
      </div>

      {/* Meal Cards Grid */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {mealCards.map(({ slot, pool, opt, targetCals, proteinG, carbsG, fatsG, done }) => (
          <article
            key={slot.key}
            className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
              done ? 'border-[#D4F542]/60 bg-[#182015]' : 'border-[#232B26] bg-[#151A17]'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9EA8A1]">
                    <span>{slot.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{slot.time}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4F542]">{TIER_BADGE_TEXT[opt.budgetTier]}</span>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-[#F5F6F2]">{opt.title}</h2>
                </div>

                {pool.length > 1 && (
                  <button
                    type="button"
                    onClick={() => cycleOption(slot.key, pool.length)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-1.5 text-xs font-semibold text-[#C6CFC8] transition-colors hover:border-[#D4F542] hover:text-[#D4F542] whitespace-nowrap"
                    title="تبديل الوجبة بخيار آخر"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    تبديل
                  </button>
                )}
              </div>

              <div className="font-mono-num mt-3 flex flex-wrap items-center gap-3 border-y border-[#232B26] py-2.5 text-xs text-[#A3ADA6]">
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
                    <span
                      className="h-1 w-1 shrink-0 rounded-full bg-[#68736B]"
                      aria-hidden="true"
                    />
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

      {/* Egyptian Quick Swaps & Weekly Grocery Checklist */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#F5F6F2]">بدائل سريعة من البيت المصري</h2>
          <p className="mt-1 text-xs text-[#9EA8A1]">
            بدّل أي صنف غير متاح بالكمية المساوية له بدون ما تبوظ سعراتك.
          </p>
          <div className="mt-5 space-y-4">
            {EGYPTIAN_SWAPS.map((s) => (
              <div key={s.category} className="border-t border-[#232B26] pt-3">
                <h3 className="text-xs font-bold text-[#D4F542]">{s.category}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#CFD6D1]">{s.items}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#F5F6F2]">قائمة مشتريات الأسبوع</h2>
              <p className="mt-1 text-xs text-[#9EA8A1]">
                علّم على اللي اشتريته (محفوظة تلقائيًا على جهازك أوفلاين).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setGroceryDone({})}
              className="rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-1.5 text-xs font-semibold text-[#9EA8A1] hover:text-white whitespace-nowrap"
            >
              إعادة تعيين
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {EGYPTIAN_GROCERY_ITEMS.map((item) => {
              const checked = Boolean(groceryDone[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleGrocery(item.id)}
                  className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-right text-xs transition-colors ${
                    checked
                      ? 'border-[#D4F542]/50 bg-[#182015] text-[#A3ADA6] line-through'
                      : 'border-[#232B26] bg-[#0D100F] text-[#F5F6F2] hover:border-[#3A473E]'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? 'border-[#D4F542] bg-[#D4F542] text-[#0D100F]'
                        : 'border-[#333F37]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <span className="flex-1 leading-snug">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
