import { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  LogOut,
  SlidersHorizontal,
  User,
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
} from '../data/fitness';

interface AccountSettingsModalProps {
  userEmail: string;
  emailVerified: boolean;
  profile: UserProfile;
  plan: CalculatedPlan;
  initialSection?: 'account' | 'body';
  onChangeProfile: (patch: Partial<UserProfile>) => void;
  onSaveBodyProfile: () => Promise<void>;
  onLogout: () => void;
  onOpenPlans: () => void;
  onClose: () => void;
}

export function AccountSettingsModal({
  userEmail,
  emailVerified,
  profile,
  plan,
  initialSection = 'account',
  onChangeProfile,
  onSaveBodyProfile,
  onLogout,
  onOpenPlans,
  onClose,
}: AccountSettingsModalProps) {
  const [section, setSection] = useState<'account' | 'body'>(initialSection);
  const [saving, setSaving] = useState(false);

  const handleSaveAndClose = async () => {
    setSaving(true);
    try {
      await onSaveBodyProfile();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الحساب وبيانات الجسم"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#2B372E] bg-[#151A17] text-[#F5F6F2] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#232B26] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4F542] text-sm font-extrabold text-[#0D100F]">
              {(profile.name || 'ع').slice(0, 1)}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#F5F6F2]">{profile.name}</h2>
              <p className="font-mono-num text-xs text-[#9EA8A1]" dir="ltr">
                {userEmail}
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

        {/* Sub Tabs */}
        <div className="grid grid-cols-2 border-b border-[#232B26] bg-[#101412] p-1.5">
          <button
            type="button"
            onClick={() => setSection('account')}
            className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-extrabold transition-colors ${
              section === 'account'
                ? 'bg-[#D4F542] text-[#0D100F]'
                : 'text-[#9EA8A1] hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            حسابي
          </button>
          <button
            type="button"
            onClick={() => setSection('body')}
            className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-extrabold transition-colors ${
              section === 'body'
                ? 'bg-[#D4F542] text-[#0D100F]'
                : 'text-[#9EA8A1] hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            تعديل بيانات الجسم
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {section === 'account' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#232B26] bg-[#0D100F] p-4 text-xs">
                <div>
                  <p className="text-[#88938B]">اسم اللاعب</p>
                  <p className="mt-1 font-bold text-[#F5F6F2]">{profile.name}</p>
                </div>
                <div>
                  <p className="text-[#88938B]">حالة البريد الإلكتروني</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-bold text-[#D4F542]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {emailVerified ? 'مفعّل' : 'غير مفعّل'}
                  </p>
                </div>
                <div>
                  <p className="text-[#88938B]">الطول / الوزن الحالي</p>
                  <p className="font-mono-num mt-1 font-bold text-[#F5F6F2]">
                    {profile.heightCm} سم · {profile.currentWeightKg} كجم
                  </p>
                </div>
                <div>
                  <p className="text-[#88938B]">السعرات اليومية المستهدفة</p>
                  <p className="font-mono-num mt-1 font-bold text-[#D4F542]">
                    {plan.targetCalories.toLocaleString('en-US')} سعرة
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSection('body')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A352D] bg-[#0D100F] px-4 py-3 text-xs font-bold text-[#F5F6F2] hover:border-[#D4F542]"
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#D4F542]" />
                  تعديل بيانات الجسم والهدف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPlans();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A352D] bg-[#0D100F] px-4 py-3 text-xs font-bold text-[#F5F6F2] hover:border-[#D4F542]"
                >
                  <Crown className="h-4 w-4 text-[#D4F542]" />
                  الباقات والاشتراكات
                </button>
              </div>

              <div className="border-t border-[#232B26] pt-4">
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs font-bold text-red-300 transition-colors hover:bg-red-500/20"
                >
                  <LogOut className="h-4 w-4" />
                  تسجيل الخروج من الحساب
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-xs text-[#9EA8A1]">
                بيانات جسمك مخفية من الواجهة الرئيسية ومخزنة بشكل خاص لحسابك فقط في Firestore.
              </p>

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

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveAndClose}
                className="w-full rounded-xl bg-[#D4F542] px-5 py-3 text-sm font-extrabold text-[#0D100F] hover:bg-[#C3E530] disabled:opacity-60"
              >
                {saving ? 'جاري الحفظ في Firestore...' : 'حفظ التعديلات في حسابي'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
