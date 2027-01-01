import { AlertCircle, ArrowLeft, BookOpen, GraduationCap, Phone, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { StudentProfile } from '../types';

const HERO_IMAGE_PATH = '/src/assets/images/hero_study_desk_1798795385509.jpg';

interface StudentOnboardingProps {
  initialProfile?: StudentProfile | null;
  onComplete: (profile: StudentProfile) => void;
  submitLabel?: string;
}

export function StudentOnboarding({
  initialProfile,
  onComplete,
  submitLabel = 'ادخل وابدأ المذاكرة',
}: StudentOnboardingProps) {
  const [name, setName] = useState(initialProfile?.name || '');
  const [faculty, setFaculty] = useState(initialProfile?.faculty || '');
  const [university, setUniversity] = useState(initialProfile?.university || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanFaculty = faculty.trim();
    const cleanUniversity = university.trim();
    const cleanPhone = phone.replace(/[^0-9+\-\s()]/g, '').trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setError('من فضلك اكتب اسمك كامل أو الأول والثاني.');
      return;
    }
    if (cleanFaculty.length < 2) {
      setError('اكتب اسم كليتك (أو مرحلتك الدراسية).');
      return;
    }
    if (cleanUniversity.length < 2) {
      setError('اكتب اسم جامعتك (أو مدرستك).');
      return;
    }
    if (digitsOnly.length < 8 || digitsOnly.length > 15) {
      setError('اكتب رقم تليفون صحيح (مثال: 01012345678).');
      return;
    }

    onComplete({
      name: cleanName.slice(0, 80),
      faculty: cleanFaculty.slice(0, 120),
      university: cleanUniversity.slice(0, 120),
      phone: cleanPhone.slice(0, 24),
      savedAtMs: Date.now(),
    });
  };

  return (
    <div
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-5 py-10 text-[#111827] sm:px-8 dark:bg-[#0E1116] dark:text-[#F1F5F9]"
    >
      <div className="grid w-full max-w-[1060px] grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white lg:grid-cols-12 dark:border-[#232B36] dark:bg-[#151A22]">
        {/* Right Column (Start in RTL): Clean Student Entry Form */}
        <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
          <div>
            <p
              className="text-2xl font-extrabold tracking-tight text-[#0F5C6E] dark:text-[#4BB5C9]"
              style={{ fontFamily: "'Cairo', 'IBM Plex Sans Arabic', sans-serif" }}
            >
              مُذاكِر
            </p>
            <h1 className="mt-4 text-[clamp(1.75rem,3vw,2.35rem)] font-extrabold leading-[1.25] text-[#111827] dark:text-[#F1F5F9]">
              أهلًا بيك، جهّز مساحتك الخاصة في ثواني
            </h1>
            <p className="mt-2.5 max-w-[50ch] text-sm leading-[1.8] text-[#5B6472] dark:text-[#94A3B8]">
              دخل بياناتك الأساسية عشان نخصصلك تجربة المذاكرة ليلة الامتحان، حساب درجات النجاح،
              والأسئلة المناسبة لكلية وطريقتك.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                  <User className="h-3.5 w-3.5 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                  الاسم
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أحمد محمد"
                  autoComplete="name"
                  className="w-full min-h-[44px] rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#111827] outline-none transition-colors focus:border-[#0F5C6E] focus:bg-white dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9] dark:focus:bg-[#0E1116]"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                    <GraduationCap className="h-3.5 w-3.5 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                    الكلية
                  </span>
                  <input
                    type="text"
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    placeholder="مثال: هندسة / تجارة / طب"
                    className="w-full min-h-[44px] rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#111827] outline-none transition-colors focus:border-[#0F5C6E] focus:bg-white dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                    <BookOpen className="h-3.5 w-3.5 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                    الجامعة
                  </span>
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="مثال: جامعة القاهرة"
                    className="w-full min-h-[44px] rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#111827] outline-none transition-colors focus:border-[#0F5C6E] focus:bg-white dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                  <Phone className="h-3.5 w-3.5 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                  رقم التليفون
                </span>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  autoComplete="tel"
                  className="w-full min-h-[44px] rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5 text-right font-mono-num text-sm text-[#111827] outline-none transition-colors focus:border-[#0F5C6E] focus:bg-white dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                />
              </label>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B] dark:border-[#7F1D1D] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F5C6E] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0B4857] cursor-pointer"
              >
                {submitLabel}
                <ArrowLeft className="h-4 w-4" />
              </button>
            </form>
          </div>

          <p className="mt-6 text-xs text-[#5B6472] dark:text-[#94A3B8]">
            بياناتك خاصة بك فقط ومحفوظة لتخصيص مساحتك وحساباتك داخل مُذاكِر.
          </p>
        </div>

        {/* Left Column (End in RTL): Editorial Image with subtle scrim */}
        <div className="relative hidden min-h-[420px] bg-[#E8EEF2] lg:col-span-5 lg:block dark:bg-[#1C232E]">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="مكتب مذاكرة هادئ مع محاضرات مطبوعة وإضاءة نهارية"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#0F5C6E] to-[#0B3B47] p-8 text-white">
              <p className="text-lg font-bold">مُذاكِر</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-xs font-medium text-white/80">
              الريتين · MCQ · T / F · حاسبة النجاح
            </p>
            <p
              className="mt-2 text-xl font-bold leading-snug"
              style={{ fontFamily: "'Cairo', 'IBM Plex Sans Arabic', sans-serif" }}
            >
              حتى لو ليلة الامتحان ولسه مبدأتش مذاكرة، ارفع الـ PDF وهنلملك المادة خطوة بخطوة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
