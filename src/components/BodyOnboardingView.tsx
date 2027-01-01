import { CheckCircle2, Crown } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  calculatePlan,
  GOAL_OPTIONS,
  type ActivityLevel,
  type Gender,
  type GoalType,
  type UserProfile,
  type WorkoutLocation,
} from '../data/fitness';

interface BodyOnboardingViewProps {
  accountName: string;
  profile: UserProfile;
  onChangeProfile: (patch: Partial<UserProfile>) => void;
  onComplete: () => void;
}

export function BodyOnboardingView({
  accountName,
  profile,
  onChangeProfile,
  onComplete,
}: BodyOnboardingViewProps) {
  const preview = calculatePlan(profile);

  return (
    <div dir="rtl" className="min-h-screen bg-[#0D100F] px-4 py-10 text-[#F5F6F2] sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4F542]">
            <Crown className="h-4 w-4" />
            خطوة التأسيس لمرة واحدة فقط
          </div>
          <h1 className="mt-2 text-3xl font-extrabold text-[#F5F6F2]">
            حدد بيانات جسمك يا {accountName}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#9EA8A1]">
            البيانات دي بتتحدد <strong className="text-[#F5F6F2]">مرة واحدة فقط هنا</strong> وبعدها
            بتختفي من الواجهة الرئيسية وتتحفظ في صفحة حسابك، عشان تفتح البرنامج كل يوم مباشرة على
            خطتك وتمارينك.
          </p>
        </div>

        <div className="space-y-6 rounded-2xl border border-[#2B372E] bg-[#151A17] p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">النوع</label>
              <div className="grid grid-cols-2 rounded-lg border border-[#232B26] bg-[#0D100F] p-1">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeProfile({ gender: g })}
                    className={`rounded-md py-1.5 text-xs font-bold transition-colors ${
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
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm font-bold text-[#D4F542] outline-none focus:border-[#D4F542]"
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
            <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">
              مستوى النشاط اليومي
            </label>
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
            <p className="mb-2 text-xs font-medium text-[#A3ADA6]">
              شكل الجسم اللي عاوز توصله (يُبنى عليه تمرينك تلقائيًا)
            </p>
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

          {/* Workout Location: Gym vs Free Home */}
          <div>
            <p className="mb-2 text-xs font-medium text-[#A3ADA6]">
              هتتمرن فين؟ (لو مش معاك اشتراك جيم اختار في البيت)
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {([
                { key: 'gym', title: 'في الجيم (بأوزان)', desc: 'جدول كامل للأجهزة والبار والدمبل مع يوم مستقل للسواعد.' },
                { key: 'home', title: 'في البيت (بدون فلوس أو أدوات)', desc: 'تمارين تخسيس ونحت بوزن الجسم للبنات والرجالة.' },
              ] as Array<{ key: WorkoutLocation; title: string; desc: string }>).map((loc) => (
                <button
                  key={loc.key}
                  type="button"
                  onClick={() => onChangeProfile({ workoutLocation: loc.key })}
                  className={`rounded-xl border p-3.5 text-right transition-colors ${
                    profile.workoutLocation === loc.key
                      ? 'border-[#D4F542] bg-[#1C2416]'
                      : 'border-[#232B26] bg-[#0D100F] hover:border-[#3A473E]'
                  }`}
                >
                  <p
                    className={`text-sm font-bold ${
                      profile.workoutLocation === loc.key ? 'text-[#D4F542]' : 'text-[#F5F6F2]'
                    }`}
                  >
                    {loc.title}
                  </p>
                  <p className="mt-1 text-xs text-[#9EA8A1]">{loc.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Optional Accurate Body Measurements */}
          <div className="rounded-xl border border-[#232B26] bg-[#0D100F]/60 p-4">
            <p className="text-xs font-bold text-[#F5F6F2]">
              مقاسات اختيارية لتحليل أدق لنسبة الدهون (معادلة Navy)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] text-[#9EA8A1]">محيط الخصر (سم)</label>
                <input
                  type="number"
                  min={45}
                  max={190}
                  value={profile.waistCm ?? ''}
                  onChange={(e) =>
                    onChangeProfile({ waistCm: e.target.value ? Number(e.target.value) : undefined })
                  }
                  placeholder="مثال: 85"
                  className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-xs text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#9EA8A1]">محيط الرقبة (سم)</label>
                <input
                  type="number"
                  min={22}
                  max={65}
                  value={profile.neckCm ?? ''}
                  onChange={(e) =>
                    onChangeProfile({ neckCm: e.target.value ? Number(e.target.value) : undefined })
                  }
                  placeholder="مثال: 38"
                  className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-xs text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                />
              </div>
              {profile.gender === 'female' && (
                <div>
                  <label className="mb-1 block text-[11px] text-[#9EA8A1]">محيط الأرداف (سم)</label>
                  <input
                    type="number"
                    min={60}
                    max={190}
                    value={profile.hipCm ?? ''}
                    onChange={(e) =>
                      onChangeProfile({ hipCm: e.target.value ? Number(e.target.value) : undefined })
                    }
                    placeholder="مثال: 100"
                    className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-xs text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Health Screening */}
          <div className="space-y-3 border-t border-[#232B26] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#F5F6F2]">هل تعاني من أي مرض أو إصابة؟</p>
                <p className="text-xs text-[#9EA8A1]">
                  خطة التخسيس المباشرة مخصصة للأشخاص الأصحاء فقط؛ لو في مرض بنضبط الخطة بأمان.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChangeProfile({ hasMedicalCondition: !profile.hasMedicalCondition })
                }
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                  profile.hasMedicalCondition
                    ? 'border border-amber-400/60 bg-amber-500/20 text-amber-200'
                    : 'bg-[#D4F542] text-[#0D100F]'
                }`}
              >
                {profile.hasMedicalCondition ? 'نعم — توجد حالة صحية' : 'سليم والحمد لله'}
              </button>
            </div>
            {profile.hasMedicalCondition && (
              <input
                type="text"
                maxLength={120}
                value={profile.medicalNotes ?? ''}
                onChange={(e) => onChangeProfile({ medicalNotes: e.target.value })}
                placeholder="ملاحظة مختصرة (مثال: ضغط، سكر، غدة، ألم ركبة)"
                className="w-full rounded-lg border border-amber-500/40 bg-[#0D100F] px-3 py-2 text-xs text-[#F5F6F2] outline-none focus:border-amber-400"
              />
            )}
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

          {/* Live Plan Preview */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#232B26] bg-[#0D100F] p-4 text-center">
            <div>
              <p className="text-[11px] text-[#88938B]">السعرات اليومية</p>
              <p className="font-mono-num mt-1 text-xl font-extrabold text-[#D4F542]">
                {preview.targetCalories.toLocaleString('en-US')}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#88938B]">البروتين</p>
              <p className="font-mono-num mt-1 text-xl font-extrabold text-[#F5F6F2]">
                {preview.proteinG} جم
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#88938B]">المدة المتوقعة</p>
              <p className="font-mono-num mt-1 text-xl font-extrabold text-[#F5F6F2]">
                {preview.estimatedWeeks === 0 ? 'وصلت' : `${preview.estimatedWeeks} أسبوع`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4F542] px-6 py-4 text-sm font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530]"
          >
            <CheckCircle2 className="h-5 w-5" />
            حفظ بياناتي والبدء في عزم VIP
          </button>
        </div>
      </div>
    </div>
  );
}
