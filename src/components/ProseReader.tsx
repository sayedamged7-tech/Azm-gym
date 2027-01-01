interface ProseReaderProps {
  text: string;
  fontScale: number;
  dir?: 'rtl' | 'ltr' | 'auto';
  emptyLabel?: string;
}

const ARABIC_CLARIFICATION_RE = /^(?:توضيح\s+بالعربي|توضيح\s+عربي|توضيح|بالعربي|شرح\s+بالعربي)\s*[:：\-]/;
const ARABIC_CHARS_RE = /[\u0600-\u06FF]/g;
const LATIN_CHARS_RE = /[A-Za-z]/g;

function detectLineDir(line: string, fallback: 'rtl' | 'ltr' | 'auto'): 'rtl' | 'ltr' {
  if (fallback === 'ltr') return 'ltr';
  if (fallback === 'rtl') return 'rtl';
  if (ARABIC_CLARIFICATION_RE.test(line)) return 'rtl';
  const ar = (line.match(ARABIC_CHARS_RE) || []).length;
  const en = (line.match(LATIN_CHARS_RE) || []).length;
  if (en > ar) return 'ltr';
  return 'rtl';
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
      className="space-y-5 max-w-[74ch]"
      style={{ fontSize: `${Math.round(15.5 * fontScale)}px`, lineHeight: 1.85 }}
    >
      {blocks.map((block, idx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

        // Single-line numbered section heading (e.g. "1. Cell Membrane" or "1. مقدمة")
        if (
          lines.length === 1 &&
          lines[0].length < 110 &&
          !ARABIC_CLARIFICATION_RE.test(lines[0]) &&
          (/^(\d+[.)\-:]\s+|Slide\s+\d+|أول[اًا][: ]|ثاني[اًا][: ]|ثالث[اًا][: ]|رابع[اًا][: ]|خامس[اًا][: ]|ملخص|ملاحظة|تعريف|قانون)/i.test(
            lines[0]
          ) ||
            lines[0].endsWith(':'))
        ) {
          const headingDir = detectLineDir(lines[0], dir);
          return (
            <h3
              key={idx}
              dir={headingDir}
              className="pt-4 pb-1.5 font-bold text-[#111827] border-b border-[#E5E7EB] text-start dark:text-[#F1F5F9] dark:border-[#232B36]"
              style={{
                fontFamily:
                  headingDir === 'ltr'
                    ? "'IBM Plex Sans Arabic', system-ui, sans-serif"
                    : "'Cairo', 'IBM Plex Sans Arabic', sans-serif",
                fontSize: `${Math.round(18.5 * fontScale)}px`,
              }}
            >
              {lines[0]}
            </h3>
          );
        }

        // Mixed slide block containing English content + Arabic clarification line(s)
        const hasClarification = lines.some((l) => ARABIC_CLARIFICATION_RE.test(l));
        if (hasClarification) {
          return (
            <div key={idx} className="space-y-2.5">
              {lines.map((line, lIdx) => {
                if (ARABIC_CLARIFICATION_RE.test(line)) {
                  const match = line.match(ARABIC_CLARIFICATION_RE);
                  const prefix = match ? match[0].replace(/[:：\-]\s*$/, '') : 'توضيح بالعربي';
                  const body = line.replace(ARABIC_CLARIFICATION_RE, '').trim();
                  return (
                    <div
                      key={lIdx}
                      dir="rtl"
                      className="rounded-lg bg-[#F1F5F9] px-4 py-2.5 text-right text-[#1F2937] dark:bg-[#1C232E] dark:text-[#E2E8F0]"
                      style={{ fontSize: `${Math.round(14.5 * fontScale)}px`, lineHeight: 1.85 }}
                    >
                      <span className="font-bold text-[#0F5C6E] dark:text-[#4BB5C9]">
                        {prefix}:{' '}
                      </span>
                      <span>{body}</span>
                    </div>
                  );
                }

                const lineDir = detectLineDir(line, dir);
                const isHeading =
                  lIdx === 0 &&
                  line.length < 110 &&
                  /^(\d+[.)\-:]\s+|Slide\s+\d+)/i.test(line);

                if (isHeading) {
                  return (
                    <h3
                      key={lIdx}
                      dir={lineDir}
                      className="pt-3 pb-1 font-bold text-[#111827] border-b border-[#E5E7EB] text-start dark:text-[#F1F5F9] dark:border-[#232B36]"
                      style={{
                        fontSize: `${Math.round(18 * fontScale)}px`,
                      }}
                    >
                      {line}
                    </h3>
                  );
                }

                const isBullet = /^[-•*–]\s+/.test(line);
                if (isBullet) {
                  return (
                    <div
                      key={lIdx}
                      dir={lineDir}
                      className="flex items-start gap-2.5 text-start text-[#1F2937] dark:text-[#E2E8F0]"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F5C6E] dark:bg-[#4BB5C9]" />
                      <span>{line.replace(/^[-•*–]\s+/, '')}</span>
                    </div>
                  );
                }

                return (
                  <p
                    key={lIdx}
                    dir={lineDir}
                    className="text-start text-[#1F2937] dark:text-[#E2E8F0]"
                  >
                    {line}
                  </p>
                );
              })}
            </div>
          );
        }

        // List block if most lines start with -, •, *, or numbers
        const listLines = lines.filter((l) => /^([-•*–]|\d+[.)])\s+/.test(l));
        if (lines.length >= 2 && listLines.length >= lines.length - 1) {
          const maybeHeading = !/^([-•*–]|\d+[.)])\s+/.test(lines[0]) ? lines[0] : null;
          const items = maybeHeading ? lines.slice(1) : lines;
          const listDir = detectLineDir(items.join(' '), dir);
          return (
            <div key={idx} className="space-y-2.5">
              {maybeHeading && (
                <h4
                  dir={detectLineDir(maybeHeading, dir)}
                  className="font-semibold text-start text-[#111827] dark:text-[#F1F5F9]"
                  style={{
                    fontFamily:
                      detectLineDir(maybeHeading, dir) === 'ltr'
                        ? "'IBM Plex Sans Arabic', system-ui, sans-serif"
                        : "'Cairo', 'IBM Plex Sans Arabic', sans-serif",
                  }}
                >
                  {maybeHeading}
                </h4>
              )}
              <ul
                dir={listDir}
                className="space-y-2 ps-5 list-disc marker:text-[#0F5C6E] dark:marker:text-[#4BB5C9] text-start text-[#1F2937] dark:text-[#E2E8F0]"
              >
                {items.map((item, iIdx) => (
                  <li key={iIdx}>{item.replace(/^([-•*–]|\d+[.)])\s+/, '')}</li>
                ))}
              </ul>
            </div>
          );
        }

        // Regular paragraph (preserving single line breaks and auto-direction per paragraph)
        const pDir = detectLineDir(block, dir);
        return (
          <p
            key={idx}
            dir={pDir}
            className="whitespace-pre-line text-start text-[#1F2937] dark:text-[#E2E8F0]"
          >
            {block}
          </p>
        );
      })}
    </div>
  );
}
