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
import { useRef, useState, type DragEvent } from 'react';
import { fileToBase64, formatBytesArabic } from '../services/studyApi';
import {
  DIALECT_LABELS,
  FOCUS_LABELS,
  LEVEL_LABELS,
  TARGET_LANG_LABELS,
  type PendingSource,
  type StudyDialect,
  type StudyFocus,
  type StudyLevel,
  type StudyPreferences,
  type StudySession,
  type TargetLanguage,
} from '../types';

const HERO_IMAGE_PATH = '/src/assets/images/hero_study_desk_1798795385509.jpg';
const MAX_FILE_BYTES = 15 * 1024 * 1024;

interface HomeUploadViewProps {
  preferences: StudyPreferences;
  onPreferencesChange: (next: StudyPreferences) => void;
  onAnalyze: (source: PendingSource, generateQuizAfter: boolean) => Promise<void>;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  recentSessions: StudySession[];
  onOpenSession: (session: StudySession) => void;
}

type InputTab = 'file' | 'text';

export function HomeUploadView({
  preferences,
  onPreferencesChange,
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
    <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 lg:py-12">
      {/* Main 2-column Hero Split with items-stretch balance */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Right Column (Start in RTL): Study Form & Uploader */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#0F5C6E] dark:text-[#4BB5C9]">
              ترجمة · شرح مبسط · بطاقات مراجعة · أسئلة تفاعلية
            </p>
            <h1 className="mt-3 text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.2] tracking-tight text-[#111827] dark:text-[#F1F5F9]">
              ارفع ملف الـ PDF وذاكره بالطريقة اللي تفهم بيها
            </h1>
            <p className="mt-3 max-w-[60ch] text-[15.5px] leading-[1.75] text-[#5B6472] dark:text-[#94A3B8]">
              حوّل أي محاضرة أو شابتر معقد لترجمة دقيقة وشرح مبسط على مزاجك، مع أسئلة تفاعلية
              مباشرة من نفس الملف للتأكد من فهمك قبل الامتحان.
            </p>

            {/* Upload / Study Config Panel */}
            <div className="mt-7 rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 dark:border-[#232B36] dark:bg-[#151A22]">
              {/* Source Switcher (Functional Tabs) */}
              <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4 dark:border-[#232B36]">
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
                        className={`flex min-h-[156px] flex-col items-center justify-center rounded-lg border border-dashed px-6 py-8 text-center transition-colors cursor-pointer ${
                          isDragging
                            ? 'border-[#0F5C6E] bg-[#E8F3F5]/60 dark:border-[#4BB5C9] dark:bg-[#0F5C6E]/15'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0F5C6E] dark:border-[#334155] dark:bg-[#1C232E]/50 dark:hover:border-[#4BB5C9]'
                        }`}
                      >
                        <Upload className="h-6 w-6 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                        <p className="mt-3 text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                          اسحب ملف الـ PDF هنا أو اضغط للاختيار من جهازك
                        </p>
                        <p className="mt-1 text-xs text-[#5B6472] dark:text-[#94A3B8]">
                          يدعم PDF والمذكرات المصوّرة بصيغة PNG و JPG
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-4 rounded-lg border border-[#0F5C6E]/35 bg-[#E8F3F5]/45 px-4 py-4 dark:border-[#4BB5C9]/40 dark:bg-[#0F5C6E]/15">
                        <div className="flex min-w-0 items-center gap-3">
                          {pendingFile.sourceType === 'pdf' ? (
                            <FileText className="h-6 w-6 shrink-0 text-[#0F5C6E] dark:text-[#4BB5C9]" />
                          ) : (
                            <ImageIcon className="h-6 w-6 shrink-0 text-[#0F5C6E] dark:text-[#4BB5C9]" />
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
                      rows={5}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder="الصق هنا نص المحاضرة أو الفصل اللي عاوز تترجمه أو تبسطه أو تعمل عليه أسئلة..."
                      className="w-full resize-y rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm leading-relaxed text-[#111827] outline-none transition-colors focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                    />
                  </div>
                )}
              </div>

              {/* Tailored Study Controls */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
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
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(FOCUS_LABELS) as StudyFocus[]).map((k) => (
                      <option key={k} value={k}>
                        {FOCUS_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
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
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(DIALECT_LABELS) as StudyDialect[]).map((k) => (
                      <option key={k} value={k}>
                        {DIALECT_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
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
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(LEVEL_LABELS) as StudyLevel[]).map((k) => (
                      <option key={k} value={k}>
                        {LEVEL_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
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
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                  >
                    {(Object.keys(TARGET_LANG_LABELS) as TargetLanguage[]).map((k) => (
                      <option key={k} value={k}>
                        {TARGET_LANG_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-4 block">
                <span className="mb-1.5 block text-xs font-semibold text-[#374151] dark:text-[#CBD5E1]">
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
                  placeholder="مثال: ركز على المقارنات والتعريفات، أو اشرح كأني ببدأ المادة من الصفر"
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
                />
              </label>

              {/* Inline error banner */}
              {activeError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-3 text-sm text-[#991B1B] dark:border-[#7F1D1D] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{activeError}</span>
                </div>
              )}

              {/* Submit Row */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#374151] cursor-pointer select-none dark:text-[#CBD5E1]">
                  <input
                    type="checkbox"
                    checked={generateQuizAfter}
                    onChange={(e) => setGenerateQuizAfter(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0F5C6E]"
                  />
                  جهّز أسئلة تفاعلية تلقائيًا بعد الشرح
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
                      جارٍ قراءة الملف وتجهيز الشرح...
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

        {/* Left Column (End in RTL): Editorial Study Photography matching full height */}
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
                <p className="mt-1 text-sm text-[#5B6472] dark:text-[#94A3B8]">
                  ارفع ملفك وركز في الفهم فقط
                </p>
              </div>
            )}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
            كل ملف يُعالج بدقة مع الحفاظ على المصطلحات العلمية الأصلية — وتقدر تعيد صياغة الشرح
            بأي مستوى أو لهجة في ثوانٍ بدون ما ترفع الملف تاني.
          </p>
        </div>
      </section>

      {/* Clean Full-Width 3-Step Strip */}
      <section className="mt-14 border-t border-[#E5E7EB] pt-10 dark:border-[#232B36]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <p className="font-mono-num text-xs font-semibold text-[#0F5C6E] dark:text-[#4BB5C9]">
              01
            </p>
            <h2 className="mt-2 text-lg font-bold text-[#111827] dark:text-[#F1F5F9]">
              ارفع الـ PDF أو صورة الصفحة
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
              اسحب أي محاضرة أو فصل جامعي أو صورة من مذكرتك، أو الصق النص مباشرة للبدء فورًا.
            </p>
          </div>
          <div>
            <p className="font-mono-num text-xs font-semibold text-[#0F5C6E] dark:text-[#4BB5C9]">
              02
            </p>
            <h2 className="mt-2 text-lg font-bold text-[#111827] dark:text-[#F1F5F9]">
              ترجمة وشرح على مقاسك
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
              اختار بين العامية المصرية، الفصحى المبسطة، أمثلة الحياة اليومية، أو ملخص ليلة الامتحان
              مع ترجمة كاملة أو ثنائية اللغة.
            </p>
          </div>
          <div>
            <p className="font-mono-num text-xs font-semibold text-[#0F5C6E] dark:text-[#4BB5C9]">
              03
            </p>
            <h2 className="mt-2 text-lg font-bold text-[#111827] dark:text-[#F1F5F9]">
              بطاقات مراجعة وأسئلة بالتصحيح
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
              ولّد اختبارات اختيار من متعدد، صح أو خطأ، ومقالي بأي صعوبة، وتدرّب مع تفسير واضح
              لكل إجابة ومدرس ذكي يرد على أسئلتك.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Study Sessions Quick Access */}
      {recentSessions.length > 0 && (
        <section className="mt-14 border-t border-[#E5E7EB] pt-10 dark:border-[#232B36]">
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
