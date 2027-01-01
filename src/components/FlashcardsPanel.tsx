import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Flashcard } from '../types';

interface FlashcardsPanelProps {
  cards: Flashcard[];
  masteredIds: string[];
  onToggleMastered: (cardId: string) => void;
}

export function FlashcardsPanel({
  cards,
  masteredIds,
  onToggleMastered,
}: FlashcardsPanelProps) {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [cursor, setCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const safeOrder = useMemo(() => {
    if (order.length === cards.length) return order;
    return cards.map((_, i) => i);
  }, [cards, order]);

  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-12 text-center dark:border-[#232B36] dark:bg-[#151A22]">
        <p className="text-base font-bold text-[#111827] dark:text-[#F1F5F9]">
          لا توجد بطاقات مراجعة لهذا الملف بعد
        </p>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#94A3B8]">
          جرّب إعادة تحليل الملف أو اسأل المُدرس الذكي لإعداد ملخص حفظ سريع.
        </p>
      </div>
    );
  }

  const safeCursor = Math.min(cursor, safeOrder.length - 1);
  const currentCard = cards[safeOrder[safeCursor]];
  const isMastered = masteredIds.includes(currentCard.id);
  const masteredCount = cards.filter((c) => masteredIds.includes(c.id)).length;

  const goTo = (nextIdx: number) => {
    setFlipped(false);
    setCursor((nextIdx + safeOrder.length) % safeOrder.length);
  };

  const shuffleDeck = () => {
    const arr = [...safeOrder];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setOrder(arr);
    setCursor(0);
    setFlipped(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5B6472] font-mono-num dark:text-[#94A3B8]">
        <span>
          بطاقة {safeCursor + 1} من {cards.length} · تم إتقان {masteredCount} من {cards.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={shuffleDeck}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 font-medium text-[#374151] transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            خلط
          </button>
          <button
            type="button"
            onClick={() => {
              setOrder(cards.map((_, i) => i));
              setCursor(0);
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 font-medium text-[#374151] transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#CBD5E1]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            الترتيب الأصلي
          </button>
        </div>
      </div>

      {/* Flip Card */}
      <button
        type="button"
        onClick={() => setFlipped((prev) => !prev)}
        className={`flex min-h-[260px] w-full flex-col items-center justify-center rounded-xl border p-8 text-center transition-all duration-200 cursor-pointer ${
          flipped
            ? 'border-[#0F5C6E]/45 bg-[#E8F3F5]/45 dark:border-[#4BB5C9]/45 dark:bg-[#0F5C6E]/15'
            : 'border-[#E5E7EB] bg-white hover:border-[#0F5C6E] dark:border-[#232B36] dark:bg-[#151A22] dark:hover:border-[#4BB5C9]'
        }`}
      >
        <span className="text-xs font-medium text-[#5B6472] dark:text-[#94A3B8]">
          {flipped ? 'الإجابة · اضغط للرجوع للسؤال' : 'السؤال أو المصطلح · اضغط لإظهار الإجابة'}
        </span>
        <p
          dir="auto"
          className="mt-5 max-w-[46ch] text-xl font-bold leading-relaxed text-[#111827] dark:text-[#F1F5F9]"
          style={{ fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif" }}
        >
          {flipped ? currentCard.back : currentCard.front}
        </p>
      </button>

      {/* Progress Track */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-[#232B36]">
        <div
          className="h-full bg-[#0F5C6E] transition-all duration-200 dark:bg-[#4BB5C9]"
          style={{ width: `${Math.round((masteredCount / cards.length) * 100)}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(safeCursor - 1)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#111827] transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#F1F5F9]"
        >
          <ChevronRight className="h-4 w-4" />
          السابقة
        </button>

        <button
          type="button"
          onClick={() => onToggleMastered(currentCard.id)}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-5 text-sm font-semibold transition-colors cursor-pointer ${
            isMastered
              ? 'border-[#0F766E] bg-[#0F766E] text-white'
              : 'border-[#E5E7EB] bg-white text-[#0F766E] hover:bg-[#F0FDFA] dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#2DD4BF]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isMastered ? 'تم حفظها وإتقانها' : 'علّم كمتقَن'}
        </button>

        <button
          type="button"
          onClick={() => goTo(safeCursor + 1)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#111827] transition-colors hover:border-[#0F5C6E] cursor-pointer dark:border-[#2B3544] dark:bg-[#151A22] dark:text-[#F1F5F9]"
        >
          التالية
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
