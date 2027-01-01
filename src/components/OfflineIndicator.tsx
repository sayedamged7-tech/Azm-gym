import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      dir="rtl"
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#FCD34D] bg-[#FFFBEB] px-4 py-2.5 text-[#78350F] shadow-sm dark:border-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A] no-print"
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-center gap-2 text-xs font-medium sm:text-sm">
        <WifiOff className="h-4 w-4 shrink-0" />
        <span>
          أنت الآن بدون إنترنت — ملفاتك المحفوظة والشرح وبطاقات الحفظ والاختبارات وحاسبة النجاح
          شغالة أوفلاين. تحليل ملف جديد بالذكاء الاصطناعي يحتاج إنترنت.
        </span>
      </div>
    </div>
  );
}
