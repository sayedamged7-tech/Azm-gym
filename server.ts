import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { extractText, getDocumentProxy } from 'unpdf';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL_NAME = 'gemini-3.5-flash-lite';

// In-memory IP rate limiter (30 requests/min)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 30;
const RATE_WINDOW_MS = 60_000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX) return false;
  bucket.count += 1;
  return true;
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

const ALLOWED_PDF_MIME = new Set(['application/pdf']);
const ALLOWED_IMG_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_BASE64_LENGTH = 22_000_000; // ~16MB raw file

const LEVEL_INSTRUCTIONS: Record<string, string> = {
  simple:
    'مستوى مبسط جدًا: اشرح كما لو كنت تخاطب طالبًا يتعرف على الموضوع لأول مرة، بدون مصطلحات معقدة غير مشروحة، مع تشبيهات يومية قريبة.',
  highschool:
    'مستوى ثانوي واضح: اشرح بطريقة منهجية متدرجة تربط الفكرة بالأساسيات وتبرز النقاط التي تتكرر في الامتحانات.',
  university:
    'مستوى جامعي دقيق: حافظ على المصطلحات العلمية الدقيقة بالإنجليزية بين قوسين عند الحاجة مع شرح عميق ومنظم لكل فكرة وسببها.',
  exam:
    'مراجعة ليلة الامتحان: ركز مباشرة على الزبدة، أهم المقارنات، القوانين، التعريفات الحرجة، والفخاخ الشائعة في الامتحانات.',
};

const DIALECT_INSTRUCTIONS: Record<string, string> = {
  egyptian:
    'استخدم عامية مصرية راقية وسهلة جدًا للفهم في التوضيح العربي فقط (زي مدرس مصري شاطر بيبسّط السلايد)، بينما يظل المحتوى الأساسي والمصطلحات والسؤال والإجابة بالإنجليزية كما في الملف.',
  arabic:
    'استخدم اللغة العربية الفصحى المعاصرة السلسة والواضحة في التوضيح العربي فقط، بينما يظل المحتوى الأساسي والمصطلحات والسؤال والإجابة بالإنجليزية كما في الملف.',
  examples:
    'في التوضيح العربي اعتمد على أمثلة واقعية وتشبيهات عملية من الحياة اليومية لتوضيح كل مفهوم، مع بقاء المحتوى الأساسي والسؤال والإجابة بالإنجليزية كما في الملف.',
  academic:
    'في التوضيح العربي استخدم أسلوبًا أكاديميًا منظمًا وواضحًا، مع بقاء المحتوى الأساسي والمصطلحات والسؤال والإجابة بالإنجليزية كما في الملف.',
};

const FOCUS_INSTRUCTIONS: Record<string, string> = {
  explain: 'ركّز على عرض كل سلايد أو جزء من الملف بالإنجليزية بالترتيب مع شرحه الأساسي بالإنجليزية وتوضيح مبسط بالعربية تحته.',
  translate:
    'ركّز على تقديم ترجمة كاملة ودقيقة ومرتبة للمحتوى في حقل translation، بينما يبقى حقل explanation محتفظًا بالسلايدات والشرح الأساسي بالإنجليزية مع توضيح بالعربي تحته.',
  simplify:
    'ركّز على تبسيط الأفكار الصعبة وتحويل الفقرات الطويلة إلى نقاط إنجليزية واضحة للامتحان وتوضيح عربي سلس تحت كل نقطة.',
  formulas:
    'ركّز على استخراج القوانين والتعريفات والمقارنات والشروط بالإنجليزية حرفيًا من الملف مع توضيح عربي مختصر لمتى يُستخدم كل قانون أو مصطلح.',
};

const TARGET_LANG_INSTRUCTIONS: Record<string, string> = {
  ar: 'اكتب حقل translation فقط باللغة العربية (ترجمة كاملة للملف)، أما حقل explanation فيظل السلايد والشرح الأساسي فيه بالإنجليزية مع توضيح بالعربية تحته.',
  en: 'Write the translation in clear, natural English while keeping the explanation slide-by-slide in English with brief Arabic clarification underneath if helpful.',
  bilingual:
    'قدّم حقل translation بشكل ثنائي اللغة مرتب فقرة بفقرة (النص الأصلي ثم الترجمة العربية المقابلة له مباشرة)، مع بقاء explanation بالسلايد الإنجليزي وتوضيح عربي تحته.',
};

