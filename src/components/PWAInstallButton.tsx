import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle';
  className?: string;
}

export function PWAInstallButton({
  variant = 'primary',
  className = '',
}: PWAInstallButtonProps) {
  const { canInstall, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!canInstall && !isIOS)) {
    return null;
  }

  const handleClick = () => {
    if (canInstall) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const buttonStyles =
    variant === 'primary'
      ? 'border border-[#0F5C6E] bg-white text-[#0F5C6E] hover:bg-[#E8F3F5] dark:border-[#4BB5C9] dark:bg-[#0E1116] dark:text-[#4BB5C9] dark:hover:bg-[#0F5C6E]/20'
      : 'border border-[#E5E7EB] bg-white text-[#374151] hover:border-[#0F5C6E] hover:text-[#0F5C6E] dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1] dark:hover:border-[#4BB5C9]';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${buttonStyles} ${className}`}
      >
        <Download className="h-3.5 w-3.5" />
        ثبّت التطبيق على جهازك
      </button>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            dir="rtl"
            className="w-full max-w-sm rounded-xl border border-[#E5E7EB] bg-white p-6 text-right shadow-lg dark:border-[#2B3544] dark:bg-[#151A22]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="ios-install-title"
                className="text-base font-bold text-[#111827] dark:text-[#F1F5F9]"
              >
                تثبيت «مُذاكِر» على الآيفون أو الآيباد
              </h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1 text-[#5B6472] hover:bg-[#F3F4F6] cursor-pointer dark:text-[#94A3B8] dark:hover:bg-[#1C232E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#374151] dark:text-[#CBD5E1]">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-bold font-mono-num text-[#0F5C6E] dark:text-[#4BB5C9]">
                  1.
                </span>
                <span>
                  اضغط على زر المشاركة{' '}
                  <Share className="inline h-4 w-4 align-text-bottom text-[#0F5C6E] dark:text-[#4BB5C9]" />{' '}
                  في شريط متصفح Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-bold font-mono-num text-[#0F5C6E] dark:text-[#4BB5C9]">
                  2.
                </span>
                <span>انزل لأسفل واختار «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-bold font-mono-num text-[#0F5C6E] dark:text-[#4BB5C9]">
                  3.
                </span>
                <span>اضغط «إضافة» — وهتلاقي التطبيق بيفتح أوفلاين من الشاشة الرئيسية.</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#0F5C6E] py-2.5 text-sm font-semibold text-white hover:bg-[#0B4857] cursor-pointer"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
