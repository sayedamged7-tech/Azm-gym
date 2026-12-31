import { Check, Droplets, Minus, Plus } from 'lucide-react';
import {
  FITNESS_IMAGES,
  type CalculatedPlan,
  type CreatineMode,
  type DailyHabits,
  type UserProfile,
} from '../data/fitness';

interface CreatineProtocolViewProps {
  profile: UserProfile;
  plan: CalculatedPlan;
  habits: DailyHabits;
  onChangeProfile: (patch: Partial<UserProfile>) => void;
  onToggleCreatineTaken: () => void;
  onUpdateWater: (delta: number) => void;
}

const CREATINE_FAQS = [
  {
    q: 'إيه أفضل نوع كرياتين أشتريه؟',
    a: 'الكرياتين مونوهيدرات الميكرونايزد (Creatine Monohydrate) هو الأفضل والأرخص والأكثر إثباتًا بالأبحاث العلمية. مش محتاج الأنواع الغالية ذات الإضافات.',
  },
  {
    q: 'هل لازم أعمل مرحلة تحميل (Loading)؟',
    a: 'مش إجباري. أخذ جرعة الثبات اليومية (3–5 جم يوميًا) يوصلك لنفس تشبع العضلات خلال 3 إلى 4 أسابيع، وبيكون ألطف على المعدة من التحميل.',
  },
  {
    q: 'إمتى أفضل وقت آخد فيه الكرياتين؟',
    a: 'الانتظام اليومي أهم من التوقيت، حتى في أيام الراحة. أخده بعد التمرين مباشرة أو مع وجبة فيها كارب وبروتين يسهّل امتصاصه قليلًا.',
  },
  {
    q: 'هل الكرياتين بيحبس مية أو يضر الكلى؟',
    a: 'بيسحب الماء داخل العضلة نفسها فيديها امتلاء وأداء أقوى (مش دهون). وآمن تمامًا للأشخاص الأصحاء مع شرب مياه كافية؛ لو عندك مشكلة صحية في الكلى استشر طبيبك أولًا.',
  },
];