const EXAM_TRACK_INSTRUCTIONS: Record<string, string> = {
  written:
    'الهدف الامتحاني الأساسي: أسئلة الريتين والمقالي (Written). ركّز على التعريفات النموذجية بالإنجليزية اللي تاخد الدرجة الكاملة، المقارنات المرتبة، وخطوات الحل أو العناصر المرقّمة بالإنجليزية السهلة في الحفظ والكتابة في ورقة الامتحان.',
  mcq:
    'الهدف الامتحاني الأساسي: أسئلة الاختيار من متعدد (MCQ). ركّز على الكلمات المفتاحية الإنجليزية، الفروق الدقيقة بين المصطلحات المتشابهة، الأرقام والنسب والاستثناءات اللي بتكون مصائد في الاختيارات.',
  truefalse:
    'الهدف الامتحاني الأساسي: أسئلة صح أو خطأ (T / F). ركّز على التكات والجمل الإنجليزية الدقيقة جدًا (keywords like always, only, all, never, except) والتمييز السريع بين True و False.',
  mixed:
    'الهدف الامتحاني الأساسي: امتحان شامل (ريتين + MCQ + T/F). غطِّ التعريفات والنقاط المقالية بالإنجليزية مع إبراز الكلمات المفتاحية ومصائد الاختيارات وصح أو خطأ.',
};

function isMostlyEnglishText(text: string): boolean {
  if (!text) return false;
  const latinCount = (text.match(/[A-Za-z]/g) || []).length;
  const arabicCount = (text.match(/[\u0600-\u06FF]/g) || []).length;
  if (latinCount < 15) return false;
  return latinCount >= arabicCount * 1.1;
}

function parseJsonSafe<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(withoutFence) as T;
  } catch {
    const start = withoutFence.indexOf('{');
    const end = withoutFence.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(withoutFence.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('403')
  ) {
    return {
      status: 401,
      message: 'تعذّر الاتصال بخدمة الذكاء الاصطناعي — راجع مفتاح Gemini في Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'تم استهلاك الحد المسموح مؤقتًا — انتظر لحظات وحاول مرة أخرى.',
    };
  }
  if (msg.includes('INVALID_ARGUMENT') || msg.includes('unable to process') || msg.includes('PDF')) {
    return {
      status: 400,
      message: 'تعذرت قراءة الملف — تأكد أنه ملف PDF غير محمي بكلمة مرور أو جرّب لصق النص مباشرة.',
    };
  }
  console.error('Gemini API error:', msg);
  return {
    status: 500,
    message: 'حدث خطأ مؤقت أثناء معالجة الملف — جرّب مرة أخرى بعد ثوانٍ.',
  };
}

