import { LogIn, LogOut, Pencil, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatBytesArabic } from '../services/studyApi';
import { PWAInstallButton } from './PWAInstallButton';
import {
  DIALECT_LABELS,
  LEVEL_LABELS,
  type SourceType,
  type StudentProfile,
  type StudySession,
} from '../types';

const LIBRARY_IMAGE_PATH = '/src/assets/images/library_notebooks_1798795384748.jpg';

interface LibraryViewProps {
  studentProfile: StudentProfile | null;
  onEditProfile: () => void;
  sessions: StudySession[];
  onOpenSession: (session: StudySession) => void;
  onDeleteSession: (sessionId: string) => void;
  onGoUpload: () => void;
  userEmail: string | null;
  userName: string | null;
  isSigningIn: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function LibraryView({
  studentProfile,
  onEditProfile,
  sessions,
  onOpenSession,
  onDeleteSession,
  onGoUpload,
  userEmail,
  userName,
  isSigningIn,
  authError,
  onSignIn,
  onSignOut,
}: LibraryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | SourceType>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sessions.filter((s) => {
      if (filterType !== 'all' && s.sourceType !== filterType) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.subject.toLowerCase().includes(q) ||
        s.sourceName.toLowerCase().includes(q)
      );
    });
  }, [sessions, searchTerm, filterType]);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
      {/* Editorial Banner */}
      <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white dark:border-[#232B36] dark:bg-[#151A22]">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#0F5C6E] dark:text-[#4BB5C9]">
                مكتبة المذاكرة الشخصية
              </p>
              <h1 className="mt-2 text-2xl font-extrabold text-[#111827] sm:text-3xl dark:text-[#F1F5F9]">
                كل ملفاتك وملخصاتك واختباراتك في مكان واحد
              </h1>
              <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#5B6472] dark:text-[#94A3B8]">
                تُحفظ جلساتك تلقائيًا على جهازك — وسجّل دخولك بحساب جوجل لحفظها ومزامنتها على أي
                جهاز تاني قبل الامتحان.
              </p>
              {studentProfile && (
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#374151] dark:text-[#CBD5E1]">
                  <span className="font-bold">{studentProfile.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{studentProfile.faculty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{studentProfile.university}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num" dir="ltr">
                    {studentProfile.phone}
                  </span>
                  <button
                    type="button"
                    onClick={onEditProfile}
                    className="inline-flex items-center gap-1 font-semibold text-[#0F5C6E] hover:underline cursor-pointer dark:text-[#4BB5C9]"
                  >
                    <Pencil className="h-3 w-3" />
                    تعديل بياناتي
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {userEmail ? (
                <div className="flex flex-wrap items-center gap-4">
                  <div className="text-xs text-[#374151] dark:text-[#CBD5E1]">
                    <span className="font-bold">{userName || 'طالب'}</span>
                    <span className="mx-1.5 text-[#9CA3AF]">·</span>
                    <span className="text-[#5B6472] dark:text-[#94A3B8]">{userEmail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] cursor-pointer dark:border-[#2B3544] dark:text-[#CBD5E1]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    تسجيل خروج
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F5C6E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  {isSigningIn ? 'جارٍ تسجيل الدخول...' : 'حفظ ومزامنة بحساب جوجل'}
                </button>
              )}
              <PWAInstallButton variant="primary" />
              {authError && (
                <p className="w-full text-xs text-[#B91C1C] dark:text-[#F87171]">{authError}</p>
              )}
            </div>
          </div>

          <div className="relative min-h-[180px] bg-[#EEF1F5] md:col-span-5 dark:bg-[#1C232E]">
            {!bannerFailed ? (
              <img
                src={LIBRARY_IMAGE_PATH}
                alt="بطاقات مراجعة ودفاتر مذاكرة مرتبة"
                referrerPolicy="no-referrer"
                onError={() => setBannerFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-sm text-[#5B6472]">
                مكتبة المذاكرة
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1F5] p-1 self-start dark:bg-[#1C232E]">
          {(
            [
              ['all', 'الكل'],
              ['pdf', 'PDF'],
              ['image', 'صور'],
              ['text', 'نصوص'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterType(id)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                filterType === id
                  ? 'bg-white text-[#111827] shadow-xs dark:bg-[#0E1116] dark:text-[#F1F5F9]'
                  : 'text-[#5B6472] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:w-72">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث باسم الدرس أو المادة..."
            className="w-full rounded-lg border border-[#E5E7EB] bg-white py-2 pr-9 pl-3 text-sm text-[#111827] outline-none focus:border-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#F1F5F9]"
          />
        </label>
      </div>

      {/* Sessions Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E5E7EB] bg-white px-6 py-16 text-center dark:border-[#232B36] dark:bg-[#151A22]">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F1F5F9]">
            {sessions.length === 0 ? 'مكتبتك فاضية حاليًا' : 'مفيش نتائج مطابقة للبحث'}
          </h2>
          <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#94A3B8]">
            {sessions.length === 0
              ? 'ارفع أول ملف PDF عشان يظهر هنا مع الشرح والترجمة والأسئلة.'
              : 'جرّب تغيير كلمة البحث أو الفلتر.'}
          </p>
          {sessions.length === 0 && (
            <button
              type="button"
              onClick={onGoUpload}
              className="mt-5 rounded-lg bg-[#0F5C6E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B4857] cursor-pointer"
            >
              ارفع أول ملف الآن
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <article
              key={s.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#0F5C6E] dark:border-[#232B36] dark:bg-[#151A22] dark:hover:border-[#4BB5C9]"
            >
              <button
                type="button"
                onClick={() => onOpenSession(s)}
                className="text-right cursor-pointer"
              >
                <p className="text-xs text-[#5B6472] dark:text-[#94A3B8]">
                  {s.subject || 'مادة عامة'} ·{' '}
                  {s.sourceType === 'pdf' ? 'PDF' : s.sourceType === 'image' ? 'صورة' : 'نص'} ·{' '}
                  {LEVEL_LABELS[s.level]}
                </p>
                <h2 className="mt-1.5 text-base font-bold text-[#111827] line-clamp-2 dark:text-[#F1F5F9]">
                  {s.title}
                </h2>
                <p className="mt-2 text-xs text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
                  {DIALECT_LABELS[s.dialect]} · {formatBytesArabic(s.fileSizeBytes)} ·{' '}
                  {s.quizCount > 0 ? `أفضل نتيجة ${s.bestScorePct}%` : 'بدون اختبار بعد'}
                </p>
              </button>

              <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-3.5 text-xs dark:border-[#232B36]">
                <button
                  type="button"
                  onClick={() => onOpenSession(s)}
                  className="font-semibold text-[#0F5C6E] hover:underline cursor-pointer dark:text-[#4BB5C9]"
                >
                  افتح المذاكرة
                </button>

                {confirmDeleteId === s.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSession(s.id);
                        setConfirmDeleteId(null);
                      }}
                      className="font-semibold text-[#B91C1C] cursor-pointer dark:text-[#F87171]"
                    >
                      تأكيد الحذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-[#5B6472] cursor-pointer dark:text-[#94A3B8]"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(s.id)}
                    aria-label="حذف الجلسة"
                    className="inline-flex items-center gap-1 text-[#5B6472] transition-colors hover:text-[#B91C1C] cursor-pointer dark:text-[#94A3B8]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    حذف
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
