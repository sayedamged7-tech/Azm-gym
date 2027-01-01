import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  DIFFICULTY_LABELS,
  EXAM_TRACK_TO_QUIZ_TYPE,
  QUIZ_TYPE_LABELS,
  type ExamTrack,
  type QuizDifficulty,
  type QuizQuestion,
  type QuizType,
  type StudyDialect,
  type StudyQuiz,
  type StudySession,
} from '../types';

interface QuizPanelProps {
  session: StudySession;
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
  passPct?: number;
  defaultExamTrack?: ExamTrack;
}

const QUESTION_COUNTS = [5, 8, 12, 15, 20];

export function QuizPanel({
  session,
  activeQuiz,
  onSelectQuiz,
  onGenerateQuiz,
  onRecordResult,
  isGenerating,
  errorMessage,
  passPct = 50,
  defaultExamTrack,
}: QuizPanelProps) {
  const [questionType, setQuestionType] = useState<QuizType>(
    defaultExamTrack ? EXAM_TRACK_TO_QUIZ_TYPE[defaultExamTrack] : 'mixed'
  );
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
  const [count, setCount] = useState<number>(8);
  const [customFocus, setCustomFocus] = useState('');

  // Active exam state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [shortTexts, setShortTexts] = useState<Record<string, string>>({});
  const [revealedShort, setRevealedShort] = useState<Record<string, boolean>>({});
  const [shortSelfGrade, setShortSelfGrade] = useState<Record<string, 'right' | 'wrong'>>({});
  const [submitted, setSubmitted] = useState(false);
  const [retryIds, setRetryIds] = useState<string[] | null>(null);
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  const visibleQuestions: QuizQuestion[] = useMemo(() => {
    if (!activeQuiz) return [];
    if (!retryIds) return activeQuiz.questions;
    return activeQuiz.questions.filter((q) => retryIds.includes(q.id));
  }, [activeQuiz, retryIds]);

  const resetRunState = () => {
    setAnswers({});
    setShortTexts({});
    setRevealedShort({});
    setShortSelfGrade({});
    setSubmitted(false);
    setRetryIds(null);
  };

  const handleStartQuiz = (quiz: StudyQuiz | null) => {
    resetRunState();
    onSelectQuiz(quiz);
  };

  const handleCreate = async () => {
    setOfflineError(null);
    if (!isOnline) {
      setOfflineError(
        'توليد أسئلة جديدة يحتاج إنترنت — لكن تقدر تحل وتعيد كل الاختبارات السابقة المحفوظة أوفلاين.'
      );
      return;
    }
    resetRunState();
    await onGenerateQuiz({
      questionType,
      difficulty,
      dialect: session.dialect,
      count,
      customFocus: customFocus.trim(),
    });
  };

  const checkQuestionStatus = (q: QuizQuestion): 'right' | 'wrong' | 'unanswered' => {
    if (q.type === 'short') {
      if (shortSelfGrade[q.id]) return shortSelfGrade[q.id];
      return 'unanswered';
    }
    if (answers[q.id] === undefined) return 'unanswered';
    return answers[q.id] === q.correctIndex ? 'right' : 'wrong';
  };

  const answeredCount = visibleQuestions.filter((q) => checkQuestionStatus(q) !== 'unanswered').length;
  const correctCount = visibleQuestions.filter((q) => checkQuestionStatus(q) === 'right').length;
  const scorePct =
    visibleQuestions.length > 0 ? Math.round((correctCount / visibleQuestions.length) * 100) : 0;

  const wrongIds = visibleQuestions
    .filter((q) => checkQuestionStatus(q) !== 'right')
    .map((q) => q.id);

  const handleSubmitExam = () => {
    if (!activeQuiz) return;
    setSubmitted(true);
    if (!retryIds) {
      onRecordResult(activeQuiz.id, correctCount, visibleQuestions.length, scorePct);
    }
  };

  const handleRetryWrong = () => {
    if (wrongIds.length === 0) return;
    setRetryIds(wrongIds);
    setAnswers({});
    setShortTexts({});
    setRevealedShort({});
    setShortSelfGrade({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      {/* Generator Toolbar */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 dark:border-[#232B36] dark:bg-[#151A22] no-print">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E7EB] pb-3 dark:border-[#232B36]">
          <h3 className="text-base font-bold text-[#111827] dark:text-[#F1F5F9]">
            توليد اختبار جديد من الملف
          </h3>
          <span className="text-xs text-[#5B6472] dark:text-[#94A3B8]">
            {session.title}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
              نوع الأسئلة
            </span>
            <select
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value as QuizType)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            >
              {(Object.keys(QUIZ_TYPE_LABELS) as QuizType[]).map((k) => (
                <option key={k} value={k}>
                  {QUIZ_TYPE_LABELS[k]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
              مستوى الصعوبة
            </span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            >
              {(Object.keys(DIFFICULTY_LABELS) as QuizDifficulty[]).map((k) => (
                <option key={k} value={k}>
                  {DIFFICULTY_LABELS[k]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
              عدد الأسئلة
            </span>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] font-mono-num dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            >
              {QUESTION_COUNTS.map((n) => (
                <option key={n} value={n}>
                  {n} أسئلة
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
              تركيز إضافي (اختياري)
            </span>
            <input
              type="text"
              value={customFocus}
              onChange={(e) => setCustomFocus(e.target.value)}
              placeholder="مثال: أسئلة تعريفات فقط"
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            />
          </label>
        </div>

        {(offlineError || errorMessage) && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#991B1B] dark:border-[#7F1D1D] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{offlineError || errorMessage}</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {session.quizzes.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#5B6472] dark:text-[#94A3B8]">الاختبارات السابقة:</span>
              {session.quizzes.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleStartQuiz(q)}
                  className={`rounded-md border px-2.5 py-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeQuiz?.id === q.id
                      ? 'border-[#0F5C6E] bg-[#E8F3F5] text-[#0F5C6E] dark:border-[#4BB5C9] dark:bg-[#0F5C6E]/20 dark:text-[#4BB5C9]'
                      : 'border-[#E5E7EB] text-[#374151] hover:border-[#0F5C6E] dark:border-[#2B3544] dark:text-[#CBD5E1]'
                  }`}
                >
                  {q.title.slice(0, 26)} ({DIFFICULTY_LABELS[q.difficulty]})
                </button>
              ))}
            </div>
          ) : (
            <span className="text-xs text-[#5B6472] dark:text-[#94A3B8]">
              اختر المواصفات واضغط توليد الأسئلة للبدء.
            </span>
          )}

          <button
            type="button"
            disabled={isGenerating}
            onClick={() => void handleCreate()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F5C6E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] disabled:opacity-65 cursor-pointer whitespace-nowrap shrink-0"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جارٍ توليد الأسئلة...
              </>
            ) : (
              'توليد الأسئلة الآن'
            )}
          </button>
        </div>
      </div>

      {/* Active Quiz Player */}
      {!activeQuiz ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-12 text-center dark:border-[#232B36] dark:bg-[#151A22]">
          <p className="text-base font-bold text-[#111827] dark:text-[#F1F5F9]">
            مفيش اختبار مفتوح حاليًا
          </p>
          <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#94A3B8]">
            اضغط «توليد الأسئلة الآن» بالأعلى لإنشاء اختبار مخصص من الملف بالتصحيح الفوري والشرح.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Quiz Header & Progress */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4 dark:border-[#232B36]">
            <div>
              <h3 className="text-lg font-bold text-[#111827] dark:text-[#F1F5F9]">
                {activeQuiz.title}
                {retryIds ? ' — مراجعة الأخطاء' : ''}
              </h3>
              <p className="mt-1 text-xs text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
                {QUIZ_TYPE_LABELS[activeQuiz.questionType]} ·{' '}
                {DIFFICULTY_LABELS[activeQuiz.difficulty]} · {visibleQuestions.length} سؤال · تم
                حل {answeredCount} من {visibleQuestions.length}
              </p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:border-[#0F5C6E] cursor-pointer whitespace-nowrap shrink-0 dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1]"
              >
                <Printer className="h-3.5 w-3.5" />
                طباعة
              </button>
              <button
                type="button"
                onClick={resetRunState}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:border-[#0F5C6E] cursor-pointer whitespace-nowrap shrink-0 dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                إعادة الحل
              </button>
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {visibleQuestions.map((q, idx) => {
              const status = checkQuestionStatus(q);
              const showFeedback = submitted;

              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 dark:border-[#232B36] dark:bg-[#151A22]"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-xs font-medium text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
                      سؤال {idx + 1} من {visibleQuestions.length} ·{' '}
                      {q.type === 'mcq'
                        ? 'اختيار من متعدد'
                        : q.type === 'truefalse'
                          ? 'صح أو خطأ'
                          : 'مقالي قصير'}
                    </p>
                    {showFeedback && status === 'right' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        إجابة صحيحة
                      </span>
                    )}
                    {showFeedback && status === 'wrong' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] dark:text-[#F87171]">
                        <XCircle className="h-3.5 w-3.5" />
                        إجابة خاطئة
                      </span>
                    )}
                    {showFeedback && status === 'unanswered' && (
                      <span className="text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                        لم يُجب
                      </span>
                    )}
                  </div>

                  <h4
                    dir="auto"
                    className="mt-2.5 text-start text-[16px] font-bold leading-relaxed text-[#111827] dark:text-[#F1F5F9]"
                  >
                    {q.question}
                  </h4>

                  {q.type === 'short' ? (
                    <div className="mt-4 space-y-3">
                      <textarea
                        rows={3}
                        dir="auto"
                        value={shortTexts[q.id] || ''}
                        onChange={(e) =>
                          setShortTexts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="اكتب إجابتك هنا (بالإنجليزية للامتحان الإنجليزي) ثم اعرض الإجابة النموذجية..."
                        className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-start text-sm leading-relaxed text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                      />
                      <div className="flex flex-wrap items-center gap-2 no-print">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedShort((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                          }
                          className="rounded-lg border border-[#0F5C6E] px-3.5 py-1.5 text-xs font-semibold text-[#0F5C6E] transition-colors hover:bg-[#E8F3F5] cursor-pointer dark:border-[#4BB5C9] dark:text-[#4BB5C9] dark:hover:bg-[#0F5C6E]/20"
                        >
                          {revealedShort[q.id] ? 'إخفاء الإجابة النموذجية' : 'عرض الإجابة النموذجية'}
                        </button>
                        {(revealedShort[q.id] || submitted) && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setShortSelfGrade((prev) => ({ ...prev, [q.id]: 'right' }))
                              }
                              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                shortSelfGrade[q.id] === 'right'
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-[#E5E7EB] text-[#0F766E] hover:bg-[#F0FDFA] dark:border-[#2B3544] dark:text-[#2DD4BF]'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              إجابتي صح
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setShortSelfGrade((prev) => ({ ...prev, [q.id]: 'wrong' }))
                              }
                              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                shortSelfGrade[q.id] === 'wrong'
                                  ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                                  : 'border-[#E5E7EB] text-[#B91C1C] hover:bg-[#FEF2F2] dark:border-[#2B3544] dark:text-[#F87171]'
                              }`}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              تحتاج مراجعة
                            </button>
                          </>
                        )}
                      </div>
                      {(revealedShort[q.id] || submitted) && (
                        <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#1F2937] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#E2E8F0]">
                          <p className="font-semibold text-[#0F5C6E] dark:text-[#4BB5C9]">
                            الإجابة النموذجية:
                          </p>
                          <p dir="auto" className="mt-1 text-start">
                            {q.modelAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = answers[q.id] === optIdx;
                        const isCorrectOpt = optIdx === q.correctIndex;

                        let optClass =
                          'border-[#E5E7EB] bg-[#F8FAFC] text-[#1F2937] hover:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#E2E8F0] dark:hover:border-[#4BB5C9]';

                        if (showFeedback) {
                          if (isCorrectOpt) {
                            optClass =
                              'border-[#0F766E] bg-[#F0FDFA] text-[#115E59] font-semibold dark:border-[#2DD4BF] dark:bg-[#0F766E]/25 dark:text-[#CCFBF1]';
                          } else if (selected && !isCorrectOpt) {
                            optClass =
                              'border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B] dark:border-[#F87171] dark:bg-[#7F1D1D]/30 dark:text-[#FECACA]';
                          }
                        } else if (selected) {
                          optClass =
                            'border-[#0F5C6E] bg-[#E8F3F5] text-[#0B4857] font-semibold dark:border-[#4BB5C9] dark:bg-[#0F5C6E]/25 dark:text-[#E0F2FE]';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`flex min-h-[44px] items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-start text-sm transition-colors ${optClass} ${
                              submitted ? 'cursor-default' : 'cursor-pointer'
                            }`}
                          >
                            <span dir="auto" className="flex-1 text-start">
                              {opt}
                            </span>
                            {showFeedback && isCorrectOpt && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                            )}
                            {showFeedback && selected && !isCorrectOpt && (
                              <XCircle className="h-4 w-4 shrink-0 text-[#B91C1C] dark:text-[#F87171]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {showFeedback && q.explanation && (
                    <div className="mt-4 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 text-sm leading-relaxed text-[#374151] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#CBD5E1]">
                      <span className="font-semibold text-[#111827] dark:text-[#F1F5F9]">
                        التفسير:{' '}
                      </span>
                      <span dir="auto" className="whitespace-pre-line">
                        {q.explanation}
                      </span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Submit / Score Summary Bar */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 dark:border-[#232B36] dark:bg-[#151A22] no-print">
            {!submitted ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
                  أجبت على {answeredCount} من أصل {visibleQuestions.length} سؤال
                </p>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F5C6E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] cursor-pointer"
                >
                  تصحيح الاختبار وعرض النتيجة
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
                    نتيجتك في هذا الاختبار
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#111827] font-mono-num dark:text-[#F1F5F9]">
                    {scorePct}% · {correctCount} / {visibleQuestions.length} صح
                  </p>
                  <p className="mt-1 text-xs font-semibold font-mono-num text-[#0F5C6E] dark:text-[#4BB5C9]">
                    {scorePct >= passPct
                      ? `ناجح حسب حسابك (أعلى من ${passPct}% بـ +${scorePct - passPct}%)`
                      : `فاضلك ${passPct - scorePct}% عشان توصل لحد النجاح (${passPct}%)`}
                  </p>
                  <p className="mt-1 text-sm text-[#5B6472] dark:text-[#94A3B8]">
                    {scorePct >= 85
                      ? 'ممتاز جدًا — مستوعب الدرس كويس وواثق من المعلومة.'
                      : scorePct >= 60
                        ? 'شغل كويس — راجع الأسئلة اللي غلطت فيها وهتتقنها تمامًا.'
                        : 'بداية كويسة — ارجع للشرح المبسط ثم جرّب تحل تاني.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {wrongIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRetryWrong}
                      className="rounded-lg border border-[#0F5C6E] px-4 py-2.5 text-sm font-semibold text-[#0F5C6E] transition-colors hover:bg-[#E8F3F5] cursor-pointer dark:border-[#4BB5C9] dark:text-[#4BB5C9] dark:hover:bg-[#0F5C6E]/20"
                    >
                      حل الأخطاء فقط ({wrongIds.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetRunState}
                    className="rounded-lg bg-[#0F5C6E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] cursor-pointer"
                  >
                    إعادة الاختبار كاملًا
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
