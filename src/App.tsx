import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HomeUploadView } from './components/HomeUploadView';
import { LibraryView } from './components/LibraryView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuizBankView } from './components/QuizBankView';
import { StudentOnboarding } from './components/StudentOnboarding';
import { StudyHeader } from './components/StudyHeader';
import { StudyWorkspaceView, type WorkspaceTab } from './components/StudyWorkspaceView';
import { auth, googleProvider } from './firebase';
import {
  deleteSessionFromCloud,
  ensureUserProfile,
  fetchUserSessions,
  loadSessionChildren,
  saveQuizToCloud,
  saveStudySessionToCloud,
  updateDeckMastered,
  updateSessionQuizStats,
} from './services/firestoreService';
import {
  analyzeStudySource,
  buildNotesContext,
  generateClientId,
  generateQuizFromStudy,
  loadLocalSessions,
  loadPassCalculator,
  loadStudentProfile,
  saveLocalSessions,
  savePassCalculator,
  saveStudentProfile,
} from './services/studyApi';
import {
  EXAM_TRACK_TO_QUIZ_TYPE,
  type AppView,
  type PassCalculatorState,
  type PendingSource,
  type QuizDifficulty,
  type QuizType,
  type StudentProfile,
  type StudyDialect,
  type StudyFocus,
  type StudyLevel,
  type StudyPreferences,
  type StudyQuiz,
  type StudySession,
  type TargetLanguage,
} from './types';

const DARK_MODE_KEY = 'muzakir_dark_mode';

