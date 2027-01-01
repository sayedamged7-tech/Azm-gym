import { CheckCircle2, TrendingUp } from 'lucide-react';
import type { PassCalculatorState } from '../types';

interface PassCalculatorCardProps {
  value: PassCalculatorState;
  onChange: (next: PassCalculatorState) => void;
  compact?: boolean;
}

export function PassCalculatorCard({
  value,
  onChange,
  compact = false,
}: PassCalculatorCardProps) {
  const total = Math.max(10, Number(value.totalMarks) || 100);
  const passMarks = Math.max(1, Math.min(total, Number(value.passMarks) || 0));
  const current = Math.max(0, Math.min(total, Number(value.currentMarks) || 0));

  const remainingToPass = Math.max(0, Number((passMarks - current).toFixed(1)));
  const alreadyPassed = current >= passMarks;
  const excessMarks = Number((current - passMarks).toFixed(1));
  const remainingPossible = Math.max(0, Number((total - current).toFixed(1)));
  const passPct = Math.round((passMarks / total) * 100);
  const currentPct = Math.min(100, Math.round((current / total) * 100));
  const neededPctOfRemaining =
    remainingPossible > 0 ? Math.min(100, Math.round((remainingToPass / remainingPossible) * 100)) : 0;

  const setPresetPassPct = (pct: number) => {
    onChange({
      ...value,
      passMarks: Math.round((total * pct) / 100),
    });
  };

  return (
    <section
      aria-label="حاسبة درجة النجاح"
      className={`rounded-xl border border-[#E5E7EB] bg-white dark:border-[#232B36] dark:bg-[#151A22] ${
        compact ? 'p-5' : 'p-6 sm:p-7'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E5E7EB] pb-4 dark:border-[#232B36]">
        <div>
          <h2
            className="text-lg font-bold text-[#111827] dark:text-[#F1F5F9]"
            style={{ fontFamily: "'Cairo', 'IBM Plex Sans Arabic', sans-serif" }}
          >
            حاسبة النجاح — فاضلك قد إيه عشان تنجح؟
          </h2>
          <p className="mt-1 text-xs text-[#5B6472] dark:text-[#94A3B8]">
            اكتب مجموع المادة، النجاح من كام، والدرجة اللي معاك حاليًا وهنحسبلك الباقي فورًا.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[#5B6472] dark:text-[#94A3B8]">نجاح سريع:</span>
          {[50, 60, 65].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setPresetPassPct(pct)}
              className={`rounded-md border px-2.5 py-1 font-mono-num font-semibold transition-colors cursor-pointer ${
                passPct === pct
                  ? 'border-[#0F5C6E] bg-[#E8F3F5] text-[#0F5C6E] dark:border-[#4BB5C9] dark:bg-[#0F5C6E]/20 dark:text-[#4BB5C9]'
                  : 'border-[#E5E7EB] text-[#374151] hover:border-[#0F5C6E] dark:border-[#2B3544] dark:text-[#CBD5E1]'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Inputs */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:col-span-7">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
              المجموع الكلي للمادة
            </span>
            <input
              type="number"
              min={10}
              max={1000}
              value={value.totalMarks}
              onChange={(e) =>
                onChange({ ...value, totalMarks: Number(e.target.value) || 100 })
              }
              className="w-full min-h-[42px] rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 font-mono-num text-sm font-semibold text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
              النجاح من كام؟ ({passPct}%)
            </span>
            <input
              type="number"
              min={1}
              max={total}
              value={value.passMarks}
              onChange={(e) =>
                onChange({ ...value, passMarks: Number(e.target.value) || 0 })
              }
              className="w-full min-h-[42px] rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 font-mono-num text-sm font-semibold text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
              معاك كام حاليًا؟ (أعمال سنة)
            </span>
            <input
              type="number"
              min={0}
              max={total}
              value={value.currentMarks}
              onChange={(e) =>
                onChange({ ...value, currentMarks: Number(e.target.value) || 0 })
              }
              className="w-full min-h-[42px] rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 font-mono-num text-sm font-semibold text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            />
          </label>
        </div>

        {/* Result Readout */}
        <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 lg:col-span-5 dark:border-[#2B3544] dark:bg-[#0E1116]">
          {alreadyPassed ? (
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
              <div>
                <p className="text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                  ممتاز — عدّيت درجة النجاح بالفعل
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#374151] font-mono-num dark:text-[#CBD5E1]">
                  معاك {current} من {total} (أعلى من النجاح بـ +{excessMarks} درجة). ركز دلوقتي على
                  رفع التقدير!
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-[#0F5C6E] dark:text-[#4BB5C9]" />
              <div>
                <p className="text-base font-extrabold text-[#111827] font-mono-num dark:text-[#F1F5F9]">
                  فاضلك {remainingToPass} درجة عشان تنجح
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
                  النجاح من {passMarks} من أصل {total} · محتاج تجيب تقريبًا{' '}
                  {neededPctOfRemaining}% من باقي درجات الامتحان ({remainingPossible} درجة متبقية).
                </p>
              </div>
            </div>
          )}

          {/* Clean progress track with pass marker */}
          <div className="mt-4">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-[#232B36]">
              <div
                className={`h-full transition-all duration-200 ${
                  alreadyPassed ? 'bg-[#0F766E] dark:bg-[#2DD4BF]' : 'bg-[#0F5C6E] dark:bg-[#4BB5C9]'
                }`}
                style={{ width: `${currentPct}%` }}
              />
              <div
                title={`حد النجاح (${passPct}%)`}
                className="absolute inset-y-0 w-[2px] bg-[#111827] dark:bg-white"
                style={{ right: `${passPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
              <span>حاليًا: {currentPct}%</span>
              <span>حد النجاح: {passPct}% ({passMarks} درجة)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
