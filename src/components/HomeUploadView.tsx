import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  FileText,
  Image as ImageIcon,
  Loader2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { fileToBase64, formatBytesArabic } from '../services/studyApi';
import {
  DIALECT_LABELS,
  EXAM_TRACK_DESCRIPTIONS,
  EXAM_TRACK_LABELS,
  FOCUS_LABELS,
  LEVEL_LABELS,
  TARGET_LANG_LABELS,
  type ExamTrack,
  type PassCalculatorState,
  type PendingSource,
  type StudentProfile,
  type StudyDialect,
  type StudyFocus,
  type StudyLevel,
  type StudyPreferences,
  type StudySession,
  type TargetLanguage,
} from '../types';
import { PassCalculatorCard } from './PassCalculatorCard';

const HERO_IMAGE_PATH = '/src/assets/images/hero_study_desk_1798795385509.jpg';
const MAX_FILE_BYTES = 15 * 1024 * 1024;

interface HomeUploadViewProps {
  studentProfile: StudentProfile | null;
  preferences: StudyPreferences;
  onPreferencesChange: (next: StudyPreferences) => void;
  passCalc: PassCalculatorState;
  onPassCalcChange: (next: PassCalculatorState) => void;
  onAnalyze: (source: PendingSource, generateQuizAfter: boolean) => Promise<void>;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  recentSessions: StudySession[];
  onOpenSession: (session: StudySession) => void;
}

type InputTab = 'file' | 'text';

const TRACK_KEYS: ExamTrack[] = ['written', 'mcq', 'truefalse', 'mixed'];

