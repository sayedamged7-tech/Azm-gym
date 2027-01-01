import { useState } from 'react';
import {
  Crown,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
  type ActivityLevel,
  type CalculatedPlan,
  type Gender,
  type GoalType,
  type UserProfile,
  type WorkoutLocation,
} from '../data/fitness';

interface AccountSettingsModalProps {
  profile: UserProfile;
  plan: CalculatedPlan;
  onChangeProfile: (patch: Partial<UserProfile>) => void;
  onResetAllData: () => void;
  onOpenPlans: () => void;
  onClose: () => void;
}

export function AccountSettingsModal({
  profile,
  plan,
  onChangeProfile,
  onResetAllData,
  onOpenPlans,
  onClose,
}: AccountSettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="تعديل بيانات الجسم والإعدادات"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#2B372E] bg-[#151A17] text-[#F5F6F2] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#232B26] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4F542] text-[#0D100F]">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#F5F6F2]">
                بيانات الجسم والإعدادات
              </h2>
              <p className="text-xs text-[#9EA8A1]">
                محفوظة على جهازك وتعمل أوفلاين بدون تسجيل دخول
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A352D] bg-[#0D100F] text-[#9EA8A1] hover:text-white"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">الاسم</label>
              <input
                type="text"
                maxLength={40}
                value={profile.name}
                onChange={(e) => onChangeProfile({ name: e.target.value })}
                placeholder="بطل عزم"
                className="w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
              />
            </div>
            <div className="rounded-xl border border-[#232B26] bg-[#0D100F] px-4 py-2 text-xs flex items-center justify-between">
              <span className="text-[#9EA8A1]">السعرات المستهدفة</span>
              <span className="font-mono-num text-base font-extrabold text-[#D4F542]">
                {plan.targetCalories.toLocaleString('en-US')} سعرة
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">النوع</label>
              <div className="grid grid-cols-2 rounded-lg border border-[#232B26] bg-[#0D100F] p-1">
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
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">
                العمر (سنة)
              </label>
              <input
                type="number"
                min={14}
                max={90}
                value={profile.age}
                onChange={(e) => onChangeProfile({ age: Number(e.target.value) || 18 })}
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">
                الطول (سم)
              </label>
              <input
                type="number"
                min={120}
                max={230}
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
                max={250}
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
                max={250}
                value={profile.targetWeightKg}
                onChange={(e) =>
                  onChangeProfile({ targetWeightKg: Number(e.target.value) || 70 })
                }
                className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm font-bold text-[#D4F542] outline-none focus:border-[#D4F542]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3ADA6]">
                أيام الجيم
              </label>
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
            <p className="mb-2 text-xs font-medium text-[#A3ADA6]">شكل الجسم المستهدف</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => onChangeProfile({ goal: g.key as GoalType })}
                  className={`rounded-xl border p-3 text-right transition-colors ${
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
                  <p className="mt-0.5 text-[11px] text-[#9EA8A1]">{g.shortDesc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Workout Location */}
          <div>
            <p className="mb-2 text-xs font-medium text-[#A3ADA6]">مكان التمرين</p>
            <div className="grid grid-cols-2 gap-2">
              {([
                { key: 'gym', label: 'في الجيم (أوزان)' },
                { key: 'home', label: 'في البيت (بدون أدوات)' },
              ] as Array<{ key: WorkoutLocation; label: string }>).map((loc) => (
                <button
                  key={loc.key}
                  type="button"
                  onClick={() => onChangeProfile({ workoutLocation: loc.key })}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                    profile.workoutLocation === loc.key
                      ? 'border-[#D4F542] bg-[#1C2416] text-[#D4F542]'
                      : 'border-[#232B26] bg-[#0D100F] text-[#9EA8A1] hover:text-white'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Accurate Navy Measurements */}
          <div className="rounded-xl border border-[#232B26] bg-[#0D100F]/60 p-3.5">
            <p className="text-xs font-bold text-[#F5F6F2]">
              مقاسات اختيارية لحساب أدق لنسبة الدهون ({plan.bodyFatPct}%)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] text-[#9EA8A1]">الخصر (سم)</label>
                <input
                  type="number"
                  min={45}
                  max={190}
                  value={profile.waistCm ?? ''}
                  onChange={(e) =>
                    onChangeProfile({ waistCm: e.target.value ? Number(e.target.value) : undefined })
                  }
                  placeholder="85"
                  className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-1.5 text-xs text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#9EA8A1]">الرقبة (سم)</label>
                <input
                  type="number"
                  min={22}
                  max={65}
                  value={profile.neckCm ?? ''}
                  onChange={(e) =>
                    onChangeProfile({ neckCm: e.target.value ? Number(e.target.value) : undefined })
                  }
                  placeholder="38"
                  className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-1.5 text-xs text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                />
              </div>
              {profile.gender === 'female' && (
                <div>
                  <label className="mb-1 block text-[11px] text-[#9EA8A1]">الأرداف (سم)</label>
                  <input
                    type="number"
                    min={60}
                    max={190}
                    value={profile.hipCm ?? ''}
                    onChange={(e) =>
                      onChangeProfile({ hipCm: e.target.value ? Number(e.target.value) : undefined })
                    }
                    placeholder="100"
                    className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-1.5 text-xs text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Medical Status */}
          <div className="space-y-2.5 border-t border-[#232B26] pt-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#F5F6F2]">الحالة الصحية</p>
              <button
                type="button"
                onClick={() =>
                  onChangeProfile({ hasMedicalCondition: !profile.hasMedicalCondition })
                }
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  profile.hasMedicalCondition
                    ? 'border border-amber-400/60 bg-amber-500/20 text-amber-200'
                    : 'bg-[#D4F542] text-[#0D100F]'
                }`}
              >
                {profile.hasMedicalCondition ? 'لدي مرض أو إصابة' : 'سليم بدون أمراض'}
              </button>
            </div>
            {profile.hasMedicalCondition && (
              <input
                type="text"
                maxLength={120}
                value={profile.medicalNotes ?? ''}
                onChange={(e) => onChangeProfile({ medicalNotes: e.target.value })}
                placeholder="ملاحظة صحية مختصرة (مثال: سكر، ضغط، غدة، ركبة)"
                className="w-full rounded-lg border border-amber-500/40 bg-[#0D100F] px-3 py-2 text-xs text-[#F5F6F2] outline-none focus:border-amber-400"
              />
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#232B26] pt-4">
            <p className="text-sm font-bold text-[#F5F6F2]">استخدام الكرياتين</p>
            <button
              type="button"
              onClick={() => onChangeProfile({ useCreatine: !profile.useCreatine })}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                profile.useCreatine
                  ? 'bg-[#D4F542] text-[#0D100F]'
                  : 'border border-[#2B352F] bg-[#0D100F] text-[#9EA8A1]'
              }`}
            >
              {profile.useCreatine ? 'مفعّل' : 'غير مفعّل'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-[#D4F542] px-5 py-3 text-sm font-extrabold text-[#0D100F] hover:bg-[#C3E530]"
            >
              تم — حفظ وإغلاق
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPlans();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2A352D] bg-[#0D100F] px-4 py-3 text-xs font-bold text-[#F5F6F2] hover:border-[#D4F542]"
            >
              <Crown className="h-4 w-4 text-[#D4F542]" />
              الباقات
            </button>
          </div>

          <div className="border-t border-[#232B26] pt-4">
            {confirmReset ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs">
                <span className="text-red-200">متأكد من إعادة ضبط كل بيانات الجسم؟</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetAllData();
                      onClose();
                    }}
                    className="rounded-lg bg-red-500 px-3 py-1.5 font-bold text-white"
                  >
                    نعم، أعد الضبط
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-[#2A352D] px-3 py-1.5 text-[#CBD3CD]"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#88938B] hover:text-red-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                إعادة إدخال بيانات الجسم من جديد
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
