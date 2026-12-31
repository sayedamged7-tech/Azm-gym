import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { Crown, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { FITNESS_IMAGES } from '../data/fitness';
import { auth, googleProvider } from '../firebase';

function translateFirebaseAuthError(code: string): string {
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'تسجيل الدخول بالإيميل وكلمة السر غير مفعّل بعد في Firebase Console — فعّله من Authentication → Sign-in method → Email/Password.';
    case 'auth/email-already-in-use':
      return 'الإيميل ده مسجّل بالفعل — استخدم تبويب «تسجيل الدخول».';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/weak-password':
      return 'كلمة السر ضعيفة — استخدم 6 أحرف أو أرقام على الأقل.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'البريد الإلكتروني أو كلمة السر غير صحيحة.';
    case 'auth/too-many-requests':
      return 'محاولات كثيرة متتالية — انتظر قليلًا ثم حاول مرة أخرى.';
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال — تحقق من اتصال الإنترنت.';
    default:
      return 'حدث خطأ أثناء تسجيل الدخول. تأكد من بياناتك وحاول مرة أخرى.';
  }
}

export function AuthGateView() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (mode === 'signup') {
        const cleanName = name.trim();
        if (cleanName.length < 2) {
          setError('اكتب اسمك (حرفين على الأقل).');
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });
        await sendEmailVerification(cred.user);
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      setError(translateFirebaseAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    setInfo(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('اكتب بريدك الإلكتروني أولًا لإرسال رابط إعادة تعيين كلمة السر.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setInfo('تم إرسال رابط إعادة تعيين كلمة السر إلى بريدك الإلكتروني.');
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      setError(translateFirebaseAuthError(code));
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      setError(translateFirebaseAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="grid min-h-screen bg-[#0D100F] text-[#F5F6F2] lg:grid-cols-12">
      {/* Right Visual Hero Panel */}
      <div className="relative hidden overflow-hidden border-l border-[#232B26] lg:col-span-6 lg:block">
        <img
          src={FITNESS_IMAGES.hero}
          alt="صالة جيم حديثة مظلمة"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D100F] via-[#0D100F]/55 to-[#0D100F]/30" />
        <div className="absolute inset-x-10 bottom-12 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#D4F542]">
            <Crown className="h-4 w-4" />
            <span>عزم VIP — حساب سحابي مستقل لكل مستخدم</span>
          </div>
          <h2 className="text-4xl font-extrabold leading-tight text-[#F5F6F2]">
            تمرينك، تغذيتك، ووزنك محفوظين في حسابك الخاص فقط.
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-[#CBD3CD]">
            كل حساب معزول تمامًا عبر Firebase Authentication وFirestore ولا تظهر بياناتك لأي
            مستخدم آخر. بيانات جسمك بتتحدد أول مرة فقط وتُحفظ داخل صفحة حسابك.
          </p>
        </div>
      </div>

      {/* Left Auth Form Panel */}
      <div className="flex flex-col items-center justify-center p-5 sm:p-8 lg:col-span-6">
        <div className="w-full max-w-md space-y-6">
          <div>
            <p className="text-2xl font-extrabold tracking-tight text-[#F5F6F2]">عزم</p>
            <h1 className="mt-3 text-2xl font-extrabold text-[#F5F6F2]">
              {mode === 'signup' ? 'أنشئ حسابك بالإيميل' : 'تسجيل الدخول إلى حسابك'}
            </h1>
            <p className="mt-1.5 text-sm text-[#9EA8A1]">
              {mode === 'signup'
                ? 'سجّل بإيميلك وكلمة السر ليتم حفظ تمارينك وتغذيتك ووزنك بشكل مستقل.'
                : 'ادخل بإيميلك وكلمة السر لمتابعة خطتك المحفوظة على السحابة.'}
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-xl border border-[#232B26] bg-[#151A17] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              className={`rounded-lg py-2.5 text-xs font-extrabold transition-colors ${
                mode === 'login'
                  ? 'bg-[#D4F542] text-[#0D100F]'
                  : 'text-[#9EA8A1] hover:text-white'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
                setInfo(null);
              }}
              className={`rounded-lg py-2.5 text-xs font-extrabold transition-colors ${
                mode === 'signup'
                  ? 'bg-[#D4F542] text-[#0D100F]'
                  : 'text-[#9EA8A1] hover:text-white'
              }`}
            >
              حساب جديد
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-[#232B26] bg-[#151A17] p-6"
          >
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-medium text-[#A3ADA6]"
                >
                  الاسم
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F7972]" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: أحمد محمد"
                    className="w-full rounded-xl border border-[#2B352F] bg-[#0D100F] py-3 pr-10 pl-3 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium text-[#A3ADA6]"
              >
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F7972]" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="font-mono-num w-full rounded-xl border border-[#2B352F] bg-[#0D100F] py-3 pr-10 pl-3 text-right text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="text-xs font-medium text-[#A3ADA6]"
                >
                  كلمة السر (6 خانات فأكثر)
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    className="text-[11px] font-semibold text-[#D4F542] hover:underline"
                  >
                    نسيت كلمة السر؟
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F7972]" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="font-mono-num w-full rounded-xl border border-[#2B352F] bg-[#0D100F] py-3 pr-10 pl-3 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs leading-relaxed text-red-300">
                {error}
              </p>
            )}
            {info && (
              <p className="rounded-lg border border-[#D4F542]/40 bg-[#1B2415] px-3 py-2 text-xs leading-relaxed text-[#D4F542]">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#D4F542] px-5 py-3.5 text-sm font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530] disabled:opacity-60"
            >
              {loading
                ? 'جاري الاتصال...'
                : mode === 'signup'
                  ? 'إنشاء حساب جديد'
                  : 'دخول لحسابي'}
            </button>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#232B26]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#151A17] px-3 text-[11px] text-[#7F8A82]">أو</span>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full rounded-xl border border-[#2A352D] bg-[#0D100F] px-5 py-3 text-xs font-bold text-[#F5F6F2] transition-colors hover:border-[#D4F542] disabled:opacity-60"
            >
              المتابعة باستخدام حساب Google
            </button>
          </form>

          <div className="flex items-center gap-2 text-xs text-[#7F8A82]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4F542]" />
            <span>
              الحسابات والبيانات محمية بقواعد عزل صارمة في Firebase Auth وCloud Firestore.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
