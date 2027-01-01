import {
  Check,
  Cloud,
  Copy,
  Loader2,
  Moon,
  Printer,
  RefreshCw,
  Sun,
} from 'lucide-react';
import { useState } from 'react';
import { formatBytesArabic } from '../services/studyApi';
import {
  DIALECT_LABELS,
  EXAM_TRACK_LABELS,
  FOCUS_LABELS,
  LEVEL_LABELS,
  TARGET_LANG_LABELS,
  type QuizDifficulty,
  type QuizType,
  type StudyDialect,
  type StudyFocus,
  type StudyLevel,
  type StudyQuiz,
  type StudySession,
  type TargetLanguage,
} from '../types';
import { FlashcardsPanel } from './FlashcardsPanel';
import { ProseReader } from './ProseReader';
import { QuizPanel } from './QuizPanel';
import { TutorPanel } from './TutorPanel';

export type WorkspaceTab = 'explain' | 'translate' | 'summary' | 'flashcards' | 'tutor' | 'quiz';

interface StudyWorkspaceViewProps {
  session: StudySession | null;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  activeQuiz: StudyQuiz | null;
  onSelectQuiz: (quiz: StudyQuiz | null) => void;
  onGenerateQuiz: (params: {
    questionType: QuizType;
    difficulty: QuizDifficulty;
    dialect: StudyDialect;
    count: number;
    customFocus: string;
  }) => Promise<void>;
  onRecordQuizResult: (quizId: string, correct: number, total: number, pct: number) => void;
  onToggleCardMastered: (cardId: string) => void;
  onReanalyze: (next: {
    level: StudyLevel;
    dialect: StudyDialect;
    focus: StudyFocus;
    targetLanguage: TargetLanguage;
    customInstructions: string;
  }) => Promise<void>;
  isGeneratingQuiz: boolean;
  isReanalyzing: boolean;
  quizError: string | null;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isSignedIn: boolean;
  isSavingCloud: boolean;
  onSaveToCloud: () => void;
  onGoHome: () => void;
  passPct?: number;
}

const TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'explain', label: 'الشرح المبسط' },
  { id: 'translate', label: 'الترجمة' },
  { id: 'summary', label: 'الملخص والمصطلحات' },
  { id: 'flashcards', label: 'بطاقات المراجعة' },
  { id: 'tutor', label: 'اسأل المُدرس' },
  { id: 'quiz', label: 'اختبر نفسك' },
];

