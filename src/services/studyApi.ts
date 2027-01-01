import type {
  Flashcard,
  KeyTerm,
  PassCalculatorState,
  PendingSource,
  QuizDifficulty,
  QuizQuestion,
  QuizType,
  StudentProfile,
  StudyDialect,
  StudyLevel,
  StudyPreferences,
  StudySession,
  TutorMessage,
} from '../types';

export interface AnalyzeResponse {
  title: string;
  subject: string;
  explanation: string;
  translation: string;
  summaryPoints: string[];
  keyTerms: KeyTerm[];
  flashcards: Flashcard[];
}

export interface QuizResponse {
  quizTitle: string;
  questions: QuizQuestion[];
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('تعذّرت قراءة الملف من جهازك.'));
    reader.readAsDataURL(file);
  });
}

export function formatBytesArabic(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} كيلوبايت`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} ميجابايت`;
}

export function generateClientId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 75_000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('الملف أخد وقت أطول من المتوقع — جرّب ملف أصغر أو لصق جزء منه كنص.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function analyzeStudySource(
  source: PendingSource,
  prefs: StudyPreferences
): Promise<AnalyzeResponse> {
  const res = await fetchWithTimeout('/api/study/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sourceType: source.sourceType,
      fileName: source.fileName,
      mimeType: source.mimeType,
      fileBase64: source.fileBase64,
      rawText: source.rawText,
      level: prefs.level,
      dialect: prefs.dialect,
      focus: prefs.focus,
      targetLanguage: prefs.targetLanguage,
      examTrack: prefs.examTrack,
      rescueMode: prefs.rescueMode,
      customInstructions: prefs.customInstructions,
    }),
  }, 90_000);

  const data = (await res.json().catch(() => ({}))) as Partial<AnalyzeResponse> & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'تعذّر تحليل الملف حاليًا — جرّب مرة تانية.');
  }
  return {
    title: data.title || source.fileName,
    subject: data.subject || 'مادة عامة',
    explanation: data.explanation || '',
    translation: data.translation || '',
    summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints : [],
    keyTerms: Array.isArray(data.keyTerms) ? data.keyTerms : [],
    flashcards: Array.isArray(data.flashcards) ? data.flashcards : [],
  };
}

export async function generateQuizFromStudy(params: {
  sourceType: 'pdf' | 'image' | 'text' | 'notes';
  mimeType?: string;
  fileBase64?: string;
  rawText?: string;
  notesContext?: string;
  questionType: QuizType;
  difficulty: QuizDifficulty;
  dialect: StudyDialect;
  count: number;
  customFocus?: string;
}): Promise<QuizResponse> {
  const res = await fetchWithTimeout('/api/study/quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  }, 75_000);

  const data = (await res.json().catch(() => ({}))) as Partial<QuizResponse> & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'تعذّر توليد الأسئلة حاليًا — جرّب مرة تانية.');
  }
  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error('لم يتم إنشاء أسئلة كافية — جرّب توضيح المحتوى أو المحاولة مرة أخرى.');
  }
  return {
    quizTitle: data.quizTitle || 'اختبار تفاعلي',
    questions: data.questions,
  };
}

export async function askStudyTutor(params: {
  messages: TutorMessage[];
  notesContext: string;
  dialect: StudyDialect;
  level: StudyLevel;
}): Promise<string> {
  const res = await fetchWithTimeout('/api/study/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: params.messages.map((m) => ({ role: m.role, text: m.text })),
      notesContext: params.notesContext,
      dialect: params.dialect,
      level: params.level,
    }),
  }, 45_000);

  const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
  if (!res.ok || !data.reply) {
    throw new Error(data.error || 'تعذّر الرد من المُدرس الذكي حاليًا.');
  }
  return data.reply;
}

const LOCAL_SESSIONS_KEY = 'muzakir_local_sessions_v1';

export function loadLocalSessions(): StudySession[] {
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudySession[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalSessions(sessions: StudySession[]): void {
  try {
    const trimmed = sessions.slice(0, 20);
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const STUDENT_PROFILE_KEY = 'muzakir_student_profile_v1';
const PASS_CALC_KEY = 'muzakir_pass_calc_v1';

export function loadStudentProfile(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(STUDENT_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    if (!parsed.name || !parsed.faculty || !parsed.university || !parsed.phone) return null;
    return {
      name: String(parsed.name).slice(0, 80),
      faculty: String(parsed.faculty).slice(0, 120),
      university: String(parsed.university).slice(0, 120),
      phone: String(parsed.phone).slice(0, 24),
      savedAtMs: Number(parsed.savedAtMs || Date.now()),
    };
  } catch {
    return null;
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadPassCalculator(): PassCalculatorState {
  try {
    const raw = localStorage.getItem(PASS_CALC_KEY);
    if (!raw) return { totalMarks: 100, passMarks: 50, currentMarks: 18 };
    const parsed = JSON.parse(raw) as Partial<PassCalculatorState>;
    return {
      totalMarks: Math.max(10, Math.min(1000, Number(parsed.totalMarks || 100))),
      passMarks: Math.max(1, Math.min(1000, Number(parsed.passMarks || 50))),
      currentMarks: Math.max(0, Math.min(1000, Number(parsed.currentMarks ?? 0))),
    };
  } catch {
    return { totalMarks: 100, passMarks: 50, currentMarks: 18 };
  }
}

export function savePassCalculator(calc: PassCalculatorState): void {
  try {
    localStorage.setItem(PASS_CALC_KEY, JSON.stringify(calc));
  } catch {
    // ignore
  }
}

export function buildNotesContext(session: StudySession): string {
  const parts: string[] = [
    `العنوان: ${session.title}`,
    session.subject ? `المادة: ${session.subject}` : '',
    session.summaryPoints.length
      ? `أهم النقاط:\n${session.summaryPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`
      : '',
    session.explanation ? `الشرح:\n${session.explanation.slice(0, 22000)}` : '',
    session.translation ? `الترجمة:\n${session.translation.slice(0, 18000)}` : '',
    session.keyTerms.length
      ? `المصطلحات:\n${session.keyTerms.map((k) => `- ${k.term}: ${k.meaning}`).join('\n')}`
      : '',
  ];
  return parts.filter(Boolean).join('\n\n');
}
