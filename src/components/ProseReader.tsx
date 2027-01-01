interface ProseReaderProps {
  text: string;
  fontScale: number;
  dir?: 'rtl' | 'ltr' | 'auto';
  emptyLabel?: string;
}

export function ProseReader({
  text,
  fontScale,
  dir = 'auto',
  emptyLabel = 'لا يوجد محتوى للعرض في هذا القسم.',
}: ProseReaderProps) {
  const cleaned = (text || '').trim();
  if (!cleaned) {
    return (
      <p className="py-10 text-center text-sm text-[#5B6472] dark:text-[#94A3B8]">
        {emptyLabel}
      </p>
    );
  }

  const blocks = cleaned
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div
      dir={dir}
      className="space-y-5 max-w-[74ch]"
      style={{ fontSize: `${Math.round(15.5 * fontScale)}px`, lineHeight: 1.9 }}
    >
      {blocks.map((block, idx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

        // Single-line numbered section heading (e.g. "1. مقدمة" or "أولاً: ...")
        if (
          lines.length === 1 &&
          lines[0].length < 95 &&
          (/^(\d+[.)\-:]\s+|أول[اًا][: ]|ثاني[اًا][: ]|ثالث[اًا][: ]|رابع[اًا][: ]|خامس[اًا][: ]|ملخص|ملاحظة|تعريف|قانون)/.test(
            lines[0]
          ) ||
            lines[0].endsWith(':'))
        ) {
          return (
            <h3
              key={idx}
              className="pt-4 pb-1 font-bold text-[#111827] border-b border-[#E5E7EB] dark:text-[#F1F5F9] dark:border-[#232B36]"
              style={{
                fontFamily: "'Cairo', 'IBM Plex Sans Arabic', sans-serif",
                fontSize: `${Math.round(18.5 * fontScale)}px`,
              }}
            >
              {lines[0]}
            </h3>
          );
        }

        // List block if most lines start with -, •, *, or numbers
        const listLines = lines.filter((l) => /^([-•*–]|\d+[.)])\s+/.test(l));
        if (lines.length >= 2 && listLines.length >= lines.length - 1) {
          const maybeHeading = !/^([-•*–]|\d+[.)])\s+/.test(lines[0]) ? lines[0] : null;
          const items = maybeHeading ? lines.slice(1) : lines;
          return (
            <div key={idx} className="space-y-2.5">
              {maybeHeading && (
                <h4
                  className="font-semibold text-[#111827] dark:text-[#F1F5F9]"
                  style={{ fontFamily: "'Cairo', 'IBM Plex Sans Arabic', sans-serif" }}
                >
                  {maybeHeading}
                </h4>
              )}
              <ul className="space-y-2 pr-5 list-disc marker:text-[#0F5C6E] dark:marker:text-[#4BB5C9] text-[#1F2937] dark:text-[#E2E8F0]">
                {items.map((item, iIdx) => (
                  <li key={iIdx}>{item.replace(/^([-•*–]|\d+[.)])\s+/, '')}</li>
                ))}
              </ul>
            </div>
          );
        }

        // Regular paragraph (preserving single line breaks for bilingual or formula layout)
        return (
          <p
            key={idx}
            className="whitespace-pre-line text-[#1F2937] dark:text-[#E2E8F0]"
          >
            {block}
          </p>
        );
      })}
    </div>
  );
}