export function StudyWorkspaceView({
  session,
  activeTab,
  onTabChange,
  activeQuiz,
  onSelectQuiz,
  onGenerateQuiz,
  onRecordQuizResult,
  onToggleCardMastered,
  onReanalyze,
  isGeneratingQuiz,
  isReanalyzing,
  quizError,
  isDarkMode,
  onToggleDarkMode,
  isSignedIn,
  isSavingCloud,
  onSaveToCloud,
  onGoHome,
  passPct = 50,
}: StudyWorkspaceViewProps) {
  const [fontScale, setFontScale] = useState(1);
  const [copied, setCopied] = useState(false);
  const [showReconfigure, setShowReconfigure] = useState(false);
  const [reLevel, setReLevel] = useState<StudyLevel>(session?.level || 'highschool');
  const [reDialect, setReDialect] = useState<StudyDialect>(session?.dialect || 'egyptian');
  const [reFocus, setReFocus] = useState<StudyFocus>(session?.focus || 'explain');
  const [reLang, setReLang] = useState<TargetLanguage>(session?.targetLanguage || 'ar');
  const [reNote, setReNote] = useState('');

  if (!session) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F1F5F9]">
          لسه مفيش ملف مفتوح في مساحة المذاكرة
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
          ارفع ملف PDF أو صورة صفحة أو الصق نص المحاضرة من الصفحة الرئيسية وهنجهزلك الترجمة والشرح
          المبسط والأسئلة التفاعلية فورًا.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="mt-6 rounded-lg bg-[#0F5C6E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] cursor-pointer"
        >
          ارفع ملف جديد
        </button>
      </div>
    );
  }

  const handleCopyActiveText = async () => {
    const content =
      activeTab === 'translate'
        ? session.translation
        : activeTab === 'summary'
          ? [
              ...session.summaryPoints.map((p, i) => `${i + 1}. ${p}`),
              '',
              ...session.keyTerms.map((k) => `${k.term}: ${k.meaning}`),
            ].join('\n')
          : session.explanation;
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard denied gracefully
    }
  };

  const openReconfigure = () => {
    setReLevel(session.level);
    setReDialect(session.dialect);
    setReFocus(session.focus);
    setReLang(session.targetLanguage);
    setShowReconfigure((prev) => !prev);
  };

  const submitReconfigure = async () => {
    await onReanalyze({
      level: reLevel,
      dialect: reDialect,
      focus: reFocus,
      targetLanguage: reLang,
      customInstructions: reNote.trim(),
    });
    setShowReconfigure(false);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
      {/* Session Header */}
      <div className="flex flex-col gap-4 border-b border-[#E5E7EB] pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-[#232B36]">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#0F5C6E] dark:text-[#4BB5C9]">
            {session.subject || 'مادة دراسية'} · {LEVEL_LABELS[session.level]} ·{' '}
            {DIALECT_LABELS[session.dialect]}
            {session.examTrack ? ` · ${EXAM_TRACK_LABELS[session.examTrack]}` : ''}
          </p>
          <h1
            dir="auto"
            className="mt-1.5 text-start text-2xl font-extrabold leading-snug text-[#111827] sm:text-3xl dark:text-[#F1F5F9]"
          >
            {session.title}
          </h1>
          <p className="mt-1.5 text-xs text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
            {session.sourceName} · {formatBytesArabic(session.fileSizeBytes)} ·{' '}
            {session.flashcards.length} بطاقة · {session.quizzes.length} اختبار
          </p>
        </div>

        {/* Workspace utility controls */}
        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={openReconfigure}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] transition-colors hover:border-[#0F5C6E] cursor-pointer whitespace-nowrap shrink-0 dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#F1F5F9]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            غيّر أسلوب الشرح
          </button>

          <button
            type="button"
            disabled={isSavingCloud}
            onClick={onSaveToCloud}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] transition-colors hover:border-[#0F5C6E] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#F1F5F9]"
          >
            {isSavingCloud ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Cloud className="h-3.5 w-3.5 text-[#0F5C6E] dark:text-[#4BB5C9]" />
            )}
            {isSignedIn
              ? session.isCloudSaved
                ? 'محفوظ في حسابك'
                : 'حفظ في حسابك'
              : 'سجّل لحفظ الملف'}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={isDarkMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#374151] transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1]"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Inline Re-explain Drawer */}
      {showReconfigure && (
        <div className="mt-5 rounded-xl border border-[#0F5C6E]/30 bg-white p-5 dark:border-[#4BB5C9]/30 dark:bg-[#151A22] no-print">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
                المطلوب الأساسي
              </span>
              <select
                value={reFocus}
                onChange={(e) => setReFocus(e.target.value as StudyFocus)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
              >
                {(Object.keys(FOCUS_LABELS) as StudyFocus[]).map((k) => (
                  <option key={k} value={k}>
                    {FOCUS_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
                أسلوب الشرح
              </span>
              <select
                value={reDialect}
                onChange={(e) => setReDialect(e.target.value as StudyDialect)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
              >
                {(Object.keys(DIALECT_LABELS) as StudyDialect[]).map((k) => (
                  <option key={k} value={k}>
                    {DIALECT_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
                المستوى
              </span>
              <select
                value={reLevel}
                onChange={(e) => setReLevel(e.target.value as StudyLevel)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
              >
                {(Object.keys(LEVEL_LABELS) as StudyLevel[]).map((k) => (
                  <option key={k} value={k}>
                    {LEVEL_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
                لغة الترجمة
              </span>
              <select
                value={reLang}
                onChange={(e) => setReLang(e.target.value as TargetLanguage)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
              >
                {(Object.keys(TARGET_LANG_LABELS) as TargetLanguage[]).map((k) => (
                  <option key={k} value={k}>
                    {TARGET_LANG_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={reNote}
              onChange={(e) => setReNote(e.target.value)}
              placeholder="ملاحظة إضافية لإعادة الصياغة (مثال: بسّط الجزء الأخير أكتر)"
              className="flex-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReconfigure(false)}
                className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-medium text-[#5B6472] cursor-pointer dark:border-[#2B3544] dark:text-[#94A3B8]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={isReanalyzing}
                onClick={() => void submitReconfigure()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F5C6E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B4857] disabled:opacity-65 cursor-pointer whitespace-nowrap"
              >
                {isReanalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    جارٍ التحديث...
                  </>
                ) : (
                  'تحديث الشرح'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 no-print">
        <div
          role="tablist"
          aria-label="أدوات المذاكرة"
          className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EEF1F5] p-1 dark:bg-[#1C232E]"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer sm:text-sm ${
                  active
                    ? 'bg-white text-[#111827] shadow-xs dark:bg-[#0E1116] dark:text-[#F1F5F9]'
                    : 'text-[#5B6472] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {(activeTab === 'explain' || activeTab === 'translate' || activeTab === 'summary') && (
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white dark:border-[#2B3544] dark:bg-[#151A22]">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                className="px-2.5 py-1.5 text-xs font-semibold text-[#374151] hover:text-[#0F5C6E] cursor-pointer dark:text-[#CBD5E1]"
                title="تصغير الخط"
              >
                أ-
              </button>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(1.4, Number((s + 0.1).toFixed(2))))}
                className="border-r border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold text-[#374151] hover:text-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:text-[#CBD5E1]"
                title="تكبير الخط"
              >
                أ+
              </button>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyActiveText()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#374151] hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#0F766E]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'تم النسخ' : 'نسخ'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#374151] hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1]"
            >
              <Printer className="h-3.5 w-3.5" />
              طباعة
            </button>
          </div>
        )}
      </div>

      {/* Active Workspace Stage */}
      <div className="mt-6">
        {(activeTab === 'explain' || activeTab === 'translate') && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Primary Reading Sheet */}
            <article className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-9 lg:col-span-8 dark:border-[#232B36] dark:bg-[#151A22]">
              <h2 className="mb-5 text-xl font-bold text-[#111827] dark:text-[#F1F5F9]">
                {activeTab === 'explain'
                  ? `الشرح المبسط — ${DIALECT_LABELS[session.dialect]}`
                  : `الترجمة — ${TARGET_LANG_LABELS[session.targetLanguage]}`}
              </h2>
              <ProseReader
                text={activeTab === 'explain' ? session.explanation : session.translation}
                fontScale={fontScale}
                dir={
                  activeTab === 'translate'
                    ? session.targetLanguage === 'en'
                      ? 'ltr'
                      : session.targetLanguage === 'bilingual'
                        ? 'auto'
                        : 'rtl'
                    : 'auto'
                }
                emptyLabel="لم يتم توليد محتوى لهذا القسم — جرّب «غيّر أسلوب الشرح» بالأعلى."
              />
            </article>

            {/* Complementary Side Study Deck */}
            <aside className="space-y-6 lg:col-span-4 no-print">
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 dark:border-[#232B36] dark:bg-[#151A22]">
                <h3 className="text-sm font-bold text-[#111827] dark:text-[#F1F5F9]">
                  الخلاصة السريعة
                </h3>
                {session.summaryPoints.length > 0 ? (
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#374151] dark:text-[#CBD5E1]">
                    {session.summaryPoints.slice(0, 6).map((point, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="font-mono-num text-xs font-semibold text-[#0F5C6E] pt-1 dark:text-[#4BB5C9]">
                          {idx + 1}.
                        </span>
                        <span dir="auto" className="flex-1 text-start">
                          {point}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-[#5B6472] dark:text-[#94A3B8]">
                    لا توجد نقاط ملخصة بعد.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 dark:border-[#232B36] dark:bg-[#151A22]">
                <h3 className="text-sm font-bold text-[#111827] dark:text-[#F1F5F9]">
                  جاهز تختبر فهمك؟
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
                  افتح اختبار اختيار من متعدد وصح أو خطأ ومقالي معمول مباشرة من نفس الملف.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onTabChange('quiz')}
                    className="w-full rounded-lg bg-[#0F5C6E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] cursor-pointer"
                  >
                    ابدأ الأسئلة ({session.quizzes.length > 0 ? `${session.quizzes.length} اختبار جاهز` : 'توليد الآن'})
                  </button>
                  <button
                    type="button"
                    onClick={() => onTabChange('flashcards')}
                    className="w-full rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#374151] transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:text-[#CBD5E1]"
                  >
                    راجع بالبطاقات ({session.flashcards.length})
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#232B36] dark:bg-[#151A22]">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F1F5F9]">
                أهم النقاط للحفظ والمراجعة
              </h2>
              <ol
                className="mt-5 space-y-3.5 text-[#1F2937] dark:text-[#E2E8F0]"
                style={{ fontSize: `${Math.round(15.5 * fontScale)}px`, lineHeight: 1.85 }}
              >
                {session.summaryPoints.map((pt, i) => (
                  <li key={i} className="flex gap-3 border-b border-[#E5E7EB] pb-3 last:border-b-0 dark:border-[#232B36]">
                    <span className="font-mono-num text-sm font-semibold text-[#0F5C6E] pt-0.5 dark:text-[#4BB5C9]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span dir="auto" className="flex-1 text-start">
                      {pt}
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8 lg:col-span-5 dark:border-[#232B36] dark:bg-[#151A22]">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F1F5F9]">
                المصطلحات والتعريفات الأساسية
              </h2>
              {session.keyTerms.length > 0 ? (
                <dl className="mt-5 space-y-4">
                  {session.keyTerms.map((item, i) => (
                    <div
                      key={i}
                      className="border-b border-[#E5E7EB] pb-3.5 last:border-b-0 dark:border-[#232B36]"
                    >
                      <dt
                        dir="auto"
                        className="text-start text-sm font-bold text-[#0F5C6E] dark:text-[#4BB5C9]"
                      >
                        {item.term}
                      </dt>
                      <dd
                        dir="auto"
                        className="mt-1 text-start text-sm leading-relaxed text-[#374151] dark:text-[#CBD5E1]"
                      >
                        {item.meaning}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-sm text-[#5B6472] dark:text-[#94A3B8]">
                  لم يتم استخراج مصطلحات منفصلة لهذا الملف.
                </p>
              )}
            </section>
          </div>
        )}

        {activeTab === 'flashcards' && (
          <FlashcardsPanel
            cards={session.flashcards}
            masteredIds={session.masteredCardIds}
            onToggleMastered={onToggleCardMastered}
          />
        )}

        {activeTab === 'tutor' && <TutorPanel session={session} />}

        {activeTab === 'quiz' && (
          <QuizPanel
            session={session}
            activeQuiz={activeQuiz}
            onSelectQuiz={onSelectQuiz}
            onGenerateQuiz={onGenerateQuiz}
            onRecordResult={onRecordQuizResult}
            isGenerating={isGeneratingQuiz}
            errorMessage={quizError}
            passPct={passPct}
            defaultExamTrack={session.examTrack}
          />
        )}
      </div>
    </div>
  );
}
