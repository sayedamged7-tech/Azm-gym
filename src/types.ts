export type SourceType = 'pdf' | 'text' | 'image';
export type StudyLevel = 'simple' | 'highschool' | 'university' | 'exam';
export type StudyDialect = 'egyptian' | 'arabic' | 'examples' | 'academic';
export type StudyFocus = 'explain' | 'translate' | 'simplify' | 'formulas';
export type TargetLanguage = 'ar' | 'en' | 'bilingual';
export type ExamTrack = 'written' | 'mcq' | 'truefalse' | 'mixed';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuizType = 'mixed' | 'mcq' | 'truefalse' | 'short';
export type AppView = 'home' | 'workspace' | 'quizzes' | 'library';

export interface StudentProfile {
  name: string;
  faculty: string;
  university: string;
  phone: string;
  savedAtMs: number;
}

export interface PassCalculatorState {
  totalMarks: number;
  passMarks: number;
  currentMarks: number;
}

export interface KeyTerm {
  term: string;
  meaning: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'truefalse' | 'short';
  question: string;
  options: string[];
  correctIndex: number;
  modelAnswer: string;
  explanation: string;
  difficulty: QuizDifficulty;
}

export interface StudyQuiz {
  id: string;
  sessionId: string;
  title: string;
  difficulty: QuizDifficulty;
  questionType: QuizType;
  questions: QuizQuestion[];
  lastScorePct: number;
  lastCorrect: number;
  totalQuestions: number;
  createdAtMs: number;
}

export interface StudySession {
  id: string;
  title: string;
  sourceName: string;
  sourceType: SourceType;
  subject: string;
  level: StudyLevel;
  dialect: StudyDialect;
  focus: StudyFocus;
  targetLanguage: TargetLanguage;
  examTrack?: ExamTrack;
  rescueMode?: boolean;
  fileSizeBytes: number;
  explanation: string;
  translation: string;
  summaryPoints: string[];
  keyTerms: KeyTerm[];
  flashcards: Flashcard[];
  masteredCardIds: string[];
  quizzes: StudyQuiz[];
  quizCount: number;
  bestScorePct: number;
  attemptsCount: number;
  createdAtMs: number;
  updatedAtMs: number;
  isCloudSaved: boolean;
}

export interface PendingSource {
  sourceType: SourceType;
  fileName: string;
  mimeType: string;
  fileBase64?: string;
  rawText?: string;
  fileSizeBytes: number;
  previewUrl?: string;
}

export interface StudyPreferences {
  level: StudyLevel;
  dialect: StudyDialect;
  focus: StudyFocus;
  targetLanguage: TargetLanguage;
  examTrack: ExamTrack;
  rescueMode: boolean;
  customInstructions: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAtMs: number;
}

export const LEVEL_LABELS: Record<StudyLevel, string> = {
  simple: 'مبسط من الصفر',
  highschool: 'طالب ثانوي',
  university: 'طالب جامعي',
  exam: 'ليلة الامتحان',
};

export const DIALECT_LABELS: Record<StudyDialect, string> = {
  egyptian: 'عامية مصرية سهلة',
  arabic: 'فصحى مبسطة',
  examples: 'بأمثلة من الحياة',
  academic: 'أكاديمي منظم',
};

export const FOCUS_LABELS: Record<StudyFocus, string> = {
  explain: 'شرح كامل ومنظم',
  translate: 'ترجمة دقيقة',
  simplify: 'تبسيط وتلخيص',
  formulas: 'قوانين وتعريفات',
};

export const TARGET_LANG_LABELS: Record<TargetLanguage, string> = {
  ar: 'ترجمة للعربية',
  en: 'ترجمة للإنجليزية',
  bilingual: 'ثنائي اللغة',
};

export const EXAM_TRACK_LABELS: Record<ExamTrack, string> = {
  written: 'الريتين (مقالي)',
  mcq: 'MCQ (اختيار من متعدد)',
  truefalse: 'T / F (صح أو خطأ)',
  mixed: 'شامل كل الأنواع',
};

export const EXAM_TRACK_DESCRIPTIONS: Record<ExamTrack, string> = {
  written: 'صيغ إجابات نموذجية وتعريفات ومقارنات تضمنلك درجة الريتين كاملة',
  mcq: 'فهم سريع للخدع والكلمات المفتاحية اللي بتيجي في الاختيار من متعدد',
  truefalse: 'ركّز على التكات والجمل الدقيقة اللي بتفرّق بين صح وخطأ',
  mixed: 'تغطية متوازنة للريتين والـ MCQ والـ T/F معًا',
};

export const EXAM_TRACK_TO_QUIZ_TYPE: Record<ExamTrack, QuizType> = {
  written: 'short',
  mcq: 'mcq',
  truefalse: 'truefalse',
  mixed: 'mixed',
};

export const DIFFICULTY_LABELS: Record<QuizDifficulty, string> = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب / امتحان',
};

export const QUIZ_TYPE_LABELS: Record<QuizType, string> = {
  mixed: 'ميكس شامل',
  mcq: 'اختيار من متعدد',
  truefalse: 'صح أو خطأ',
  short: 'الريتين (مقالي)',
};
