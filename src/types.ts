export type SourceType = 'pdf' | 'text' | 'image';
export type StudyLevel = 'simple' | 'highschool' | 'university' | 'exam';
export type StudyDialect = 'egyptian' | 'arabic' | 'examples' | 'academic';
export type StudyFocus = 'explain' | 'translate' | 'simplify' | 'formulas';
export type TargetLanguage = 'ar' | 'en' | 'bilingual';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuizType = 'mixed' | 'mcq' | 'truefalse' | 'short';
export type AppView = 'home' | 'workspace' | 'quizzes' | 'library';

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

export const DIFFICULTY_LABELS: Record<QuizDifficulty, string> = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب / امتحان',
};

export const QUIZ_TYPE_LABELS: Record<QuizType, string> = {
  mixed: 'ميكس شامل',
  mcq: 'اختيار من متعدد',
  truefalse: 'صح أو خطأ',
  short: 'مقالي قصير',
};
