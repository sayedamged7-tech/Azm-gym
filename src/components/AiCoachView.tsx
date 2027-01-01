import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  GOAL_OPTIONS,
  type CalculatedPlan,
  type UserProfile,
} from '../data/fitness';

interface AiCoachViewProps {
  profile: UserProfile;
  plan: CalculatedPlan;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: string;
}

const CHAT_STORAGE_KEY = 'azm_ai_chat_v1';

function buildStarterSuggestions(profile: UserProfile): string[] {
  const isFemale = profile.gender === 'female';
  const isHome = profile.workoutLocation === 'home';

  if (isHome && isFemale) {
    return [
      'اعملي جدول تخسيس في البيت 4 أيام يناسب وزني وجسمي',
      'إزاي أخس منطقة البطن والأرداف بأكل مصري اقتصادي؟',
      'تمارين خفيفة للبيت لو عندي وجع بسيط في الركبة؟',
      'إيه أفضل عشا مشبع وقليل السعرات في البيت؟',
    ];
  }
  if (isHome) {
    return [
      'اعملي جدول تخسيس في البيت بدون أي فلوس أو أدوات',
      'إزاي أقوي السواعد والضهر في البيت بفوطة بس؟',
      'ليه وزني ثابت الأسبوع ده رغم الالتزام؟',
      'وجبات مصرية اقتصادية عالية البروتين للتنشيف',
    ];
  }
  if (isFemale) {
    return [
      'إزاي أعمل نظام تخسيس آمن للبنات بدون ما أتعب أو يقع شعري؟',
      'إيه أحسن تمارين لنحت الخصر والأرداف في الجيم؟',
      'بديل مصري اقتصادي للفراخ في الغداء؟',
      'هل طبيعي وزني يزيد شوية قبل الدورة الشهرية؟',
    ];
  }
  return [
    'اشرحلي تحليل جسمي ونسبة الدهون الحالية ببساطة',
    'أحسن خطة لخسارة دهون البطن مع الحفاظ على العضل',
    'بديل اقتصادي للعشاء يشبعني من غير ما أبوظ سعراتي',
    'إزاي أظبط تمرينة السواعد مع التمرين الأسبوعي؟',
  ];
}

