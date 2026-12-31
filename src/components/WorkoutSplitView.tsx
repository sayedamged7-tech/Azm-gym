import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  buildWorkoutSplit,
  FITNESS_IMAGES,
  FOREARMS_TRICEPS_DAY,
  type DailyHabits,
  type UserProfile,
} from '../data/fitness';

interface WorkoutSplitViewProps {
  profile: UserProfile;
  habits: DailyHabits;
  onChangeDays: (days: 3 | 4 | 5 | 6) => void;
  onToggleExercise: (key: string) => void;
}

export function WorkoutSplitView({
  profile,
  habits,
  onChangeDays,
  onToggleExercise,
}: WorkoutSplitViewProps) {
  const days = useMemo(
    () => [...buildWorkoutSplit(profile.daysPerWeek), FOREARMS_TRICEPS_DAY],
    [profile.daysPerWeek]
  );
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  const safeIdx = Math.min(selectedDayIdx, days.length - 1);
  const activeDay = days[safeIdx];

  const completedCount = activeDay.exercises.filter(
    (ex) => habits.exercisesDone[`${activeDay.id}:${ex.id}`]
  ).length;
  const pct = Math.round((completedCount / Math.max(1, activeDay.exercises.length)) * 100);

  return (
    <div className="space-y-8">
      {/* Header Split */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#232B26] bg-[#151A17] p-6 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#D4F542]">خطة التمرين الأسبوعية</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#F5F6F2]">
              جدول جيم مصمم على عدد أيامك
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">
              اختر عدد الأيام التي تلتزم بها في الأسبوع (3 إلى 6 أيام)، وسيتم توليد تقسيمة تمرين
              متوازنة (جسم كامل / علوي وسفلي / بوش بول ليجز).
            </p>
          </div>

          <div className="mt-6 space-y-4 border-t border-[#232B26] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#A3ADA6]">عدد أيام التمرين أسبوعيًا</span>
              <div className="inline-flex rounded-lg bg-[#0D100F] p-1 border border-[#232B26]">
                {([3, 4, 5, 6] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      onChangeDays(d);
                      setSelectedDayIdx(0);
                    }}
                    className={`font-mono-num rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      profile.daysPerWeek === d
                        ? 'bg-[#D4F542] text-[#0D100F]'
                        : 'text-[#9EA8A1] hover:text-white'
                    }`}
                  >
                    {d} أيام
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[#A3ADA6]">تقدم تمرين اليوم</span>
                <span className="font-mono-num font-semibold text-[#D4F542]">
                  {completedCount} / {activeDay.exercises.length} ({pct}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0D100F]">
                <div
                  className="h-full bg-[#D4F542] transition-[width] duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17] lg:col-span-5">
          <div className="aspect-[4/3] w-full lg:h-full">
            <img
              src={FITNESS_IMAGES.strength}
              alt="أوزان حديد كيتل بيل وأربطة جلدية على أرضية جيم داكنة"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {days.map((day, idx) => (
          <button
            key={day.id}
            type="button"
            onClick={() => setSelectedDayIdx(idx)}
            className={`rounded-lg border px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              idx === safeIdx
                ? 'border-[#D4F542] bg-[#1C2416] text-[#D4F542]'
                : 'border-[#232B26] bg-[#151A17] text-[#A3ADA6] hover:border-[#3A473E] hover:text-white'
            }`}
          >
            {day.title}
          </button>
        ))}
      </div>

      {/* Exercise Table */}
      <section className="overflow-x-auto rounded-xl border border-[#232B26] bg-[#151A17]">
        <div className="border-b border-[#232B26] px-6 py-4">
          <h2 className="text-lg font-bold text-[#F5F6F2]">{activeDay.title}</h2>
          <p className="text-xs text-[#9EA8A1]">{activeDay.focus}</p>
        </div>

        <table className="w-full min-w-[600px] text-right text-sm">
          <thead className="border-b border-[#232B26] bg-[#0D100F] text-xs text-[#9EA8A1]">
            <tr>
              <th className="px-6 py-3 font-medium">حالة التمرين</th>
              <th className="px-4 py-3 font-medium">التمرين</th>
              <th className="px-4 py-3 font-medium">العضلة المستهدفة</th>
              <th className="px-4 py-3 font-medium">المجموعات × التكرارات</th>
              <th className="px-6 py-3 font-medium">الراحة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#232B26]">
            {activeDay.exercises.map((ex) => {
              const exKey = `${activeDay.id}:${ex.id}`;
              const isDone = Boolean(habits.exercisesDone[exKey]);
              return (
                <tr
                  key={exKey}
                  className={`transition-colors ${
                    isDone ? 'bg-[#182015]' : 'hover:bg-[#1A211D]'
                  }`}
                >
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onToggleExercise(exKey)}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                        isDone
                          ? 'border-[#D4F542] bg-[#D4F542] text-[#0D100F]'
                          : 'border-[#333F37] bg-[#0D100F] text-transparent hover:border-[#D4F542]'
                      }`}
                      aria-label={`تحديد تمرين ${ex.name} كمكتمل`}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </td>
                  <td
                    className={`px-4 py-4 font-semibold ${
                      isDone ? 'text-[#A3ADA6] line-through' : 'text-[#F5F6F2]'
                    }`}
                  >
                    {ex.name}
                  </td>
                  <td className="px-4 py-4 text-xs text-[#A3ADA6]">{ex.muscle}</td>
                  <td className="font-mono-num px-4 py-4 text-xs font-semibold text-[#D4F542]">
                    {ex.sets}
                  </td>
                  <td className="font-mono-num px-6 py-4 text-xs text-[#9EA8A1]">{ex.rest}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
