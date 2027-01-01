import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { AppView } from '../types';

interface StudyHeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onNewUpload: () => void;
  hasActiveSession: boolean;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'workspace', label: 'مساحة المذاكرة' },
  { id: 'quizzes', label: 'بنك الأسئلة' },
  { id: 'library', label: 'مكتبتي' },
];

export function StudyHeader({
  activeView,
  onNavigate,
  onNewUpload,
}: StudyHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm dark:border-[#232B36] dark:bg-[#0E1116]/95 no-print">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single wordmark text element */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigate('home');
          }}
          className="font-bold text-xl tracking-tight text-[#111827] transition-colors hover:text-[#0F5C6E] whitespace-nowrap shrink-0 cursor-pointer dark:text-[#F1F5F9] dark:hover:text-[#4BB5C9]"
          style={{ fontFamily: "'Cairo', 'IBM Plex Sans Arabic', sans-serif" }}
        >
          مُذاكِر
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0F5C6E] font-semibold dark:text-[#4BB5C9]'
                    : 'text-[#5B6472] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0F5C6E] dark:bg-[#4BB5C9]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: One primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNewUpload();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0F5C6E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4857] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ارفع PDF
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] md:hidden dark:border-[#232B36] dark:text-[#F1F5F9]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation sheet */}
      {mobileOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-5 py-4 md:hidden dark:border-[#232B36] dark:bg-[#151A22]">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigate(item.id);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-right text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E8F3F5] text-[#0F5C6E] font-semibold dark:bg-[#0F5C6E]/20 dark:text-[#4BB5C9]'
                      : 'text-[#5B6472] hover:bg-[#F3F4F6] dark:text-[#94A3B8] dark:hover:bg-[#1C232E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNewUpload();
              }}
              className="mt-2 min-h-[44px] rounded-lg bg-[#0F5C6E] px-4 text-sm font-semibold text-white"
            >
              ارفع ملف PDF جديد
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
