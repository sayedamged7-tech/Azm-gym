import { AlertCircle, Loader2, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { askStudyTutor, buildNotesContext, generateClientId } from '../services/studyApi';
import type { StudySession, TutorMessage } from '../types';

interface TutorPanelProps {
  session: StudySession;
}

const QUICK_PROMPTS = [
  'بسط الفكرة الرئيسية في الملف كأني ببدأ من الصفر',
  'اديني مثال عملي من الحياة اليومية يثبت المعلومة',
  'إيه أهم الفروقات والمقارنات اللي ممكن تيجي في الامتحان؟',
  'اعملي خطة مراجعة سريعة للدرس في 15 دقيقة',
];

export function TutorPanel({ session }: TutorPanelProps) {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    setMessages([]);
    setErrorMsg(null);
  }, [session.id]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendText = async (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || isLoading) return;
    setErrorMsg(null);
    if (!isOnline) {
      setErrorMsg(
        'الرد المباشر من المُدرس يحتاج إنترنت — لكن الشرح والترجمة وبطاقات الحفظ والاختبارات المحفوظة شغالة أوفلاين.'
      );
      return;
    }
    setInput('');

    const userMsg: TutorMessage = {
      id: generateClientId('u'),
      role: 'user',
      text: cleaned,
      createdAtMs: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsLoading(true);

    try {
      const reply = await askStudyTutor({
        messages: nextHistory,
        notesContext: buildNotesContext(session),
        dialect: session.dialect,
        level: session.level,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: generateClientId('m'),
          role: 'model',
          text: reply,
          createdAtMs: Date.now(),
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذّر إرسال السؤال الآن.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendText(input);
  };

  return (
    <div className="flex min-h-[460px] flex-col rounded-xl border border-[#E5E7EB] bg-white dark:border-[#232B36] dark:bg-[#151A22]">
      <div className="border-b border-[#E5E7EB] px-5 py-3.5 dark:border-[#232B36]">
        <h3 className="text-sm font-bold text-[#111827] dark:text-[#F1F5F9]">
          اسأل المُدرس عن «{session.title}»
        </h3>
        <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#94A3B8]">
          الإجابات تعتمد مباشرة على محتوى الملف وبنفس أسلوب الشرح اللي اخترته.
        </p>
      </div>

      {/* Messages */}
      <div className="study-scroll flex-1 space-y-4 overflow-y-auto px-5 py-5 max-h-[480px]">
        {messages.length === 0 && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
              مش فاهم نقطة معينة أو محتاج مثال إضافي؟ اكتب سؤالك أو اختار من الأسئلة الجاهزة:
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendText(q)}
                  className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-right text-xs font-medium text-[#1F2937] transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#E2E8F0] dark:hover:border-[#4BB5C9]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}
          >
            <div
              dir="auto"
              className={`max-w-[88%] rounded-xl px-4 py-3 text-start text-[14.5px] leading-[1.8] whitespace-pre-line ${
                m.role === 'user'
                  ? 'bg-[#0F5C6E] text-white'
                  : 'border border-[#E5E7EB] bg-[#F8FAFC] text-[#111827] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-end">
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5 text-xs text-[#5B6472] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#94A3B8]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F5C6E]" />
              المُدرس بيكتب الرد...
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B] dark:border-[#7F1D1D] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-[#E5E7EB] p-3 dark:border-[#232B36]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب سؤالك عن الدرس..."
          className="flex-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#0E1116] dark:text-[#F1F5F9]"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="إرسال السؤال"
          className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-[#0F5C6E] text-white transition-colors hover:bg-[#0B4857] disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