async function buildSourceContentBlock(body: Record<string, unknown>): Promise<{
  block:
    | { type: 'document'; mime_type: string; data: string }
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'text'; text: string }
    | null;
  pageCount?: number;
  error?: string;
}> {
  const sourceType = typeof body.sourceType === 'string' ? body.sourceType : 'text';

  if (sourceType === 'pdf') {
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.toLowerCase() : '';
    const fileBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64.trim() : '';
    if (!ALLOWED_PDF_MIME.has(mimeType)) {
      return { block: null, error: 'الملف المرفوع لازم يكون بصيغة PDF.' };
    }
    if (!fileBase64 || fileBase64.length < 20) {
      return { block: null, error: 'ملف الـ PDF فارغ أو غير صالح.' };
    }
    if (fileBase64.length > MAX_BASE64_LENGTH) {
      return { block: null, error: 'حجم الملف كبير جدًا — الحد الأقصى حوالي 15 ميجابايت.' };
    }

    // Fast path: extract selectable text from PDF with unpdf (~150ms) instead of slow multimodal upload
    try {
      const pdfBytes = new Uint8Array(Buffer.from(fileBase64, 'base64'));
      const pdfDoc = await getDocumentProxy(pdfBytes);
      const { totalPages, text } = await extractText(pdfDoc, { mergePages: true });
      const cleanedExtracted = cleanText(typeof text === 'string' ? text : '', 55000);
      if (cleanedExtracted.length >= 60) {
        return {
          pageCount: totalPages,
          block: {
            type: 'text',
            text: `محتوى ملف الـ PDF (${totalPages} صفحة):\n\n${cleanedExtracted}`,
          },
        };
      }
    } catch (extractErr) {
      console.warn('unpdf extraction fallback to document input:', extractErr instanceof Error ? extractErr.message : extractErr);
    }

    // Fallback for scanned / image-only PDFs
    return {
      block: { type: 'document', mime_type: 'application/pdf', data: fileBase64 },
    };
  }

  if (sourceType === 'image') {
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.toLowerCase() : '';
    const fileBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64.trim() : '';
    if (!ALLOWED_IMG_MIME.has(mimeType)) {
      return { block: null, error: 'صيغة الصورة غير مدعومة — استخدم PNG أو JPG أو WebP.' };
    }
    if (!fileBase64 || fileBase64.length < 20) {
      return { block: null, error: 'الصورة غير صالحة أو فارغة.' };
    }
    if (fileBase64.length > MAX_BASE64_LENGTH) {
      return { block: null, error: 'حجم الصورة كبير جدًا — الحد الأقصى حوالي 15 ميجابايت.' };
    }
    return {
      block: { type: 'image', mime_type: mimeType, data: fileBase64 },
    };
  }

  const rawText = cleanText(body.rawText, 55000);
  if (rawText.length < 15) {
    return { block: null, error: 'اكتب أو الصق نص المحاضرة (على الأقل سطر واضح) عشان أقدر أساعدك.' };
  }
  return {
    block: { type: 'text', text: `نص المحاضرة / المحتوى الدراسي:\n\n${rawText}` },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '25mb' }));

  // Handle body-parser errors (e.g. oversized PDF) with clean JSON Arabic message
  app.use((err: { status?: number; type?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({ error: 'حجم الملف أكبر من المسموح — الحد الأقصى حوالي 15 ميجابايت.' });
      return;
    }
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'تعذرت قراءة بيانات الملف — جرّب اختياره مرة أخرى.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1) Analyze PDF / Image / Text -> Translation + Tailored Explanation + Summary + Key Terms + Flashcards
  app.post('/api/study/analyze', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'بعتّ طلبات كتير بسرعة — استنى دقيقة وجرب تاني.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'الخدمة غير مفعّلة حاليًا — تأكد من إعداد مفتاح Gemini في Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : null;
    if (!body) {
      res.status(400).json({ error: 'طلب غير صالح.' });
      return;
    }

    const sourceResult = await buildSourceContentBlock(body);
    if (!sourceResult.block) {
      res.status(400).json({ error: sourceResult.error || 'محتوى غير صالح.' });
      return;
    }

    const level = typeof body.level === 'string' && body.level in LEVEL_INSTRUCTIONS ? body.level : 'highschool';
    const dialect = typeof body.dialect === 'string' && body.dialect in DIALECT_INSTRUCTIONS ? body.dialect : 'egyptian';
    const focus = typeof body.focus === 'string' && body.focus in FOCUS_INSTRUCTIONS ? body.focus : 'explain';
    const targetLanguage =
      typeof body.targetLanguage === 'string' && body.targetLanguage in TARGET_LANG_INSTRUCTIONS
        ? body.targetLanguage
        : 'ar';
    const examTrack =
      typeof body.examTrack === 'string' && body.examTrack in EXAM_TRACK_INSTRUCTIONS
        ? body.examTrack
        : 'mixed';
    const rescueMode = Boolean(body.rescueMode);
    const customInstructions = cleanText(body.customInstructions, 600);
    const fileName = cleanText(body.fileName, 160) || 'ملف دراسي';

    const sourceTextForLangCheck =
      sourceResult.block.type === 'text' ? sourceResult.block.text : '';
    const pdfIsEnglish =
      sourceResult.block.type === 'text' ? isMostlyEnglishText(sourceTextForLangCheck) : true;

    const systemInstruction = [
      'أنت «مُذاكِر»، مدرس خبير ومساعد مذاكرة ذكي تساعد الطلاب على فهم ومذاكرة ملفات PDF والمحاضرات بدقة وأمانة كاملة للمحتوى.',
      'التزم حرفيًا بمعلومات المصدر المرفق ولا تخترع حقائق غير موجودة فيه.',
      pdfIsEnglish
        ? [
            'قاعدة اللغة الإلزامية (مهم جدًا جدًا):',
            '- الملف الأصلي أو الامتحان باللغة الإنجليزية (أو ملف سلايدات/محاضرات إنجليزية). إذا اتضح أن الملف المرفق (مثل صورة أو PDF مصور) مكتوب بالعربية بالكامل فقط، اشرح بالعربية.',
            '- في حقل explanation: اعرض كل سلايد أو جزء بالترتيب بالشكل التالي بالضبط مع سطر فارغ بين كل جزء:',
            '  1. Slide Title in English',
            '  Slide content & core academic explanation strictly in English (clear, exam-ready bullets/sentences faithful to the PDF).',
            '  توضيح بالعربي: (اكتب هنا توضيح وتبسيط مختصر وواضح فقط باللهجة/الأسلوب المختار من الطالب، بدون استبدال النص الإنجليزي الأساسي).',
            '- في حقل flashcards: السؤال أو المصطلح (front) والإجابة النموذجية (back) MUST be strictly in English matching the PDF exam wording (لا تترجم السؤال أو الإجابة للعربية إلا إذا كان الملف عربيًا بالكامل).',
            '- في حقل keyTerms: term بالإنجليزية حرفيًا من الملف، وmeaning اكتب فيه التعريف الإنجليزي الدقيق متبوعًا بـ «توضيح بالعربي: ...» مختصر.',
            '- في حقل summaryPoints: اكتب كل نقطة أساسية بالإنجليزية، وتقدر تضيف توضيح عربي مختصر جدًا بين قوسين في الآخر.',
          ].join('\n')
        : 'لغة المصدر عربية: اعرض السلايد والشرح والبطاقات والملخص باللغة العربية مع الحفاظ على أي مصطلحات إنجليزية واردة في الملف.',
      LEVEL_INSTRUCTIONS[level],
      DIALECT_INSTRUCTIONS[dialect],
      FOCUS_INSTRUCTIONS[focus],
      TARGET_LANG_INSTRUCTIONS[targetLanguage],
      EXAM_TRACK_INSTRUCTIONS[examTrack],
      rescueMode
        ? 'وضع إنقاذ ليلة الامتحان (الطالب لم يذاكر بعد): ابدأ بخريطة سريعة للملف (Quick Map in English + سطر توضيح بالعربي) ثم اشرح كل سلايد بأبسط صورة للنجاح السريع وحدد أهم نقاط الامتحان.'
        : '',
      customInstructions ? `طلب خاص من الطالب: ${customInstructions}` : '',
      'قواعد التنسيق الداخلي للنصوص:',
      '- استخدم عناوين مرقمة واضحة (مثل: 1. Cell Structure) وسطورًا فارغة بين كل سلايد والآخر لتسهيل القراءة.',
      '- لا تستخدم رموز markdown مزعجة مثل ** أو ### داخل النصوص.',
      '- ضع التوضيح العربي في سطر مستقل يبدأ حرفيًا بـ «توضيح بالعربي: » ليعرضه التطبيق بتنسيق واضح منفصل عن السلايد الإنجليزي.',
      '- في النقاط المختصرة (summaryPoints) اكتب 6 إلى 10 نقاط مركزة ومفيدة للحفظ والنجاح.',
      '- في المصطلحات (keyTerms) استخرج 5 إلى 12 مصطلحًا أو تعريفًا مهمًا من المحتوى.',
      '- في البطاقات (flashcards) جهّز 6 إلى 10 بطاقات مراجعة (سؤال/مصطلح في front وإجابة نموذجية في back بنفس لغة الملف الأساسي — إنجليزي للـ PDF الإنجليزي).',
    ]
      .filter(Boolean)
      .join('\n');

    const promptText =
      `اسم المصدر: ${fileName}\n` +
      'المطلوب: حلّل المحتوى بالكامل وأرجع النتيجة بصيغة JSON مطابقة للـ schema تمامًا، تتضمن:\n' +
      '- title: عنوان واضح ومختصر للدرس أو الفصل (احتفظ بالعنوان الإنجليزي لو الملف إنجليزي)\n' +
      '- subject: اسم المادة أو التخصص التقريبي\n' +
      '- explanation: عرض السلايدات والشرح الأساسي بالإنجليزية (حسب لغة الـ PDF) متبوعًا بسطر يبدأ بـ «توضيح بالعربي: » تحت كل سلايد/نقطة للتوضيح فقط بالأسلوب الذي اختاره الطالب\n' +
      '- translation: ترجمة دقيقة ومرتبة لمحتوى الملف حسب لغة الترجمة المطلوبة (في حقل translation فقط)\n' +
      '- summaryPoints: مصفوفة من 6 إلى 10 نقاط تلخيصية مركزة (بالإنجليزية أولًا للـ PDF الإنجليزي)\n' +
      '- keyTerms: مصفوفة من كائنات {term, meaning} (term بالإنجليزية للـ PDF الإنجليزي)\n' +
      '- flashcards: مصفوفة من كائنات {front, back} — السؤال والإجابة بالإنجليزية للـ PDF الإنجليزي';

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: [
          sourceResult.block,
          { type: 'text', text: promptText },
        ],
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              subject: { type: 'string' },
              explanation: { type: 'string' },
              translation: { type: 'string' },
              summaryPoints: {
                type: 'array',
                items: { type: 'string' },
              },
              keyTerms: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: { type: 'string' },
                    meaning: { type: 'string' },
                  },
                  required: ['term', 'meaning'],
                },
              },
              flashcards: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    front: { type: 'string' },
                    back: { type: 'string' },
                  },
                  required: ['front', 'back'],
                },
              },
            },
            required: [
              'title',
              'subject',
              'explanation',
              'translation',
              'summaryPoints',
              'keyTerms',
              'flashcards',
            ],
          },
        },
      });

      const parsed = parseJsonSafe<{
        title: string;
        subject: string;
        explanation: string;
        translation: string;
        summaryPoints: string[];
        keyTerms: Array<{ term: string; meaning: string }>;
        flashcards: Array<{ front: string; back: string }>;
      }>(interaction.output_text);

      if (!parsed || (!parsed.explanation && !parsed.translation)) {
        res.status(502).json({
          error: 'النتيجة مرجعتش بالشكل المتوقع المرة دي — جرّب تضغط تنفيذ تاني.',
        });
        return;
      }

      res.json({
        title: cleanText(parsed.title, 150) || fileName.replace(/\.pdf$/i, ''),
        subject: cleanText(parsed.subject, 70) || 'مادة عامة',
        explanation: cleanText(parsed.explanation, 110000),
        translation: cleanText(parsed.translation, 110000),
        summaryPoints: (Array.isArray(parsed.summaryPoints) ? parsed.summaryPoints : [])
          .map((p) => cleanText(p, 580))
          .filter(Boolean)
          .slice(0, 25),
        keyTerms: (Array.isArray(parsed.keyTerms) ? parsed.keyTerms : [])
          .map((k) => ({
            term: cleanText(k?.term, 140),
            meaning: cleanText(k?.meaning, 500),
          }))
          .filter((k) => k.term && k.meaning)
          .slice(0, 35),
        flashcards: (Array.isArray(parsed.flashcards) ? parsed.flashcards : [])
          .map((c, idx) => ({
            id: `card_${Date.now()}_${idx}`,
            front: cleanText(c?.front, 300),
            back: cleanText(c?.back, 700),
          }))
          .filter((c) => c.front && c.back)
          .slice(0, 30),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 2) Generate Interactive Quiz from PDF / Image / Text / Already-Processed Study Notes
  app.post('/api/study/quiz', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'بعتّ طلبات كتير بسرعة — استنى دقيقة وجرب تاني.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'الخدمة غير مفعّلة حاليًا — تأكد من إعداد مفتاح Gemini في Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : null;
    if (!body) {
      res.status(400).json({ error: 'طلب غير صالح.' });
      return;
    }

    const questionType =
      typeof body.questionType === 'string' && ['mixed', 'mcq', 'truefalse', 'short'].includes(body.questionType)
        ? body.questionType
        : 'mixed';
    const difficulty =
      typeof body.difficulty === 'string' && ['easy', 'medium', 'hard'].includes(body.difficulty)
        ? body.difficulty
        : 'medium';
    const dialect =
      typeof body.dialect === 'string' && body.dialect in DIALECT_INSTRUCTIONS ? body.dialect : 'egyptian';
    const count = clampInt(body.count, 3, 20, 8);
    const customFocus = cleanText(body.customFocus, 400);
    const notesContext = cleanText(body.notesContext, 55000);

    let inputContentBlock:
      | { type: 'document'; mime_type: string; data: string }
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string };

    if (body.sourceType === 'notes' || (!body.fileBase64 && notesContext.length >= 30)) {
      if (notesContext.length < 30) {
        res.status(400).json({ error: 'مفيش محتوى كافي لتوليد أسئلة — ارفع ملف أو الصق نص الأول.' });
        return;
      }
      inputContentBlock = {
        type: 'text',
        text: `المادة الدراسية التي ستُبنى عليها الأسئلة:\n\n${notesContext}`,
      };
    } else {
      const sourceResult = await buildSourceContentBlock(body);
      if (!sourceResult.block) {
        res.status(400).json({ error: sourceResult.error || 'محتوى غير صالح.' });
        return;
      }
      inputContentBlock = sourceResult.block;
    }

    const quizSourceText =
      inputContentBlock.type === 'text' ? inputContentBlock.text : notesContext;
    const quizIsEnglish =
      inputContentBlock.type === 'text'
        ? isMostlyEnglishText(quizSourceText) || /[A-Za-z]{4,}/.test(quizSourceText.slice(0, 600))
        : true;

    const difficultyInstruction =
      difficulty === 'easy'
        ? 'سهل (direct recall & basic understanding)'
        : difficulty === 'hard'
          ? 'صعب / مستوى امتحان (deep understanding, comparisons, traps, application)'
          : 'متوسط (balanced between understanding and exam application)';

    const typeInstruction =
      questionType === 'mcq'
        ? 'All questions MUST be mcq with 4 logical choices and exactly 1 correct answer.'
        : questionType === 'truefalse'
          ? quizIsEnglish
            ? 'All questions MUST be truefalse with options: ["True", "False"] and correctIndex = 0 for True or 1 for False.'
            : 'كل الأسئلة صح أو خطأ (truefalse) مع options: ["صح", "خطأ"] و correctIndex = 0 لصح أو 1 لخطأ.'
          : questionType === 'short'
            ? 'All questions MUST be short / written exam questions with options: [] and correctIndex: -1 and a concise full-mark modelAnswer.'
            : 'Mix questions across mcq, truefalse, and short written exam questions.';

    const systemInstruction = [
      'أنت أستاذ امتحانات خبير تبني أسئلة دقيقة وعادلة مباشرة من المحتوى الدراسي المرفق فقط.',
      quizIsEnglish
        ? [
            'قاعدة اللغة الإلزامية للأسئلة والإجابات (لا تخالفها أبدًا):',
            '- لو المحتوى الأصلي إنجليزي (أو سلايدات إنجليزية مع توضيح عربي): السؤال (question)، والاختيارات (options)، والإجابة النموذجية (modelAnswer)، وعنوان الاختبار (quizTitle) MUST be strictly in ENGLISH matching the PDF terminology.',
            '- في أسئلة truefalse الإنجليزية استخدم بالضبط options: ["True", "False"] (correctIndex: 0 for True, 1 for False).',
            '- في حقل explanation (التفسير بعد التصحيح): اكتب السبب العلمي بالإنجليزية أولًا، ثم أضف سطرًا للتوضيح بالعربية يبدأ بـ «توضيح بالعربي: » باللهجة/الأسلوب المختار من الطالب.',
            '- فقط إذا كان المحتوى المرفق مكتوبًا بالعربية بالكامل (بدون سلايدات أو مصطلحات إنجليزية)، اكتب الأسئلة والإجابات بالعربية.',
          ].join('\n')
        : 'لغة المصدر عربية: اكتب الأسئلة والاختيارات والإجابات النموذجية باللغة العربية.',
      DIALECT_INSTRUCTIONS[dialect],
      `مستوى الصعوبة المطلوب: ${difficultyInstruction}`,
      `نوع الأسئلة المطلوب: ${typeInstruction}`,
      customFocus ? `توجيه إضافي من الطالب: ${customFocus}` : '',
      'شروط الجودة:',
      '- ممنوع استخدام markdown معقد مثل ** داخل نص الأسئلة أو الاختيارات.',
      '- لكل سؤال اكتب explanation واضحة ومفيدة تشرح سبب صحة الإجابة.',
      '- في أسئلة mcq اجعل الإجابة الصحيحة موزعة عشوائيًا بين الفهارس 0 و1 و2 و3 ولا تكرر نفس الموضع.',
      '- في أسئلة short اجعل options مصفوفة فارغة [] و correctIndex = -1 و modelAnswer إجابة نموذجية مركزة.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: [
          inputContentBlock,
          {
            type: 'text',
            text: `أنشئ بالضبط ${count} أسئلة متنوعة ومختلفة وغير مكررة من المحتوى المرفق مع عنوان مناسب للاختبار.`,
          },
        ],
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              quizTitle: { type: 'string' },
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    type: { type: 'string', enum: ['mcq', 'truefalse', 'short'] },
                    question: { type: 'string' },
                    options: { type: 'array', items: { type: 'string' } },
                    correctIndex: { type: 'integer' },
                    modelAnswer: { type: 'string' },
                    explanation: { type: 'string' },
                    difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
                  },
                  required: [
                    'type',
                    'question',
                    'options',
                    'correctIndex',
                    'modelAnswer',
                    'explanation',
                    'difficulty',
                  ],
                },
              },
            },
            required: ['quizTitle', 'questions'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        quizTitle: string;
        questions: Array<{
          type: 'mcq' | 'truefalse' | 'short';
          question: string;
          options: string[];
          correctIndex: number;
          modelAnswer: string;
          explanation: string;
          difficulty: 'easy' | 'medium' | 'hard';
        }>;
      }>(interaction.output_text);

      if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        res.status(502).json({ error: 'تعذّر توليد الأسئلة المرة دي — جرّب تاني.' });
        return;
      }

      const cleanQuestions = parsed.questions
        .slice(0, 25)
        .map((q, idx) => {
          const qType =
            q.type === 'truefalse' || q.type === 'short' || q.type === 'mcq' ? q.type : 'mcq';
          let options = Array.isArray(q.options)
            ? q.options.map((o) => cleanText(o, 250)).filter(Boolean)
            : [];
          let correctIndex = Number.isInteger(q.correctIndex) ? q.correctIndex : 0;

          const questionTextClean = cleanText(q.question, 600);
          const qLooksEnglish = isMostlyEnglishText(questionTextClean) || quizIsEnglish;

          if (qType === 'truefalse') {
            if (qLooksEnglish) {
              const firstOpt = (options[0] || '').toLowerCase();
              if (firstOpt.includes('false') || firstOpt === 'خطأ') {
                correctIndex = correctIndex === 0 ? 1 : 0;
              } else {
                correctIndex = correctIndex === 1 ? 1 : 0;
              }
              options = ['True', 'False'];
            } else {
              options = ['صح', 'خطأ'];
              correctIndex = correctIndex === 1 ? 1 : 0;
            }
          } else if (qType === 'short') {
            options = [];
            correctIndex = -1;
          } else {
            if (options.length < 2) {
              options = qLooksEnglish
                ? ['Option A', 'Option B', 'Option C', 'Option D']
                : ['الإجابة الأولى', 'الإجابة الثانية', 'الإجابة الثالثة', 'الإجابة الرابعة'];
            }
            options = options.slice(0, 4);
            if (correctIndex < 0 || correctIndex >= options.length) correctIndex = 0;
          }

          return {
            id: `q_${Date.now()}_${idx}`,
            type: qType,
            question: cleanText(q.question, 600),
            options,
            correctIndex,
            modelAnswer: cleanText(q.modelAnswer, 800) || (correctIndex >= 0 ? options[correctIndex] : ''),
            explanation: cleanText(q.explanation, 800),
            difficulty:
              q.difficulty === 'easy' || q.difficulty === 'hard' || q.difficulty === 'medium'
                ? q.difficulty
                : difficulty,
          };
        })
        .filter((q) => q.question.length > 3);

      res.json({
        quizTitle: cleanText(parsed.quizTitle, 140) || 'اختبار تفاعلي على الملف',
        questions: cleanQuestions,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 3) Interactive Follow-Up Tutor Chat grounded in the current study session
  app.post('/api/study/tutor', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'بعتّ رسائل كتير بسرعة — استنى دقيقة وجرب تاني.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'المُدرس الذكي غير مفعّل حاليًا — تأكد من إعداد مفتاح Gemini في Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : null;
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'اكتب سؤالك للمُدرس الذكي الأول.' });
      return;
    }

    type ValidMsg = { role: 'user' | 'model'; text: string };
    const validMessages = (body.messages as unknown[])
      .slice(-12)
      .map((m): ValidMsg | null => {
        if (!m || typeof m !== 'object') return null;
        const msg = m as Record<string, unknown>;
        const role: 'user' | 'model' | null =
          msg.role === 'model' ? 'model' : msg.role === 'user' ? 'user' : null;
        const text = cleanText(msg.text, 1500);
        return role && text ? { role, text } : null;
      })
      .filter((m): m is ValidMsg => m !== null);

    if (validMessages.length === 0 || validMessages[validMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'اكتب سؤال واضح للمُدرس.' });
      return;
    }

    const notesContext = cleanText(body.notesContext, 30000);
    const dialect =
      typeof body.dialect === 'string' && body.dialect in DIALECT_INSTRUCTIONS ? body.dialect : 'egyptian';
    const level =
      typeof body.level === 'string' && body.level in LEVEL_INSTRUCTIONS ? body.level : 'highschool';

    const systemInstruction = [
      'أنت «مُذاكِر»، مدرس خصوصي صبور ومتميز يجاوب على أسئلة الطالب بناءً على الدرس الذي يذاكره الآن.',
      'قاعدة اللغة: إذا كان الدرس الأصلي باللغة الإنجليزية، اكتب الشرح الأكاديمي الأساسي والتعريفات وأي سؤال أو إجابة نموذجية بالإنجليزية (matching the PDF)، واستخدم العربية فقط في سطر مستقل يبدأ بـ «توضيح بالعربي: » للتبسيط بالأسلوب الذي اختاره الطالب.',
      DIALECT_INSTRUCTIONS[dialect],
      LEVEL_INSTRUCTIONS[level],
      'اجعل ردودك مباشرة ومرتبة وسهلة القراءة بدون رموز markdown مثل ** أو ###.',
      'لو الطالب طلب مثال إضافي أو تشبيه أو مقارنة، قدّمه بطريقة واضحة ومرتبطة بالدرس.',
      notesContext ? `سياق الدرس الحالي:\n${notesContext}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const historyText = validMessages
      .slice(0, -1)
      .map((m) => `${m.role === 'user' ? 'الطالب' : 'المُدرس'}: ${m.text}`)
      .join('\n');
    const latestUser = validMessages[validMessages.length - 1].text;
    const promptInput = historyText
      ? `المحادثة السابقة:\n${historyText}\n\nسؤال الطالب الآن:\n${latestUser}`
      : latestUser;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'المُدرس مرجعش رد واضح — جرّب تصيغ سؤالك تاني.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });

    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in preview */'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          )
          .replace(
            'else throw new SendBeforeConnectError("invoke was called before connect");',
            'else return;'
          );
        res.type('application/javascript').send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Muzakir Study server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
