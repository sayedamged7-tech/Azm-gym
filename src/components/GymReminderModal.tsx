import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Clock, Crown, X } from 'lucide-react';
import {
  todayIso,
  type GymReminderSettings,
  type WorkoutDay,
} from '../data/fitness';
import { playCoachTone, sendBrowserNotification } from '../utils/coachAudio';

interface GymReminderModalProps {
  settings: GymReminderSettings;
  todayWorkout: WorkoutDay;
  goalLabel: string;
  forceOpenArrival: boolean;
  onClearForceArrival: () => void;
  onUpdateSettings: (patch: Partial<GymReminderSettings>) => void;
  onConfirmArrivedAndStart: () => void;
}

export function GymReminderModal({
  settings,
  todayWorkout,
  goalLabel,
  forceOpenArrival,
  onClearForceArrival,
  onUpdateSettings,
  onConfirmArrivedAndStart,
}: GymReminderModalProps) {
  const [preBannerVisible, setPreBannerVisible] = useState(false);
  const [arrivalVisible, setArrivalVisible] = useState(false);

  useEffect(() => {
    if (forceOpenArrival) {
      setArrivalVisible(true);
      if (settings.soundEnabled) playCoachTone('reminder');
      onClearForceArrival();
    }
  }, [forceOpenArrival, onClearForceArrival, settings.soundEnabled]);

  useEffect(() => {
    if (!settings.enabled) return;

    const checkSchedule = () => {
      const now = new Date();
      const iso = todayIso();
      const dayOfWeek = now.getDay();
      if (!settings.activeDays.includes(dayOfWeek)) return;
      if (settings.lastCheckedInDate === iso) return;
      if (settings.snoozeUntilMs && Date.now() < settings.snoozeUntilMs) return;

      const [hh, mm] = settings.gymTime.split(':').map(Number);
      if (Number.isNaN(hh) || Number.isNaN(mm)) return;

      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const targetMinutes = hh * 60 + mm;
      const preMinutes = targetMinutes - settings.leadMinutes;

      // Pre-gym reminder before arriving
      if (
        nowMinutes >= preMinutes &&
        nowMinutes < targetMinutes &&
        settings.lastPreNotifiedDate !== iso
      ) {
        onUpdateSettings({ lastPreNotifiedDate: iso });
        setPreBannerVisible(true);
        if (settings.soundEnabled) playCoachTone('reminder');
        const preText = `تذكير الجيم من عزم VIP: باقي ${settings.leadMinutes} دقيقة على معادك (${settings.gymTime}). جهّز المية والكرياتين وتمرينك: ${todayWorkout.title}`;
        void sendBrowserNotification('عزم VIP — تذكير الجيم', preText);
      }

      // Arrival check-in prompt (when reaching gym time, up to 4 hours after)
      if (
        nowMinutes >= targetMinutes &&
        nowMinutes <= targetMinutes + 240 &&
        settings.lastArrivalShownDate !== iso
      ) {
        onUpdateSettings({ lastArrivalShownDate: iso, snoozeUntilMs: null });
        setPreBannerVisible(false);
        setArrivalVisible(true);
        if (settings.soundEnabled) playCoachTone('reminder');
        void sendBrowserNotification(
          'وصلت الجيم؟ اضغط أوك لبدء تمرينك!',
          `تمرين اليوم جاهز حسب هدفك (${goalLabel}): ${todayWorkout.title}`
        );
      }
    };

    checkSchedule();
    const id = window.setInterval(checkSchedule, 15000);
    return () => window.clearInterval(id);
  }, [settings, todayWorkout.title, goalLabel, onUpdateSettings]);

  const handleConfirmOk = () => {
    setArrivalVisible(false);
    setPreBannerVisible(false);
    onUpdateSettings({
      lastCheckedInDate: todayIso(),
      snoozeUntilMs: null,
    });
    onConfirmArrivedAndStart();
  };

  const handleSnooze = () => {
    setArrivalVisible(false);
    onUpdateSettings({
      snoozeUntilMs: Date.now() + 10 * 60 * 1000,
      lastArrivalShownDate: '',
    });
  };

  const handleRestDay = () => {
    setArrivalVisible(false);
    onUpdateSettings({
      lastCheckedInDate: todayIso(),
      snoozeUntilMs: null,
    });
  };

  return (
    <>
      {/* Pre-Gym Reminder Top Banner */}
      {preBannerVisible && !arrivalVisible && (
        <div
          dir="rtl"
          className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-[560px] rounded-2xl border border-[#D4F542]/50 bg-[#151C14] p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4F542] text-[#0D100F]">
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#F5F6F2]">
                  قرّب معاد الجيم يا بطل!
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#B2BDB5]">
                  باقي {settings.leadMinutes} دقيقة على معادك ({settings.gymTime}). جهّز المية
                  والكرياتين — تمرينك النهارده: <span className="text-[#D4F542]">{todayWorkout.title}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPreBannerVisible(false);
                      setArrivalVisible(true);
                    }}
                    className="rounded-lg bg-[#D4F542] px-3.5 py-1.5 text-xs font-bold text-[#0D100F] hover:bg-[#C3E530]"
                  >
                    وصلت الجيم بدري
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreBannerVisible(false)}
                    className="rounded-lg border border-[#2A352D] px-3 py-1.5 text-xs text-[#A3ADA6] hover:text-white"
                  >
                    تمام، فهمت
                  </button>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPreBannerVisible(false)}
              className="text-[#88938B] hover:text-white"
              aria-label="إغلاق التذكير"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Arrival Check-In Confirmation Modal ("لما يوصل يعمل اوك") */}
      {arrivalVisible && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تأكيد الوصول للجيم"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#D4F542]/50 bg-[#151A17] p-6 text-center shadow-2xl sm:p-7">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D4F542] text-[#0D100F]">
              <Crown className="h-7 w-7" />
            </div>

            <p className="mt-4 text-xs font-bold text-[#D4F542]">رسالة تذكير الجيم VIP</p>
            <h2 className="mt-1.5 text-2xl font-extrabold text-[#F5F6F2]">
              وصلت الجيم؟ جاهز تبدأ؟
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">
              اضغط <strong className="text-[#F5F6F2]">أوك</strong> عشان يفتحلك الكوتش تمرينة النهارده
              فورًا بالمؤقت والعبارات التحفيزية بين كل تمرين.
            </p>

            <div className="mt-5 rounded-xl border border-[#232B26] bg-[#0D100F] p-4 text-right">
              <div className="flex items-center justify-between text-xs text-[#9EA8A1]">
                <span>تمرينك التلقائي ({goalLabel})</span>
                <span className="font-mono-num flex items-center gap-1 text-[#D4F542]">
                  <Clock className="h-3.5 w-3.5" />
                  {todayWorkout.exercises.length} تمارين
                </span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#F5F6F2]">{todayWorkout.title}</p>
            </div>

            <button
              type="button"
              onClick={handleConfirmOk}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4F542] px-6 py-3.5 text-sm font-extrabold text-[#0D100F] transition-colors hover:bg-[#C3E530]"
            >
              <CheckCircle2 className="h-5 w-5" />
              أوك، وصلت الجيم — ابدأ تمريني
            </button>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSnooze}
                className="rounded-xl border border-[#2A352D] bg-[#0D100F] px-3 py-2.5 text-xs font-semibold text-[#CBD3CD] hover:border-[#D4F542]"
              >
                تأجيل 10 دقائق
              </button>
              <button
                type="button"
                onClick={handleRestDay}
                className="rounded-xl border border-[#2A352D] bg-[#0D100F] px-3 py-2.5 text-xs font-semibold text-[#9EA8A1] hover:text-white"
              >
                اليوم راحة
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
