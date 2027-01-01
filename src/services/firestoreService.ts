import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  Flashcard,
  StudyDialect,
  StudyLevel,
  StudyQuiz,
  StudySession,
} from '../types';

function clampStr(val: string, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

function toMs(val: unknown): number {
  if (!val) return Date.now();
  if (typeof val === 'number') return val;
  if (typeof (val as Timestamp)?.toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

function sanitizePhone(val: string): string {
  const cleaned = (val || '').replace(/[^0-9+\-\s()]/g, '').trim().slice(0, 24);
  if (!cleaned) return '';
  return cleaned.length >= 7 ? cleaned : '';
}

export async function ensureUserProfile(
  user: {
    uid: string;
    email: string | null;
    displayName: string | null;
  },
  profile?: {
    name?: string;
    faculty?: string;
    university?: string;
    phone?: string;
  }
): Promise<void> {
  if (!user.email) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        email: clampStr(user.email, 200),
        name: clampStr(profile?.name || user.displayName || user.email.split('@')[0] || 'طالب', 80),
        faculty: clampStr(profile?.faculty || '', 120),
        university: clampStr(profile?.university || '', 120),
        phone: sanitizePhone(profile?.phone || ''),
        defaultLevel: 'highschool' as StudyLevel,
        defaultDialect: 'egyptian' as StudyDialect,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (profile?.name || profile?.faculty || profile?.university || profile?.phone) {
      await updateDoc(ref, {
        name: clampStr(profile?.name || snap.data().name || 'طالب', 80),
        faculty: clampStr(profile?.faculty ?? snap.data().faculty ?? '', 120),
        university: clampStr(profile?.university ?? snap.data().university ?? '', 120),
        phone: sanitizePhone(profile?.phone ?? snap.data().phone ?? ''),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }
}

export async function fetchUserSessions(uid: string): Promise<StudySession[]> {
  const path = `users/${uid}/sessions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'sessions'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);

    const sessions: StudySession[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      sessions.push({
        id: d.id,
        title: String(data.title || 'جلسة مذاكرة'),
        sourceName: String(data.sourceName || 'ملف'),
        sourceType: data.sourceType === 'pdf' || data.sourceType === 'image' ? data.sourceType : 'text',
        subject: String(data.subject || ''),
        level: data.level || 'highschool',
        dialect: data.dialect || 'egyptian',
        focus: data.focus || 'explain',
        targetLanguage: data.targetLanguage || 'ar',
        fileSizeBytes: Number(data.fileSizeBytes || 0),
        explanation: String(data.explanation || ''),
        translation: String(data.translation || ''),
        summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints : [],
        keyTerms: Array.isArray(data.keyTerms) ? data.keyTerms : [],
        flashcards: [],
        masteredCardIds: [],
        quizzes: [],
        quizCount: Number(data.quizCount || 0),
        bestScorePct: Number(data.bestScorePct || 0),
        attemptsCount: Number(data.attemptsCount || 0),
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
        isCloudSaved: true,
      });
    }
    return sessions;
  } catch (err) {
    // Fallback without orderBy if composite index isn't built yet
    try {
      const qFallback = query(
        collection(db, 'users', uid, 'sessions'),
        where('ownerId', '==', uid),
        limit(30)
      );
      const snap = await getDocs(qFallback);
      const sessions: StudySession[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || 'جلسة مذاكرة'),
            sourceName: String(data.sourceName || 'ملف'),
            sourceType: (data.sourceType === 'pdf' || data.sourceType === 'image'
              ? data.sourceType
              : 'text') as StudySession['sourceType'],
            subject: String(data.subject || ''),
            level: (data.level || 'highschool') as StudySession['level'],
            dialect: (data.dialect || 'egyptian') as StudySession['dialect'],
            focus: (data.focus || 'explain') as StudySession['focus'],
            targetLanguage: (data.targetLanguage || 'ar') as StudySession['targetLanguage'],
            fileSizeBytes: Number(data.fileSizeBytes || 0),
            explanation: String(data.explanation || ''),
            translation: String(data.translation || ''),
            summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints : [],
            keyTerms: Array.isArray(data.keyTerms) ? data.keyTerms : [],
            flashcards: [],
            masteredCardIds: [],
            quizzes: [],
            quizCount: Number(data.quizCount || 0),
            bestScorePct: Number(data.bestScorePct || 0),
            attemptsCount: Number(data.attemptsCount || 0),
            createdAtMs: toMs(data.createdAt),
            updatedAtMs: toMs(data.updatedAt),
            isCloudSaved: true,
          };
        })
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      return sessions;
    } catch (fallbackErr) {
      handleFirestoreError(fallbackErr || err, OperationType.LIST, path);
    }
  }
}

export async function loadSessionChildren(
  uid: string,
  sessionId: string
): Promise<{ quizzes: StudyQuiz[]; flashcards: Flashcard[]; masteredCardIds: string[] }> {
  const quizzesPath = `users/${uid}/sessions/${sessionId}/quizzes`;
  const decksPath = `users/${uid}/sessions/${sessionId}/decks/main`;
  let quizzes: StudyQuiz[] = [];
  let flashcards: Flashcard[] = [];
  let masteredCardIds: string[] = [];

  try {
    const q = query(
      collection(db, 'users', uid, 'sessions', sessionId, 'quizzes'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    quizzes = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          sessionId: String(data.sessionId || sessionId),
          title: String(data.title || 'اختبار'),
          difficulty: data.difficulty || 'medium',
          questionType: data.questionType || 'mixed',
          questions: Array.isArray(data.questions) ? data.questions : [],
          lastScorePct: Number(data.lastScorePct || 0),
          lastCorrect: Number(data.lastCorrect || 0),
          totalQuestions: Number(data.totalQuestions || 1),
          createdAtMs: toMs(data.createdAt),
        } as StudyQuiz;
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, quizzesPath);
  }

  try {
    const deckSnap = await getDoc(doc(db, 'users', uid, 'sessions', sessionId, 'decks', 'main'));
    if (deckSnap.exists()) {
      const data = deckSnap.data();
      flashcards = Array.isArray(data.cards) ? data.cards : [];
      masteredCardIds = Array.isArray(data.masteredIds) ? data.masteredIds : [];
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, decksPath);
  }

  return { quizzes, flashcards, masteredCardIds };
}

export async function saveStudySessionToCloud(
  uid: string,
  session: StudySession
): Promise<void> {
  const sessionPath = `users/${uid}/sessions/${session.id}`;
  const ref = doc(db, 'users', uid, 'sessions', session.id);

  const payload = {
    ownerId: uid,
    title: clampStr(session.title || 'جلسة مذاكرة', 160),
    sourceName: clampStr(session.sourceName || 'ملف', 180),
    sourceType: session.sourceType,
    subject: clampStr(session.subject || '', 80),
    level: session.level,
    dialect: session.dialect,
    focus: session.focus,
    targetLanguage: session.targetLanguage,
    fileSizeBytes: Math.max(0, Math.min(30000000, Number(session.fileSizeBytes || 0))),
    explanation: clampStr(session.explanation, 118000),
    translation: clampStr(session.translation, 118000),
    summaryPoints: (session.summaryPoints || []).slice(0, 30).map((p) => clampStr(p, 590)),
    keyTerms: (session.keyTerms || []).slice(0, 40).map((k) => ({
      term: clampStr(k.term, 150),
      meaning: clampStr(k.meaning, 500),
    })),
    quizCount: Math.max(0, Math.min(100, session.quizzes.length || session.quizCount || 0)),
    bestScorePct: Math.max(0, Math.min(100, session.bestScorePct || 0)),
    attemptsCount: Math.max(0, Math.min(10000, session.attemptsCount || 0)),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: payload.title,
        subject: payload.subject,
        level: payload.level,
        dialect: payload.dialect,
        focus: payload.focus,
        targetLanguage: payload.targetLanguage,
        explanation: payload.explanation,
        translation: payload.translation,
        summaryPoints: payload.summaryPoints,
        keyTerms: payload.keyTerms,
        updatedAt: serverTimestamp(),
      });
    }

    // Save flashcard deck
    if (session.flashcards.length > 0) {
      const deckRef = doc(db, 'users', uid, 'sessions', session.id, 'decks', 'main');
      const deckSnap = await getDoc(deckRef);
      const deckCards = session.flashcards.slice(0, 40).map((c) => ({
        id: clampStr(c.id, 64),
        front: clampStr(c.front, 300),
        back: clampStr(c.back, 700),
      }));
      const mastered = (session.masteredCardIds || []).slice(0, 40).map((m) => clampStr(m, 64));

      if (!deckSnap.exists()) {
        await setDoc(deckRef, {
          ownerId: uid,
          sessionId: session.id,
          cards: deckCards,
          masteredIds: mastered,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(deckRef, {
          cards: deckCards,
          masteredIds: mastered,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, sessionPath);
  }
}

export async function saveQuizToCloud(
  uid: string,
  sessionId: string,
  quiz: StudyQuiz
): Promise<void> {
  const path = `users/${uid}/sessions/${sessionId}/quizzes/${quiz.id}`;
  const ref = doc(db, 'users', uid, 'sessions', sessionId, 'quizzes', quiz.id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        sessionId,
        title: clampStr(quiz.title, 160),
        difficulty: quiz.difficulty,
        questionType: quiz.questionType,
        questions: quiz.questions.slice(0, 30),
        lastScorePct: Math.max(0, Math.min(100, quiz.lastScorePct || 0)),
        lastCorrect: Math.max(0, Math.min(30, quiz.lastCorrect || 0)),
        totalQuestions: Math.max(1, Math.min(30, quiz.totalQuestions || quiz.questions.length)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        lastScorePct: Math.max(0, Math.min(100, quiz.lastScorePct || 0)),
        lastCorrect: Math.max(0, Math.min(30, quiz.lastCorrect || 0)),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateSessionQuizStats(
  uid: string,
  sessionId: string,
  quizCount: number,
  bestScorePct: number,
  attemptsCount: number
): Promise<void> {
  const path = `users/${uid}/sessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'sessions', sessionId), {
      quizCount: Math.max(0, Math.min(100, quizCount)),
      bestScorePct: Math.max(0, Math.min(100, Math.round(bestScorePct))),
      attemptsCount: Math.max(0, Math.min(10000, attemptsCount)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateDeckMastered(
  uid: string,
  sessionId: string,
  masteredIds: string[]
): Promise<void> {
  const path = `users/${uid}/sessions/${sessionId}/decks/main`;
  try {
    await updateDoc(doc(db, 'users', uid, 'sessions', sessionId, 'decks', 'main'), {
      masteredIds: masteredIds.slice(0, 40).map((id) => clampStr(id, 64)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteSessionFromCloud(
  uid: string,
  sessionId: string
): Promise<void> {
  const path = `users/${uid}/sessions/${sessionId}`;
  try {
    // Delete known child docs first so no orphans remain
    const quizzesSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'sessions', sessionId, 'quizzes'),
        where('ownerId', '==', uid),
        limit(50)
      )
    );
    for (const qDoc of quizzesSnap.docs) {
      await deleteDoc(qDoc.ref);
    }
    await deleteDoc(doc(db, 'users', uid, 'sessions', sessionId, 'decks', 'main')).catch(() => {});
    await deleteDoc(doc(db, 'users', uid, 'sessions', sessionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