export function App() {
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(() =>
    loadStudentProfile()
  );
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [passCalc, setPassCalc] = useState<PassCalculatorState>(() => loadPassCalculator());

  const [activeView, setActiveView] = useState<AppView>('home');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('explain');

  const [preferences, setPreferences] = useState<StudyPreferences>({
    level: 'exam',
    dialect: 'egyptian',
    focus: 'explain',
    targetLanguage: 'ar',
    examTrack: 'mcq',
    rescueMode: true,
    customInstructions: '',
  });

  const [sessions, setSessions] = useState<StudySession[]>(() => loadLocalSessions());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  const rawSourcesRef = useRef<Record<string, PendingSource>>({});

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [isSavingCloud, setIsSavingCloud] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DARK_MODE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(DARK_MODE_KEY, isDarkMode ? '1' : '0');
    } catch {
      // ignore
    }
  }, [isDarkMode]);

  useEffect(() => {
    saveLocalSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    savePassCalculator(passCalc);
  }, [passCalc]);

  const studentProfileRef = useRef<StudentProfile | null>(studentProfile);
  studentProfileRef.current = studentProfile;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          await ensureUserProfile(
            {
              uid: nextUser.uid,
              email: nextUser.email,
              displayName: nextUser.displayName,
            },
            studentProfileRef.current || undefined
          );
          const cloudSessions = await fetchUserSessions(nextUser.uid);
          if (cloudSessions.length > 0) {
            setSessions((prev) => {
              const cloudIds = new Set(cloudSessions.map((s) => s.id));
              const localOnly = prev.filter((p) => !cloudIds.has(p.id) && !p.isCloudSaved);
              return [...cloudSessions, ...localOnly];
            });
          }
        } catch (err) {
          console.error('Failed loading cloud sessions:', err);
        }
      }
    });
    return unsub;
  }, []);

  const passPct = useMemo(() => {
    const total = Math.max(10, passCalc.totalMarks || 100);
    return Math.round((Math.min(total, Math.max(1, passCalc.passMarks || 50)) / total) * 100);
  }, [passCalc]);

  const handleCompleteOnboarding = (profile: StudentProfile) => {
    setStudentProfile(profile);
    saveStudentProfile(profile);
    setIsEditingProfile(false);
    if (user) {
      void ensureUserProfile(
        {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        },
        profile
      ).catch((err) => console.error('Profile cloud sync skipped:', err));
    }
  };

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0] || null,
    [sessions, activeSessionId]
  );

  const activeQuiz = useMemo(() => {
    if (!activeSession) return null;
    if (!activeQuizId) return activeSession.quizzes[0] || null;
    return activeSession.quizzes.find((q) => q.id === activeQuizId) || activeSession.quizzes[0] || null;
  }, [activeSession, activeQuizId]);

  const handleOpenSession = async (session: StudySession, targetView: AppView = 'workspace') => {
    setActiveSessionId(session.id);
    setActiveQuizId(session.quizzes[0]?.id || null);
    if (targetView === 'workspace') {
      setWorkspaceTab(session.focus === 'translate' ? 'translate' : 'explain');
    }
    setActiveView(targetView);
    setQuizError(null);

    if (user && session.isCloudSaved && session.quizzes.length === 0 && session.flashcards.length === 0) {
      try {
        const children = await loadSessionChildren(user.uid, session.id);
        setSessions((prev) =>
          prev.map((item) =>
            item.id === session.id
              ? {
                  ...item,
                  quizzes: children.quizzes,
                  flashcards: children.flashcards,
                  masteredCardIds: children.masteredCardIds,
                  quizCount: children.quizzes.length || item.quizCount,
                }
              : item
          )
        );
        if (children.quizzes[0]) {
          setActiveQuizId(children.quizzes[0].id);
        }
      } catch (err) {
        console.error('Failed loading session children:', err);
      }
    }
  };

  const handleAnalyze = async (source: PendingSource, generateQuizAfter: boolean) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    setQuizError(null);

    try {
      const result = await analyzeStudySource(source, preferences);
      const newId = generateClientId('study');
      rawSourcesRef.current[newId] = source;

      const now = Date.now();
      const newSession: StudySession = {
        id: newId,
        title: result.title,
        sourceName: source.fileName,
        sourceType: source.sourceType,
        subject: result.subject,
        level: preferences.level,
        dialect: preferences.dialect,
        focus: preferences.focus,
        targetLanguage: preferences.targetLanguage,
        examTrack: preferences.examTrack,
        rescueMode: preferences.rescueMode,
        fileSizeBytes: source.fileSizeBytes,
        explanation: result.explanation,
        translation: result.translation,
        summaryPoints: result.summaryPoints,
        keyTerms: result.keyTerms,
        flashcards: result.flashcards,
        masteredCardIds: [],
        quizzes: [],
        quizCount: 0,
        bestScorePct: 0,
        attemptsCount: 0,
        createdAtMs: now,
        updatedAtMs: now,
        isCloudSaved: false,
      };

      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newId);
      setActiveQuizId(null);
      setWorkspaceTab(preferences.focus === 'translate' ? 'translate' : 'explain');
      setActiveView('workspace');

      let savedSession = newSession;
      if (user) {
        try {
          await saveStudySessionToCloud(user.uid, newSession);
          savedSession = { ...newSession, isCloudSaved: true };
          setSessions((prev) =>
            prev.map((s) => (s.id === newId ? { ...s, isCloudSaved: true } : s))
          );
        } catch (err) {
          console.error('Cloud auto-save skipped:', err);
        }
      }

      if (generateQuizAfter) {
        setIsGeneratingQuiz(true);
        const mappedQuizType = EXAM_TRACK_TO_QUIZ_TYPE[preferences.examTrack];
        try {
          const quizRes = await generateQuizFromStudy({
            sourceType: 'notes',
            notesContext: buildNotesContext(savedSession),
            questionType: mappedQuizType,
            difficulty: preferences.rescueMode ? 'medium' : preferences.level === 'exam' ? 'hard' : 'medium',
            dialect: preferences.dialect,
            count: 8,
            customFocus: preferences.rescueMode
              ? 'أسئلة ليلة الامتحان الأهم للنجاح السريع'
              : '',
          });
          const quizObj: StudyQuiz = {
            id: generateClientId('quiz'),
            sessionId: newId,
            title: quizRes.quizTitle,
            difficulty: preferences.rescueMode ? 'medium' : preferences.level === 'exam' ? 'hard' : 'medium',
            questionType: mappedQuizType,
            questions: quizRes.questions,
            lastScorePct: 0,
            lastCorrect: 0,
            totalQuestions: quizRes.questions.length,
            createdAtMs: Date.now(),
          };
          setSessions((prev) =>
            prev.map((s) =>
              s.id === newId
                ? {
                    ...s,
                    quizzes: [quizObj, ...s.quizzes],
                    quizCount: s.quizzes.length + 1,
                    updatedAtMs: Date.now(),
                  }
                : s
            )
          );
          setActiveQuizId(quizObj.id);
          if (user && savedSession.isCloudSaved) {
            await saveQuizToCloud(user.uid, newId, quizObj);
            await updateSessionQuizStats(user.uid, newId, 1, 0, 0);
          }
        } catch (err) {
          setQuizError(
            err instanceof Error
              ? err.message
              : 'تم الشرح بنجاح، وتقدر تولّد الأسئلة من تبويب «اختبر نفسك».'
          );
        } finally {
          setIsGeneratingQuiz(false);
        }
      }
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'تعذّر تحليل الملف حاليًا.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReanalyze = async (next: {
    level: StudyLevel;
    dialect: StudyDialect;
    focus: StudyFocus;
    targetLanguage: TargetLanguage;
    customInstructions: string;
  }) => {
    if (!activeSession) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setQuizError('إعادة صياغة الشرح تحتاج إنترنت — الشرح الحالي المحفوظ متاح أوفلاين بالكامل.');
      return;
    }
    setIsReanalyzing(true);
    setQuizError(null);
    try {
      const originalSource = rawSourcesRef.current[activeSession.id];
      const sourceToUse: PendingSource = originalSource
        ? originalSource
        : {
            sourceType: 'text',
            fileName: activeSession.sourceName,
            mimeType: 'text/plain',
            rawText: buildNotesContext(activeSession),
            fileSizeBytes: activeSession.fileSizeBytes,
          };

      const result = await analyzeStudySource(sourceToUse, {
        ...next,
        examTrack: activeSession.examTrack || preferences.examTrack,
        rescueMode: activeSession.rescueMode ?? preferences.rescueMode,
      });
      const updatedSession: StudySession = {
        ...activeSession,
        title: result.title || activeSession.title,
        subject: result.subject || activeSession.subject,
        level: next.level,
        dialect: next.dialect,
        focus: next.focus,
        targetLanguage: next.targetLanguage,
        explanation: result.explanation,
        translation: result.translation,
        summaryPoints: result.summaryPoints,
        keyTerms: result.keyTerms,
        flashcards: result.flashcards.length > 0 ? result.flashcards : activeSession.flashcards,
        updatedAtMs: Date.now(),
      };

      setSessions((prev) =>
        prev.map((s) => (s.id === activeSession.id ? updatedSession : s))
      );
      if (next.focus === 'translate') {
        setWorkspaceTab('translate');
      } else {
        setWorkspaceTab('explain');
      }
      if (user && updatedSession.isCloudSaved) {
        await saveStudySessionToCloud(user.uid, updatedSession);
      }
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'تعذّر تحديث الشرح الآن.');
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleGenerateQuiz = async (params: {
    questionType: QuizType;
    difficulty: QuizDifficulty;
    dialect: StudyDialect;
    count: number;
    customFocus: string;
  }) => {
    if (!activeSession) return;
    setIsGeneratingQuiz(true);
    setQuizError(null);

    try {
      const quizRes = await generateQuizFromStudy({
        sourceType: 'notes',
        notesContext: buildNotesContext(activeSession),
        questionType: params.questionType,
        difficulty: params.difficulty,
        dialect: params.dialect,
        count: params.count,
        customFocus: params.customFocus,
      });

      const newQuiz: StudyQuiz = {
        id: generateClientId('quiz'),
        sessionId: activeSession.id,
        title: quizRes.quizTitle,
        difficulty: params.difficulty,
        questionType: params.questionType,
        questions: quizRes.questions,
        lastScorePct: 0,
        lastCorrect: 0,
        totalQuestions: quizRes.questions.length,
        createdAtMs: Date.now(),
      };

      const nextQuizCount = activeSession.quizzes.length + 1;
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSession.id
            ? {
                ...s,
                quizzes: [newQuiz, ...s.quizzes],
                quizCount: nextQuizCount,
                updatedAtMs: Date.now(),
              }
            : s
        )
      );
      setActiveQuizId(newQuiz.id);

      if (user && activeSession.isCloudSaved) {
        await saveQuizToCloud(user.uid, activeSession.id, newQuiz);
        await updateSessionQuizStats(
          user.uid,
          activeSession.id,
          nextQuizCount,
          activeSession.bestScorePct,
          activeSession.attemptsCount
        );
      }
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'تعذّر توليد الأسئلة الآن.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleRecordQuizResult = (quizId: string, correct: number, total: number, pct: number) => {
    if (!activeSession) return;
    const nextBest = Math.max(activeSession.bestScorePct || 0, pct);
    const nextAttempts = (activeSession.attemptsCount || 0) + 1;
    const nextQuizCount = activeSession.quizzes.length;

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSession.id) return s;
        return {
          ...s,
          bestScorePct: nextBest,
          attemptsCount: nextAttempts,
          quizzes: s.quizzes.map((q) =>
            q.id === quizId
              ? { ...q, lastScorePct: pct, lastCorrect: correct, totalQuestions: total }
              : q
          ),
          updatedAtMs: Date.now(),
        };
      })
    );

    if (user && activeSession.isCloudSaved) {
      const targetQuiz = activeSession.quizzes.find((q) => q.id === quizId);
      if (targetQuiz) {
        void saveQuizToCloud(user.uid, activeSession.id, {
          ...targetQuiz,
          lastScorePct: pct,
          lastCorrect: correct,
          totalQuestions: total,
        });
      }
      void updateSessionQuizStats(user.uid, activeSession.id, nextQuizCount, nextBest, nextAttempts);
    }
  };

  const handleToggleCardMastered = (cardId: string) => {
    if (!activeSession) return;
    const exists = activeSession.masteredCardIds.includes(cardId);
    const nextIds = exists
      ? activeSession.masteredCardIds.filter((id) => id !== cardId)
      : [...activeSession.masteredCardIds, cardId];

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id ? { ...s, masteredCardIds: nextIds, updatedAtMs: Date.now() } : s
      )
    );

    if (user && activeSession.isCloudSaved) {
      void updateDeckMastered(user.uid, activeSession.id, nextIds);
    }
  };

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google Sign-In error:', err);
      setAuthError('تعذّر تسجيل الدخول حاليًا — تأكد من السماح بالنافذة المنبثقة وجرّب تاني.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setSessions((prev) => prev.filter((s) => !s.isCloudSaved));
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleSaveActiveToCloud = async () => {
    if (!activeSession) return;
    if (!user) {
      await handleSignIn();
      return;
    }
    setIsSavingCloud(true);
    try {
      await saveStudySessionToCloud(user.uid, activeSession);
      for (const q of activeSession.quizzes) {
        await saveQuizToCloud(user.uid, activeSession.id, q);
      }
      setSessions((prev) =>
        prev.map((s) => (s.id === activeSession.id ? { ...s, isCloudSaved: true } : s))
      );
    } catch (err) {
      console.error('Save to cloud failed:', err);
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleDeleteSession = (sessionId: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    delete rawSourcesRef.current[sessionId];
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
      setActiveQuizId(null);
    }
    if (user && target?.isCloudSaved) {
      void deleteSessionFromCloud(user.uid, sessionId);
    }
  };

  // Show student onboarding entry screen on first visit or when editing profile
  if (!studentProfile || isEditingProfile) {
    return (
      <StudentOnboarding
        initialProfile={studentProfile}
        onComplete={handleCompleteOnboarding}
        submitLabel={isEditingProfile ? 'حفظ التعديلات والمتابعة' : 'ادخل وابدأ المذاكرة'}
      />
    );
  }

  return (
    <div
      dir="rtl"
      className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#111827] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
    >
      <StudyHeader
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNewUpload={() => {
          setAnalyzeError(null);
          setActiveView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        hasActiveSession={Boolean(activeSession)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeUploadView
            studentProfile={studentProfile}
            preferences={preferences}
            onPreferencesChange={setPreferences}
            passCalc={passCalc}
            onPassCalcChange={setPassCalc}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            errorMessage={analyzeError}
            onClearError={() => setAnalyzeError(null)}
            recentSessions={sessions}
            onOpenSession={handleOpenSession}
          />
        )}

        {activeView === 'workspace' && (
          <StudyWorkspaceView
            session={activeSession}
            activeTab={workspaceTab}
            onTabChange={setWorkspaceTab}
            activeQuiz={activeQuiz}
            onSelectQuiz={(q) => setActiveQuizId(q?.id || null)}
            onGenerateQuiz={handleGenerateQuiz}
            onRecordQuizResult={handleRecordQuizResult}
            onToggleCardMastered={handleToggleCardMastered}
            onReanalyze={handleReanalyze}
            isGeneratingQuiz={isGeneratingQuiz}
            isReanalyzing={isReanalyzing}
            quizError={quizError}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
            isSignedIn={Boolean(user && authReady)}
            isSavingCloud={isSavingCloud}
            onSaveToCloud={() => void handleSaveActiveToCloud()}
            onGoHome={() => setActiveView('home')}
            passPct={passPct}
          />
        )}

        {activeView === 'quizzes' && (
          <QuizBankView
            sessions={sessions}
            activeSession={activeSession}
            onSelectSession={(s) => {
              void handleOpenSession(s, 'quizzes');
            }}
            activeQuiz={activeQuiz}
            onSelectQuiz={(q) => setActiveQuizId(q?.id || null)}
            onGenerateQuiz={handleGenerateQuiz}
            onRecordResult={handleRecordQuizResult}
            isGenerating={isGeneratingQuiz}
            errorMessage={quizError}
            onGoUpload={() => setActiveView('home')}
            passCalc={passCalc}
            onPassCalcChange={setPassCalc}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            studentProfile={studentProfile}
            onEditProfile={() => setIsEditingProfile(true)}
            sessions={sessions}
            onOpenSession={(s) => void handleOpenSession(s)}
            onDeleteSession={handleDeleteSession}
            onGoUpload={() => setActiveView('home')}
            userEmail={user?.email || null}
            userName={user?.displayName || null}
            isSigningIn={isSigningIn}
            authError={authError}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-[#E5E7EB] bg-white py-6 dark:border-[#232B36] dark:bg-[#0E1116] no-print">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-5 text-xs text-[#5B6472] sm:flex-row sm:px-8 dark:text-[#94A3B8]">
          <span>مُذاكِر — مساحة عربية لترجمة وشرح ملفات الـ PDF وبناء الأسئلة التفاعلية</span>
          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton variant="subtle" />
            <span>بالتوفيق في امتحاناتك يا {studentProfile.name.split(' ')[0]}</span>
          </div>
        </div>
      </footer>
      <OfflineIndicator />
    </div>
  );
}

export default App;
