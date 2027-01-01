import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Simple in-memory rate limiter per IP (25 requests per minute)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 25;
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

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

const GOAL_LABELS: Record<string, string> = {
  cut: 'تنشيف وتخسيس دهون',
  recomp: 'شد ونحت الجسم',
  bulk: 'تضخيم وبناء عضل',
  athletic: 'لياقة وقوة وثبات',
};

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'بعتّ رسائل كتير بسرعة — استنى دقيقة وجرب تاني.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'المدرب الذكي غير مفعّل حاليًا — تأكد من إعداد مفتاح Gemini في Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : null;
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'برجاء كتابة سؤال للمدرب الذكي.' });
      return;
    }

    type ValidMsg = { role: 'user' | 'model'; text: string };
    const rawMessages: unknown[] = body.messages;
    const validMessages: ValidMsg[] = rawMessages
      .slice(-14)
      .map((m: unknown): ValidMsg | null => {
        if (!m || typeof m !== 'object') return null;
        const msg = m as Record<string, unknown>;
        const role: 'user' | 'model' | null =
          msg.role === 'model' ? 'model' : msg.role === 'user' ? 'user' : null;
        const text = cleanText(msg.text, 1500);
        if (!role || !text) return null;
        return { role, text };
      })
      .filter((m): m is ValidMsg => m !== null);

    if (validMessages.length === 0 || validMessages[validMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'برجاء كتابة رسالة واضحة للمدرب الذكي.' });
      return;
    }

    // Sanitize optional user context
    const ctx =
      body.context && typeof body.context === 'object'
        ? (body.context as Record<string, unknown>)
        : {};
    const gender = ctx.gender === 'female' ? 'أنثى' : 'ذكر';
    const age = clampNum(ctx.age, 14, 90, 24);
    const heightCm = clampNum(ctx.heightCm, 120, 230, 175);
    const weightKg = clampNum(ctx.weightKg, 35, 250, 80);
    const targetWeightKg = clampNum(ctx.targetWeightKg, 35, 250, 75);
    const goalKey = typeof ctx.goal === 'string' && ctx.goal in GOAL_LABELS ? ctx.goal : 'cut';
    const workoutLocation = ctx.workoutLocation === 'home' ? 'في البيت بدون أدوات أو جيم' : 'في الجيم بأوزان';
    const daysPerWeek = clampNum(ctx.daysPerWeek, 3, 6, 4);
    const targetCalories = clampNum(ctx.targetCalories, 1200, 5000, 2000);
    const proteinG = clampNum(ctx.proteinG, 40, 350, 120);
    const bodyFatPct = clampNum(ctx.bodyFatPct, 5, 55, 22);
    const leanMassKg = clampNum(ctx.leanMassKg, 20, 160, 60);
    const bmi = clampNum(ctx.bmi, 12, 60, 25);
    const hasMedicalCondition = Boolean(ctx.hasMedicalCondition);
    const medicalNotes = cleanText(ctx.medicalNotes, 200);
    const waistToHeight =
      ctx.waistToHeightRatio !== null && ctx.waistToHeightRatio !== undefined
        ? clampNum(ctx.waistToHeightRatio, 0.25, 1.2, 0.5)
        : null;

    const systemInstruction = [
      'أنت «مدرب عزم الذكي»، كوتش لياقة وتغذية مصري ودود وعملي تتكلم باللهجة المصرية البسيطة والواضحة.',
      'ردودك مرتبة وقصيرة ومفيدة مباشرة (بدون حشو أو علامات markdown معقدة مثل ** أو ###).',
      'لو بتعمل قائمة، استخدم نقاط بسيطة (-) أو أرقام واضحة.',
      'راعي بدقة بيانات المستخدم الحالية:',
      `- النوع: ${gender}`,
      `- العمر: ${age} سنة | الطول: ${heightCm} سم | الوزن الحالي: ${weightKg} كجم | الهدف: ${targetWeightKg} كجم`,
      `- نوع الهدف: ${GOAL_LABELS[goalKey]}`,
      `- مكان التمرين: ${workoutLocation} (${daysPerWeek} أيام بالأسبوع)`,
      `- التحليل: BMI=${bmi} | نسبة دهون مقدرة=${bodyFatPct}% | الكتلة العضلية الصافية=${leanMassKg} كجم${waistToHeight ? ` | نسبة الخصر للطول=${waistToHeight}` : ''}`,
      `- السعرات المستهدفة يوميًا: ${targetCalories} سعرة | البروتين: ${proteinG} جم`,
      `- الحالة الصحية: ${hasMedicalCondition ? `لديه حالة صحية أو إصابة${medicalNotes ? ` (${medicalNotes})` : ''}` : 'سليم ولا يشتكي من أمراض مزمنة'}`,
      'قواعد أمان صارمة:',
      '- لو المستخدم عنده مرض أو إصابة أو حامل أو مرضع أو سأل عن أدوية/هرمونات/دايت قاسي: لا تصف علاجًا طبيًا ولا دايت قاسي، وانصحه فورًا بمراجعة طبيب أو أخصائي تغذية علاجية.',
      '- لا تقترح أبدًا أقل من 1200 سعرة للبنات أو 1500 سعرة للرجالة.',
      '- في الأكل اقترح أكل مصري بيتي واقتصادي ومتاح (فول، بيض، جبنة قريش، عدس، ترمس، فراخ، تونة، سمك بلطي، خضار بلدي، عيش بلدي).',
      '- في تمارين البيت بدون فلوس اقترح تمارين بوزن الجسم فقط أو فوطة وزجاجة مية، وراعي الفرق بين البنات والرجالة وحماية الركب وأسفل الضهر.',
    ].join('\n');

    const historyText = validMessages
      .slice(0, -1)
      .map((m) => `${m.role === 'user' ? 'المستخدم' : 'المدرب'}: ${m.text}`)
      .join('\n');
    const latestUser = validMessages[validMessages.length - 1].text;
    const promptInput = historyText
      ? `سياق المحادثة السابقة:\n${historyText}\n\nسؤال المستخدم الحالي:\n${latestUser}`
      : latestUser;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'المدرب الذكي مرجعش رد واضح المرة دي — جرب تصيغ سؤالك تاني.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
        res.status(401).json({
          error: 'تعذّر الاتصال بالمدرب الذكي — تأكد من صلاحية مفتاح Gemini في Settings > Secrets.',
        });
        return;
      }
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        res.status(429).json({
          error: 'تم استهلاك الحد المسموح مؤقتًا — استنى شوية وجرب تاني.',
        });
        return;
      }
      console.error('AI Coach error:', msg);
      res.status(500).json({
        error: 'حصلت مشكلة مؤقتة في الاتصال بالمدرب الذكي — جرب تاني بعد ثواني.',
      });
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

    // Prevent Vite 8's client script from opening a failing HMR WebSocket
    // while keeping all real exports (updateStyle, removeStyle, createHotContext, etc.) intact.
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
    console.log(`Azm Fitness server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