export function AiCoachView({ profile, plan }: AiCoachViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as ChatMessage[];
      return Array.isArray(parsed) ? parsed.slice(-30) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  const goalLabel = GOAL_OPTIONS.find((g) => g.key === profile.goal)?.label ?? '';
  const suggestions = buildStarterSuggestions(profile);

  const sendMessage = async (textRaw: string) => {
    const text = textRaw.trim();
    if (!text || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.slice(-14).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          context: {
            gender: profile.gender,
            age: profile.age,
            heightCm: profile.heightCm,
            weightKg: profile.currentWeightKg,
            targetWeightKg: profile.targetWeightKg,
            goal: profile.goal,
            workoutLocation: profile.workoutLocation,
            daysPerWeek: profile.daysPerWeek,
            targetCalories: plan.targetCalories,
            proteinG: plan.proteinG,
            bodyFatPct: plan.bodyFatPct,
            leanMassKg: plan.leanMassKg,
            bmi: plan.bmi,
            waistToHeightRatio: plan.waistToHeightRatio,
            hasMedicalCondition: profile.hasMedicalCondition,
            medicalNotes: profile.medicalNotes || '',
          },
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setError(data.error || 'تعذّر الحصول على رد من المدرب الذكي حاليًا — جرب تاني.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply || '',
          createdAt: new Date().toLocaleTimeString('ar-EG', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch {
      setError('مفيش اتصال بالإنترنت حاليًا — المدرب الذكي محتاج نت، وباقي البرنامج شغال أوفلاين.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2B372E] bg-[#151A17] p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4F542]">
            <Sparkles className="h-3.5 w-3.5" />
            مدرب عزم الذكي (فاهم بيانات جسمك)
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-[#F5F6F2] sm:text-3xl">
            اسأل المدرب الذكي عن أي تمرين أو دايت
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A3ADA6] sm:text-sm">
            يرد عليك باللهجة المصرية حسب وزنك وطولك وجنسك ومكان تمرينك ({profile.workoutLocation === 'home' ? 'في البيت' : 'في الجيم'}) وحالتك الصحية.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#2A352D] bg-[#0D100F] px-4 py-2.5 text-xs font-bold text-[#CBD3CD] hover:border-[#D4F542] hover:text-[#D4F542]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            محادثة جديدة
          </button>
        )}
      </section>

      {/* Live Body Context Strip */}
      <section className="flex flex-wrap items-center gap-2 rounded-xl border border-[#232B26] bg-[#101512] px-4 py-3 text-xs text-[#A3ADA6]">
        <span className="font-bold text-[#D4F542]">البيانات التي يراها المدرب:</span>
        <span>{profile.gender === 'female' ? 'أنثى' : 'ذكر'}</span>
        <span>·</span>
        <span className="font-mono-num">{profile.currentWeightKg} كجم → {profile.targetWeightKg} كجم</span>
        <span>·</span>
        <span>{goalLabel}</span>
        <span>·</span>
        <span>{profile.workoutLocation === 'home' ? 'تمارين بيت (بدون أدوات)' : 'تمارين جيم'}</span>
        <span>·</span>
        <span className="font-mono-num">دهون ~{plan.bodyFatPct}%</span>
        <span>·</span>
        <span className="font-mono-num">{plan.targetCalories} سعرة</span>
        <span>·</span>
        <span className={profile.hasMedicalCondition ? 'font-bold text-amber-300' : 'text-[#D4F542]'}>
          {profile.hasMedicalCondition ? 'حالة صحية تحتاج مراعاة' : 'سليم بدون أمراض'}
        </span>
      </section>

      {/* Chat Panel */}
      <section className="flex flex-col overflow-hidden rounded-2xl border border-[#232B26] bg-[#151A17]">
        <div className="min-h-[340px] max-h-[520px] flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {messages.length === 0 ? (
            <div className="space-y-5 py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4F542]/30 bg-[#1B2415] text-[#D4F542]">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div>
                <p className="text-base font-bold text-[#F5F6F2]">
                  أهلاً بك يا {profile.name || 'بطل عزم'}! أنا جاهز أساعدك.
                </p>
                <p className="mt-1 text-xs text-[#9EA8A1]">
                  اختر سؤالًا جاهزًا أو اكتب أي استفسار عن التخسيس، الأكل المصري، أو التمارين.
                </p>
              </div>

              <div className="mx-auto grid max-w-2xl grid-cols-1 gap-2.5 text-right sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void sendMessage(s)}
                    className="rounded-xl border border-[#28332C] bg-[#0D100F] px-4 py-3 text-xs font-semibold leading-relaxed text-[#D8DFDA] transition-colors hover:border-[#D4F542] hover:text-[#D4F542]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                    msg.role === 'user'
                      ? 'bg-[#D4F542] text-[#0D100F] font-semibold'
                      : 'border border-[#2A352D] bg-[#0D100F] text-[#E6ECE8]'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <p
                    className={`mt-1.5 text-[10px] ${
                      msg.role === 'user' ? 'text-[#0D100F]/70' : 'text-[#7F8A82]'
                    }`}
                  >
                    {msg.role === 'user' ? 'أنت' : 'مدرب عزم AI'} · {msg.createdAt}
                  </p>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-end">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#2A352D] bg-[#0D100F] px-4 py-3 text-xs text-[#D4F542]">
                <Loader2 className="h-4 w-4 animate-spin" />
                المدرب بيكتبلك الرد...
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2.5 border-t border-[#232B26] bg-[#111613] p-4"
        >
          <textarea
            rows={1}
            maxLength={1500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder="اكتب سؤالك للمدرب الذكي (مثال: أكل إيه قبل التمرين؟ أو عاوز بديل للضغط)..."
            className="flex-1 resize-none rounded-xl border border-[#2A352D] bg-[#0D100F] px-4 py-3 text-sm text-[#F5F6F2] placeholder-[#717C75] focus:border-[#D4F542] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D4F542] px-5 text-xs font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530] disabled:opacity-45"
            aria-label="إرسال السؤال"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">إرسال</span>
          </button>
        </form>
      </section>

      {/* Safety note */}
      <p className="flex items-center gap-2 text-[11px] text-[#88938B]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4F542]" />
        إجابات المدرب الذكي إرشادية للرياضة والتغذية العامة، وليست بديلاً عن استشارة طبيب أو أخصائي تغذية في حال وجود أي مرض أو إصابة.
      </p>
    </div>
  );
}
