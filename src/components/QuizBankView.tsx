import type {
  PassCalculatorState,
  QuizDifficulty,
  QuizType,
  StudyDialect,
  StudyQuiz,
  StudySession,
} from '../types';
import { PassCalculatorCard } from './PassCalculatorCard';
import { QuizPanel } from './QuizPanel';

interface QuizBankViewProps {
  sessions: StudySession[];
  activeSession: StudySession | null;
  onSelectSession: (session: StudySession) => void;
  activeQuiz: StudyQuiz | null;
  onSelectQuiz: (quiz: StudyQuiz | null) => void;
  onGenerateQuiz: (params: {
    questionType: QuizType;
    difficulty: QuizDifficulty;
    dialect: StudyDialect;
    count: number;
    customFocus: string;
  }) => Promise<void>;
  onRecordResult: (quizId: string, correct: number, total: number, pct: number) => void;
  isGenerating: boolean;
  errorMessage: string | null;
  onGoUpload: () => void;
  passCalc: PassCalculatorState;
  onPassCalcChange: (next: PassCalculatorState) => void;
}

export function QuizBankView({
  sessions,
  activeSession,
  onSelectSession,
  activeQuiz,
  onSelectQuiz,
  onGenerateQuiz,
  onRecordResult,
  isGenerating,
  errorMessage,
  onGoUpload,
  passCalc,
  onPassCalcChange,
}: QuizBankViewProps) {
  if (sessions.length === 0 || !activeSession) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F1F5F9]">
          بنك الأسئلة جاهز لأول ملف
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
          ارفع ملف PDF أو الصق نص المحاضرة الأول وبعدها هتقدر تولّد اختبارات لا نهائية بمستويات
          صعوبة مختلفة (سهل · متوسط · صعب) مع التصحيح الفوري والشرح.
        </p>
        <button
          type="button"
          onClick={onGoUpload}
          className="mt-6 rounded-lg bg-[#0F5C6E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B4857] cursor-pointer"
        >
          ارفع ملف جديد
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E5E7EB] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-[#232B36]">
        <div>
          <p className="text-xs font-medium text-[#0F5C6E] dark:text-[#4BB5C9]">
            بنك الأسئلة والتدريب
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-[#111827] sm:text-3xl dark:text-[#F1F5F9]">
            اختبر نفسك قبل الامتحان
          </h1>
        </div>

        <label className="block w-full sm:w-80 no-print">
          <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
            اختر الملف الدراسي
          </span>
          <select
            value={activeSession.id}
            onChange={(e) => {
              const found = sessions.find((s) => s.id === e.target.value);
              if (found) onSelectSession(found);
            }}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#F1F5F9]"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-6 no-print">
        <PassCalculatorCard value={passCalc} onChange={onPassCalcChange} compact />
      </div>

      <QuizPanel
        session={activeSession}
        activeQuiz={activeQuiz}
        onSelectQuiz={onSelectQuiz}
        onGenerateQuiz={onGenerateQuiz}
        onRecordResult={onRecordResult}
        isGenerating={isGenerating}
        errorMessage={errorMessage}
        passPct={Math.round((passCalc.passMarks / Math.max(10, passCalc.totalMarks)) * 100)}
        defaultExamTrack={activeSession.examTrack}
      />
    </div>
  );
}