export function HomeUploadView({
  studentProfile,
  preferences,
  onPreferencesChange,
  passCalc,
  onPassCalcChange,
  onAnalyze,
  isAnalyzing,
  errorMessage,
  onClearError,
  recentSessions,
  onOpenSession,
}: HomeUploadViewProps) {
  const [inputTab, setInputTab] = useState<InputTab>('file');
  const [isDragging, setIsDragging] = useState(false);
  const [pendingFile, setPendingFile] = useState<PendingSource | null>(null);
  const [rawText, setRawText] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [generateQuizAfter, setGenerateQuizAfter] = useState(true);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (!isAnalyzing) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isAnalyzing]);

  const firstName = studentProfile?.name.split(' ')[0] || '';

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setLocalError(null);
    onClearError();

    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isImg = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);

    if (!isPdf && !isImg) {
      setLocalError('اختار ملف PDF أو صورة واضحة للصفحة (PNG / JPG / WebP).');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setLocalError('حجم الملف أكبر من الحد المسموح (15 ميجابايت). جرّب تقسيمه أو ضغطه.');
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setPendingFile({
        sourceType: isPdf ? 'pdf' : 'image',
        fileName: file.name,
        mimeType: isPdf ? 'application/pdf' : file.type,
        fileBase64: base64,
        fileSizeBytes: file.size,
      });
    } catch {
      setLocalError('تعذّرت قراءة الملف — جرّب اختياره مرة أخرى.');
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFileSelected(file);
  };

  const handleSubmit = async () => {
    setLocalError(null);
    onClearError();

    if (!isOnline) {
      setLocalError(
        'تحليل ملف جديد بالذكاء الاصطناعي يحتاج إنترنت. ملفاتك المحفوظة بالأسفل وحاسبة النجاح شغالين أوفلاين بالكامل.'
      );
      return;
    }

    if (inputTab === 'file') {
      if (!pendingFile) {
        setLocalError('ارفع ملف PDF أو صورة للمذاكرة الأول، أو بدّل لتبويب «لصق نص».');
        return;
      }
      await onAnalyze(pendingFile, generateQuizAfter);
      return;
    }

    const cleaned = rawText.trim();
    if (cleaned.length < 20) {
      setLocalError('اكتب أو الصق جزء من المحاضرة (على الأقل سطر واضح) عشان أبدأ الشرح.');
      return;
    }
    await onAnalyze(
      {
        sourceType: 'text',
        fileName: textTitle.trim() || 'ملخص محاضرة مكتوب',
        mimeType: 'text/plain',
        rawText: cleaned,
        fileSizeBytes: new Blob([cleaned]).size,
      },
      generateQuizAfter
    );
  };

  const activeError = localError || errorMessage;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-9 sm:px-8 lg:py-11">
      {/* Main 2-column Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Right Column (Start in RTL) */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            {studentProfile ? (
              <p className="text-xs font-medium text-[#0F5C6E] dark:text-[#4BB5C9]">
                أهلًا يا {firstName} · {studentProfile.faculty} · {studentProfile.university}
              </p>
            ) : (
              <p className="text-xs font-medium text-[#0F5C6E] dark:text-[#4BB5C9]">
                ترجمة · شرح مبسط · بطاقات مراجعة · أسئلة تفاعلية
              </p>
            )}

            <h1 className="mt-2.5 text-[clamp(1.9rem,3.4vw,2.75rem)] font-extrabold leading-[1.22] tracking-tight text-[#111827] dark:text-[#F1F5F9]">
              محتاج تركز على الريتين ولا MCQ أو T / F في ليلة الامتحان؟
            </h1>
            <p className="mt-2.5 max-w-[60ch] text-[15px] leading-[1.8] text-[#5B6472] dark:text-[#94A3B8]">
              حتى لو لسه مش مذاكر وداخل تلم المادة دلوقتي، ارفع ملف الـ PDF وهنظبطلك الترجمة والشرح
              والأسئلة على نوع الامتحان اللي داخل عليه بالظبط.
            </p>

            {/* Upload & Exam-Night Focus Panel */}
            <div className="mt-6 rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 dark:border-[#232B36] dark:bg-[#151A22]">
              {/* Exam-Night Track Selector */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-[#111827] dark:text-[#F1F5F9]">
                    اختار تركيز الامتحان
                  </span>
                  <span className="text-[11px] text-[#5B6472] dark:text-[#94A3B8]">
                    {EXAM_TRACK_DESCRIPTIONS[preferences.examTrack]}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TRACK_KEYS.map((track) => {
                    const active = preferences.examTrack === track;
                    return (
                      <button
                        key={track}
                        type="button"
                        onClick={() =>
                          onPreferencesChange({
                            ...preferences,
                            examTrack: track,
                            level: preferences.rescueMode ? 'exam' : preferences.level,
                          })
                        }
                        className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#0F5C6E] bg-[#0F5C6E] text-white dark:border-[#4BB5C9] dark:bg-[#0F5C6E]'
                            : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#374151] hover:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {EXAM_TRACK_LABELS[track]}
                      </button>
                    );
                  })}
                </div>

                {/* Rescue Mode Toggle */}
                <label className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-medium text-[#1F2937] cursor-pointer select-none dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#E2E8F0]">
                  <input
                    type="checkbox"
                    checked={preferences.rescueMode}
                    onChange={(e) =>
                      onPreferencesChange({
                        ...preferences,
                        rescueMode: e.target.checked,
                        level: e.target.checked ? 'exam' : preferences.level,
                      })
                    }
                    className="h-4 w-4 rounded accent-[#0F5C6E]"
                  />
                  وضع ليلة الامتحان (حتى لو مش مذاكر) — ابدألي بالخلاصة السريعة وأهم نقاط النجاح
                </label>
              </div>

              {/* Source Switcher */}
              <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#E5E7EB] pt-5 dark:border-[#232B36]">
                <div className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1F5] p-1 dark:bg-[#1C232E]">
                  <button
                    type="button"
                    onClick={() => {
                      setInputTab('file');
                      setLocalError(null);
                    }}
                    className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      inputTab === 'file'
                        ? 'bg-white text-[#111827] shadow-xs dark:bg-[#0E1116] dark:text-[#F1F5F9]'
                        : 'text-[#5B6472] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    ملف PDF أو صورة
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputTab('text');
                      setLocalError(null);
                    }}
                    className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      inputTab === 'text'
                        ? 'bg-white text-[#111827] shadow-xs dark:bg-[#0E1116] dark:text-[#F1F5F9]'
                        : 'text-[#5B6472] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    <Type className="h-3.5 w-3.5" />
                    لصق نص محاضرة
                  </button>
                </div>
                <span className="hidden text-xs text-[#5B6472] sm:inline dark:text-[#94A3B8]">
                  الحد الأقصى 15 ميجابايت
                </span>
              </div>

              {/* Input Area */}
              <div className="mt-4">
                {inputTab === 'file' ? (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf,image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        void handleFileSelected(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />

                    {!pendingFile ? (
                      <div
                        role="button"
                        tabIndex={0}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={onDrop}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        className={`flex min-h-[136px] flex-col items-center justify-center rounded-lg border border-dashed px-6 py-7 text-center transition-colors cursor-pointer ${
                          isDragging
                            ? 'border-[#0F5C6E] bg-[#E8F3F5]/60 dark:border-[#4BB5C9] dark:bg-[#0F5C6E]/15'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0F5C6E] dark:border-[#334155] dark:bg-[#1C232E]/50 dark:hover:border-[#4BB5C9]'
                        }`}
                      >
                        <Upload className="h-5 w-5 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                        <p className="mt-2.5 text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                          اسحب ملف الـ PDF هنا أو اضغط للاختيار من جهازك
                        </p>
                        <p className="mt-1 text-xs text-[#5B6472] dark:text-[#94A3B8]">
                          يدعم PDF والمذكرات المصوّرة بصيغة PNG و JPG
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-4 rounded-lg border border-[#0F5C6E]/35 bg-[#E8F3F5]/45 px-4 py-3.5 dark:border-[#4BB5C9]/40 dark:bg-[#0F5C6E]/15">
                        <div className="flex min-w-0 items-center gap-3">
                          {pendingFile.sourceType === 'pdf' ? (
                            <FileText className="h-5 w-5 shrink-0 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                          ) : (
                            <ImageIcon className="h-5 w-5 shrink-0 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                              {pendingFile.fileName}
                            </p>
                            <p className="mt-0.5 text-xs text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
                              {pendingFile.sourceType === 'pdf' ? 'PDF' : 'صورة'} ·{' '}
                              {formatBytesArabic(pendingFile.fileSizeBytes)} · جاهز للتحليل
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPendingFile(null)}
                          aria-label="إزالة الملف"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#5B6472] transition-colors hover:bg-white hover:text-[#B91C1C] cursor-pointer dark:text-[#94A3B8] dark:hover:bg-[#151A22]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={textTitle}
                      onChange={(e) => setTextTitle(e.target.value)}
                      placeholder="عنوان الدرس (اختياري، مثل: قوانين نيوتن للحركة)"
                      className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111827] outline-none transition-colors focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                    />
                    <textarea
                      rows={4}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder="الصق هنا نص المحاضرة أو الفصل اللي عاوز تترجمه أو تبسطه أو تعمل عليه أسئلة..."
                      className="w-full resize-y rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm leading-relaxed text-[#111827] outline-none transition-colors focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                    />
                  </div>
                )}
              </div>

              {/* Tailored Study Controls */}
              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                    إنت عاوز إيه من الملف؟
                  </span>
                  <select
                    value={preferences.focus}
                    onChange={(e) =>
                      onPreferencesChange({
                        ...preferences,
                        focus: e.target.value as StudyFocus,
                      })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(FOCUS_LABELS) as StudyFocus[]).map((k) => (
                      <option key={k} value={k}>
                        {FOCUS_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                    أسلوب الشرح
                  </span>
                  <select
                    value={preferences.dialect}
                    onChange={(e) =>
                      onPreferencesChange({
                        ...preferences,
                        dialect: e.target.value as StudyDialect,
                      })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(DIALECT_LABELS) as StudyDialect[]).map((k) => (
                      <option key={k} value={k}>
                        {DIALECT_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                    مستوى التبسيط
                  </span>
                  <select
                    value={preferences.level}
                    onChange={(e) =>
                      onPreferencesChange({
                        ...preferences,
                        level: e.target.value as StudyLevel,
                      })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(LEVEL_LABELS) as StudyLevel[]).map((k) => (
                      <option key={k} value={k}>
                        {LEVEL_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                    لغة الترجمة
                  </span>
                  <select
                    value={preferences.targetLanguage}
                    onChange={(e) =>
                      onPreferencesChange({
                        ...preferences,
                        targetLanguage: e.target.value as TargetLanguage,
                      })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(TARGET_LANG_LABELS) as TargetLanguage[]).map((k) => (
                      <option key={k} value={k}>
                        {TARGET_LANG_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-3.5 block">
                <span className="mb-1 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
                  ملاحظة خاصة لطريقة مذاكرتك (اختياري)
                </span>
                <input
                  type="text"
                  value={preferences.customInstructions}
                  onChange={(e) =>
                    onPreferencesChange({
                      ...preferences,
                      customInstructions: e.target.value,
                    })
                  }
                  placeholder="مثال: ركز على المقارنات والتعريفات، أو لخصلي الأجزاء اللي بتيجي في الامتحان"
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                />
              </label>

              {activeError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-3 text-sm text-[#991B1B] dark:border-[#7F1D1D] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{activeError}</span>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#374151] cursor-pointer select-none dark:text-[#CBD5E1]">
                  <input
                    type="checkbox"
                    checked={generateQuizAfter}
                    onChange={(e) => setGenerateQuizAfter(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0F5C6E]"
                  />
                  جهّز أسئلة «{EXAM_TRACK_LABELS[preferences.examTrack]}» تلقائيًا بعد الشرح
                </label>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void handleSubmit()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F5C6E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {elapsedSec > 0
                        ? `جارٍ تجهيز الشرح والترجمة... (${elapsedSec} ث)`
                        : 'جارٍ قراءة الملف...'}
                    </>
                  ) : (
                    <>
                      ابدأ الشرح والترجمة
                      <ArrowLeft className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Left Column (End in RTL): Editorial Image */}
        <div className="flex flex-col lg:col-span-5">
          <div className="relative flex-1 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#E8EEF2] min-h-[280px] dark:border-[#232B36] dark:bg-[#151A22]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="مكتب مذاكرة هادئ ومنظم مع محاضرات مطبوعة وإضاءة نهارية طبيعية"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-[#E8F3F5] to-[#DCE4EC] p-8 text-center dark:from-[#151F28] dark:to-[#0E1116]">
                <BookOpen className="h-10 w-10 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                <p className="mt-3 text-base font-bold text-[#111827] dark:text-[#F1F5F9]">
                  مكتب مذاكرة ذكي وهادئ
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="text-xs text-white/80">
                إنقاذ ليلة الامتحان · بدون تعقيد
              </p>
              <p
                className="mt-1.5 text-lg font-bold leading-snug"
                style={{ fontFamily: "'Cairo', 'IBM Plex Sans Arabic', sans-serif" }}
              >
                اختار نوع الأسئلة اللي في امتحانك، وهنجهّزلك الزبدة والأسئلة بالتصحيح الفوري.
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
            للملفات الإنجليزية: بيظهر السلايد والشرح الأساسي والأسئلة والإجابات بالإنجليزي زي الامتحان،
            والعربي (عامية أو فصحى حسب اختيارك) للتوضيح بس تحت كل نقطة.
          </p>
        </div>
      </section>

      {/* Full-Width Pass Score Calculator */}
      <div className="mt-10">
        <PassCalculatorCard value={passCalc} onChange={onPassCalcChange} />
      </div>

      {/* Recent Study Sessions Quick Access */}
      {recentSessions.length > 0 && (
        <section className="mt-12 border-t border-[#E5E7EB] pt-10 dark:border-[#232B36]">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold text-[#111827] dark:text-[#F1F5F9]">
              آخر ما ذاكرته
            </h2>
            <span className="text-xs text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
              {recentSessions.length} ملف
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {recentSessions.slice(0, 3).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onOpenSession(s)}
                className="flex flex-col items-start rounded-xl border border-[#E5E7EB] bg-white p-5 text-right transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#232B36] dark:bg-[#151A22] dark:hover:border-[#4BB5C9]"
              >
                <p className="text-sm font-bold text-[#111827] line-clamp-1 dark:text-[#F1F5F9]">
                  {s.title}
                </p>
                <p className="mt-1.5 text-xs text-[#5B6472] dark:text-[#94A3B8]">
                  {s.subject || 'مادة عامة'} · {LEVEL_LABELS[s.level]} · {DIALECT_LABELS[s.dialect]}
                </p>
                <p className="mt-3 text-xs font-medium text-[#0F5C6E] font-mono-num dark:text-[#4BB5C9]">
                  {s.quizCount > 0 ? `أفضل نتيجة ${s.bestScorePct}%` : 'افتح المذاكرة والأسئلة'}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