export function CreatineProtocolView({
  profile,
  plan,
  habits,
  onChangeProfile,
  onToggleCreatineTaken,
  onUpdateWater,
}: CreatineProtocolViewProps) {
  const targetGlasses = Math.ceil((plan.waterLiters * 1000) / 250);
  const currentLiters = ((habits.waterGlasses * 250) / 1000).toFixed(2);
  const waterPct = Math.min(100, Math.round((habits.waterGlasses / Math.max(1, targetGlasses)) * 100));

  const activeDose =
    profile.creatineMode === 'loading' ? plan.creatineLoadingG : plan.creatineDailyG;

  return (
    <div className="space-y-8">
      {/* Split Header */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#D4F542]">بروتوكول الكرياتين والترطيب</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#F5F6F2]">
              جرعة الكرياتين الدقيقة حسب وزنك ({profile.currentWeightKg} كجم)
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">
              لو قررت تاخد كرياتين مونوهيدرات، الجدول ده بيحسبلك الجرعة المناسبة وكمية المية
              اللازمة يوميًا عشان ترفع أوزانك وأداءك بأمان.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#232B26] pt-5">
            <button
              type="button"
              onClick={() => onChangeProfile({ useCreatine: !profile.useCreatine })}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                profile.useCreatine
                  ? 'bg-[#D4F542] text-[#0D100F]'
                  : 'border border-[#2B352F] bg-[#0D100F] text-[#F5F6F2]'
              }`}
            >
              {profile.useCreatine ? 'أستخدم الكرياتين حاليًا' : 'فعّل استخدام الكرياتين'}
            </button>

            <div className="inline-flex rounded-lg border border-[#232B26] bg-[#0D100F] p-1">
              {(
                [
                  { key: 'maintenance', label: 'ثبات يومي (موصى به)' },
                  { key: 'loading', label: 'تحميل 5 أيام' },
                ] as Array<{ key: CreatineMode; label: string }>
              ).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => onChangeProfile({ creatineMode: m.key, useCreatine: true })}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    profile.creatineMode === m.key
                      ? 'bg-[#1F271B] text-[#D4F542]'
                      : 'text-[#9EA8A1] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17] lg:col-span-5">
          <div className="aspect-[4/3] w-full lg:h-full">
            <img
              src={FITNESS_IMAGES.creatine}
              alt="مكيال كرياتين مونوهيدرات نقي بجانب كوب ماء وعبوة داكنة"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Dose & Daily Hydration Trackers */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-[#232B26] bg-[#151A17] p-6">
          <div>
            <p className="text-xs text-[#9EA8A1]">
              {profile.creatineMode === 'loading'
                ? 'جرعة مرحلة التحميل (أول 5–7 أيام)'
                : 'جرعة الثبات اليومية (مستمرة)'}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-5xl font-semibold text-[#D4F542]">
                {activeDose}
              </span>
              <span className="text-base font-bold text-[#F5F6F2]">جرام / يوم</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#A3ADA6]">
              {profile.creatineMode === 'loading'
                ? `قسّم الجرعة إلى 4 مرات يوميًا (5 جم مع كل وجبة رئيسية) لمدة ${plan.creatineLoadingDays} أيام، وبعدها انزل لجرعة الثبات (${plan.creatineDailyG} جم يوميًا).`
                : `خذ مكيال واحد (${plan.creatineDailyG} جم) مذاب في كوب ماء كبير أو عصير طبيعي يوميًا في أي وقت، سواء يوم تمرين أو يوم راحة.`}
            </p>
          </div>

          <div className="mt-6 border-t border-[#232B26] pt-4">
            <button
              type="button"
              onClick={onToggleCreatineTaken}
              className={`flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition-colors ${
                habits.creatineTaken
                  ? 'bg-[#D4F542] text-[#0D100F]'
                  : 'border border-[#2B352F] bg-[#0D100F] text-[#F5F6F2] hover:border-[#D4F542]'
              }`}
            >
              <Check className="h-4 w-4" />
              {habits.creatineTaken ? 'تم أخذ جرعة اليوم' : 'تسجيل جرعة الكرياتين اليوم'}
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#232B26] bg-[#151A17] p-6">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#9EA8A1]">هدف الماء اليومي (مع {profile.useCreatine ? 'مكافأة الكرياتين' : 'وزنك'})</p>
              <Droplets className="h-4 w-4 text-[#D4F542]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-4xl font-semibold text-[#F5F6F2]">
                {currentLiters}
              </span>
              <span className="font-mono-num text-sm text-[#9EA8A1]">
                / {plan.waterLiters} لتر ({habits.waterGlasses} من {targetGlasses} كوب)
              </span>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#0D100F]">
              <div
                className="h-full bg-[#D4F542] transition-[width] duration-200"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#A3ADA6]">
              كل ضغطة بتضيف أو تنقص كوب ماء (250 مل). شرب الماء الكافي يقلل أي تقلصات أو ثقل في
              المعدة مع استخدام الكرياتين.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#232B26] pt-4">
            <button
              type="button"
              onClick={() => onUpdateWater(1)}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-[#D4F542] px-4 py-3 text-sm font-bold text-[#0D100F] hover:bg-[#C3E530]"
            >
              <Plus className="h-4 w-4" />
              إضافة كوب (250 مل)
            </button>
            <button
              type="button"
              onClick={() => onUpdateWater(-1)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#2B352F] bg-[#0D100F] px-4 py-3 text-sm font-semibold text-[#F5F6F2] hover:border-[#415147]"
            >
              <Minus className="h-4 w-4" />
              تقليل كوب
            </button>
          </div>
        </div>
      </section>

      {/* Evidence-based Egyptian Gym FAQs */}
      <section className="rounded-xl border border-[#232B26] bg-[#151A17] p-6">
        <h2 className="text-xl font-bold text-[#F5F6F2]">أهم الأسئلة عن الكرياتين</h2>
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {CREATINE_FAQS.map((faq) => (
            <div key={faq.q} className="border-t border-[#232B26] pt-4">
              <h3 className="text-sm font-bold text-[#F5F6F2]">{faq.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A3ADA6]">{faq.a}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 border-t border-[#232B26] pt-4 text-xs text-[#88938B]">
          تنبيه صحي: هذه الحسابات إرشادية للبالغين الأصحاء ولا تغني عن استشارة الطبيب أو أخصائي
          التغذية خاصة لمن يعانون من أمراض الكلى أو المزمنة.
        </p>
      </section>
    </div>
  );
}
