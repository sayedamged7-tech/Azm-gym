export type PlanId = 'free' | 'pro' | 'coach';
export type BillingCycle = 'monthly' | 'annual';
export type SubPaymentMethod = 'instapay' | 'vodafone_cash' | 'bank';

export interface PricingPlan {
  id: PlanId;
  name: string;
  audience: string;
  monthlyPriceEgp: number;
  annualPriceEgp: number;
  featured?: boolean;
  ctaLabel: string;
  summary: string;
  features: string[];
}

export interface SubscriptionRequest {
  id: string;
  planId: PlanId;
  planName: string;
  cycle: BillingCycle;
  amountEgp: number;
  paymentMethod: SubPaymentMethod;
  fullName: string;
  phone: string;
  transferRef: string;
  createdAt: string;
}

export const PAYMENT_CHANNELS: Record<
  SubPaymentMethod,
  { label: string; accountLabel: string; accountValue: string }
> = {
  instapay: {
    label: 'إنستاباي',
    accountLabel: 'عنوان إنستاباي',
    accountValue: 'azm.fitness@instapay',
  },
  vodafone_cash: {
    label: 'فودافون كاش',
    accountLabel: 'رقم المحفظة',
    accountValue: '01000000000',
  },
  bank: {
    label: 'تحويل بنكي',
    accountLabel: 'رقم الحساب (مثال)',
    accountValue: 'EG00 0000 0000 0000 0000 0000',
  },
};

export const MERCHANT_WHATSAPP = '201000000000';

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'المجانية',
    audience: 'للبدء الفوري',
    monthlyPriceEgp: 0,
    annualPriceEgp: 0,
    ctaLabel: 'ابدأ مجانًا',
    summary: 'الأساسيات الكاملة لحساب سعراتك وتنظيم يومك في الجيم بدون اشتراك.',
    features: [
      'حاسبة السعرات والماكروز والوزن المثالي',
      'جدول تمرين 3 أيام + يوم السواعد والتراي',
      'قائمة الوجبات المصرية الأساسية',
      'تشغيل التلاوات المحفوظة محليًا على الجهاز',
    ],
  },
  {
    id: 'pro',
    name: 'عزم برو',
    audience: 'للملتزمين بالتنشيف أو التضخيم',
    monthlyPriceEgp: 149,
    annualPriceEgp: 1250,
    featured: true,
    ctaLabel: 'اشترك في عزم برو',
    summary: 'كل الأدوات الكاملة للتحكم الدقيق في جسمك، وجباتك، الكرياتين، والأوفلاين.',
    features: [
      'جداول تمرين كاملة من 3 حتى 6 أيام + السواعد والتراي',
      'تبديل غير محدود لجميع الوجبات المصرية المحسوبة',
      'حاسبة ومتابعة الكرياتين (ثبات أو تحميل) والماء اليومي',
      'منحنى تتبع وزن وتقدم بلا حدود مع عمل كامل أوفلاين',
      'مكتبة تلاوات الأربعة مشايخ كاملة مع الحفظ المحلي',
    ],
  },
  {
    id: 'coach',
    name: 'كوتش بلس',
    audience: 'لمتابعة مدرب شخصية',
    monthlyPriceEgp: 499,
    annualPriceEgp: 4190,
    ctaLabel: 'اطلب المتابعة الخاصة',
    summary: 'خطة مفصّلة أسبوعيًا مع مراجعة مباشرة وتعديل مستمر حسب استجابة جسمك.',
    features: [
      'كل مزايا باقة عزم برو بالكامل',
      'تعديل السعرات والكارب والكرياتين أسبوعيًا حسب النتائج',
      'مراجعة فيديو للأداء والتكنيك في التمارين عبر واتساب',
      'خطة تمرين مخصصة لنقاط الضعف (السواعد، التراي، الصدر)',
      'أولوية في الرد والدعم اليومي عبر واتساب',
    ],
  },
];

export const COMPARISON_ROWS: Array<{
  label: string;
  free: string;
  pro: string;
  coach: string;
}> = [
  {
    label: 'جداول التمرين الأسبوعية',
    free: '3 أيام + السواعد والتراي',
    pro: '3 إلى 6 أيام + السواعد والتراي',
    coach: 'خطة مخصصة أسبوعيًا',
  },
  {
    label: 'تبديل الوجبات المصرية',
    free: 'خيار واحد لكل وجبة',
    pro: 'غير محدود مع حساب الماكروز',
    coach: 'تفصيل حسب ميزانيتك',
  },
  {
    label: 'بروتوكول الكرياتين والترطيب',
    free: 'حاسبة أساسية',
    pro: 'حاسبة + متابعة يومية كاملة',
    coach: 'ضبط شخصي ومتابعة أسبوعية',
  },
  {
    label: 'العمل أوفلاين ومكتبة التلاوات',
    free: 'متاح محليًا',
    pro: 'متاح مع تنظيم الأربعة قراء',
    coach: 'متاح بالكامل',
  },
  {
    label: 'سجل وتتبع الوزن',
    free: 'آخر 10 قراءات',
    pro: 'سجل ومنحنى مفتوح',
    coach: 'سجل مفتوح + تقييم أسبوعي',
  },
  {
    label: 'الدعم عبر واتساب',
    free: 'غير مشمول',
    pro: 'دعم فني للتطبيق',
    coach: 'متابعة مباشرة مع كوتش',
  },
];

export function formatPrice(val: number): string {
  return `${Math.round(val).toLocaleString('en-US')} ج.م`;
}

export function buildSubscriptionWhatsAppUrl(req: SubscriptionRequest): string {
  const cycleText = req.cycle === 'annual' ? 'سنوي' : 'شهري';
  const payText = PAYMENT_CHANNELS[req.paymentMethod].label;
  const msg = [
    `طلب تفعيل باقة في تطبيق عزم`,
    `رقم الطلب: ${req.id}`,
    `الباقة: ${req.planName} (${cycleText})`,
    `القيمة: ${formatPrice(req.amountEgp)}`,
    `الاسم: ${req.fullName}`,
    `الموبايل: ${req.phone}`,
    `طريقة التحويل: ${payText}`,
    ...(req.transferRef ? [`مرجع العملية: ${req.transferRef}`] : []),
  ].join('\n');
  return `https://wa.me/${MERCHANT_WHATSAPP}?text=${encodeURIComponent(msg)}`;
}

export const SUB_REQUESTS_KEY = 'azm_subscription_requests_v1';
export const ACTIVE_PLAN_KEY = 'azm_selected_plan_v1';
