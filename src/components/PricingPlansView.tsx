import { useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import {
  buildSubscriptionWhatsAppUrl,
  COMPARISON_ROWS,
  formatPrice,
  PAYMENT_CHANNELS,
  PRICING_PLANS,
  type BillingCycle,
  type PlanId,
  type PricingPlan,
  type SubPaymentMethod,
  type SubscriptionRequest,
} from '../data/plans';

interface PricingPlansViewProps {
  currentPlanId: PlanId;
  requests: SubscriptionRequest[];
  onSelectFreePlan: () => void;
  onCreateRequest: (req: SubscriptionRequest) => void;
}

export function PricingPlansView({
  currentPlanId,
  requests,
  onSelectFreePlan,
  onCreateRequest,
}: PricingPlansViewProps) {
  const [cycle, setCycle] = useState<BillingCycle>('annual');
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<SubPaymentMethod>('instapay');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [submittedReq, setSubmittedReq] = useState<SubscriptionRequest | null>(null);

  const activePrice = (plan: PricingPlan) =>
    cycle === 'annual' ? plan.annualPriceEgp : plan.monthlyPriceEgp;

  const monthlyEquivalent = (plan: PricingPlan) =>
    cycle === 'annual' && plan.annualPriceEgp > 0
      ? Math.round(plan.annualPriceEgp / 12)
      : plan.monthlyPriceEgp;

  const handlePlanAction = (plan: PricingPlan) => {
    if (plan.id === 'free') {
      onSelectFreePlan();
      return;
    }
    setSelectedPlan(plan);
    setSubmittedReq(null);
    setFormError(null);
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    const cleanName = fullName.trim();
    const digits = phone.replace(/\D/g, '');
    if (cleanName.length < 3) {
      setFormError('اكتب الاسم الكامل لتسهيل تفعيل الباقة.');
      return;
    }
    if (!/^01[0125]\d{8}$/.test(digits)) {
      setFormError('اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01).');
      return;
    }

    const req: SubscriptionRequest = {
      id: `AZM-${Math.floor(1000 + Math.random() * 8999)}`,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      cycle,
      amountEgp: activePrice(selectedPlan),
      paymentMethod,
      fullName: cleanName,
      phone: digits,
      transferRef: transferRef.trim(),
      createdAt: new Date().toISOString(),
    };

    onCreateRequest(req);
    setSubmittedReq(req);
    setFormError(null);
  };

  return (
    <div className="space-y-10">
      {/* Header & Billing Cycle Switch */}
      <section className="flex flex-col gap-6 border-b border-[#232B26] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#D4F542]">الباقات والاشتراكات</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#F5F6F2] sm:text-4xl">
            اختر الباقة المناسبة لهدفك في الجيم
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A3ADA6]">
            ابدأ مجانًا أو اطلب الترقية لباقات التخصيص والمتابعة. التفعيل يتم بعد تأكيد التحويل عبر
            إنستاباي أو فودافون كاش أو التحويل البنكي مباشرة.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#232B26] bg-[#151A17] p-1 self-start">
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              cycle === 'monthly'
                ? 'bg-[#D4F542] text-[#0D100F]'
                : 'text-[#9EA8A1] hover:text-white'
            }`}
          >
            دفع شهري
          </button>
          <button
            type="button"
            onClick={() => setCycle('annual')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              cycle === 'annual'
                ? 'bg-[#D4F542] text-[#0D100F]'
                : 'text-[#9EA8A1] hover:text-white'
            }`}
          >
            دفع سنوي (وفّر 30%)
          </button>
        </div>
      </section>

      {/* 3 Pricing Tiers */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch">
        {PRICING_PLANS.map((plan) => {
          const isCurrent = currentPlanId === plan.id;
          const total = activePrice(plan);
          const perMonth = monthlyEquivalent(plan);

          return (
            <article
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors ${
                plan.featured
                  ? 'border-[#D4F542] bg-[#171E14]'
                  : 'border-[#232B26] bg-[#151A17]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#9EA8A1]">{plan.audience}</span>
                  {plan.featured && (
                    <span className="font-semibold text-[#D4F542]">الأكثر اختيارًا</span>
                  )}
                </div>

                <h2 className="mt-2 text-2xl font-extrabold text-[#F5F6F2]">{plan.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#A3ADA6]">{plan.summary}</p>

                <div className="mt-6 border-y border-[#232B26] py-5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-4xl font-semibold text-[#F5F6F2]">
                      {formatPrice(total)}
                    </span>
                    <span className="text-xs text-[#9EA8A1]">
                      {total === 0 ? 'مجانًا للأبد' : cycle === 'annual' ? '/ سنويًا' : '/ شهريًا'}
                    </span>
                  </div>
                  {cycle === 'annual' && total > 0 && (
                    <p className="font-mono-num mt-1 text-xs text-[#D4F542]">
                      يعادل {formatPrice(perMonth)} شهريًا
                    </p>
                  )}
                </div>

                <ul className="mt-5 space-y-3 text-sm text-[#D6DDD8]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D4F542]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handlePlanAction(plan)}
                className={`mt-8 w-full rounded-lg px-5 py-3 text-sm font-bold transition-colors ${
                  plan.featured
                    ? 'bg-[#D4F542] text-[#0D100F] hover:bg-[#C3E530]'
                    : 'border border-[#333F37] bg-[#0D100F] text-[#F5F6F2] hover:border-[#D4F542] hover:text-[#D4F542]'
                }`}
              >
                {isCurrent && plan.id === 'free' ? 'باقتك الحالية' : plan.ctaLabel}
              </button>
            </article>
          );
        })}
      </section>

      {/* Feature Comparison Matrix */}
      <section className="overflow-x-auto rounded-xl border border-[#232B26] bg-[#151A17]">
        <div className="border-b border-[#232B26] px-6 py-4">
          <h2 className="text-lg font-bold text-[#F5F6F2]">مقارنة تفصيلية بين الباقات</h2>
          <p className="text-xs text-[#9EA8A1]">الفروق الفعلية والحدود لكل باقة بدون بنود مخفية.</p>
        </div>

        <table className="w-full min-w-[640px] text-right text-sm">
          <thead className="border-b border-[#232B26] bg-[#0D100F] text-xs text-[#9EA8A1]">
            <tr>
              <th className="px-6 py-3 font-medium">الميزة</th>
              <th className="px-4 py-3 font-medium">المجانية</th>
              <th className="px-4 py-3 font-semibold text-[#D4F542]">عزم برو</th>
              <th className="px-6 py-3 font-medium">كوتش بلس</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#232B26]">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.label} className="hover:bg-[#1A211D]">
                <td className="px-6 py-3.5 font-semibold text-[#F5F6F2]">{row.label}</td>
                <td className="px-4 py-3.5 text-xs text-[#A3ADA6]">{row.free}</td>
                <td className="px-4 py-3.5 text-xs font-medium text-[#D4F542]">{row.pro}</td>
                <td className="px-6 py-3.5 text-xs text-[#D6DDD8]">{row.coach}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Saved Local Subscription Requests */}
      {requests.length > 0 && (
        <section className="rounded-xl border border-[#232B26] bg-[#151A17] p-6">
          <h2 className="text-lg font-bold text-[#F5F6F2]">طلبات الاشتراك المسجلة محليًا</h2>
          <div className="mt-4 divide-y divide-[#232B26] text-sm">
            {requests.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <span className="font-mono-num text-xs text-[#D4F542]">{r.id}</span>
                  <span className="mx-2 text-[#4B564F]">·</span>
                  <span className="font-semibold text-[#F5F6F2]">
                    {r.planName} ({r.cycle === 'annual' ? 'سنوي' : 'شهري'})
                  </span>
                  <span className="mx-2 text-[#4B564F]">·</span>
                  <span className="font-mono-num text-xs text-[#9EA8A1]">
                    {formatPrice(r.amountEgp)}
                  </span>
                </div>
                <a
                  href={buildSubscriptionWhatsAppUrl(r)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-1.5 text-xs font-semibold text-[#D4F542] hover:border-[#D4F542]"
                >
                  <span>متابعة التفعيل واتساب</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Payment Request Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`طلب الاشتراك في باقة ${selectedPlan.name}`}
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#232B26] bg-[#151A17] p-6 text-right shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#232B26] pb-4">
              <div>
                <p className="text-xs font-medium text-[#D4F542]">طلب تفعيل باقة</p>
                <h3 className="mt-1 text-xl font-extrabold text-[#F5F6F2]">
                  {selectedPlan.name} — {formatPrice(activePrice(selectedPlan))}{' '}
                  <span className="text-xs font-normal text-[#9EA8A1]">
                    ({cycle === 'annual' ? 'سنوي' : 'شهري'})
                  </span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B352F] text-[#9EA8A1] hover:text-white"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submittedReq ? (
              <div className="mt-5 space-y-5">
                <p className="text-sm leading-relaxed text-[#D6DDD8]">
                  تم حفظ طلبك برقم{' '}
                  <span className="font-mono-num font-semibold text-[#D4F542]">
                    {submittedReq.id}
                  </span>
                  . أرسل بيانات الطلب وصورة التحويل على واتساب ليتم التفعيل فور المراجعة.
                </p>

                <div className="space-y-2.5">
                  <a
                    href={buildSubscriptionWhatsAppUrl(submittedReq)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4F542] px-5 py-3 text-sm font-bold text-[#0D100F] hover:bg-[#C3E530]"
                  >
                    <span>إرسال طلب التفعيل عبر واتساب</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedPlan(null)}
                    className="w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-5 py-2.5 text-sm font-semibold text-[#F5F6F2]"
                  >
                    العودة للباقات
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="mt-5 space-y-4">
                <div>
                  <p className="mb-2 text-xs font-medium text-[#A3ADA6]">اختر طريقة التحويل</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['instapay', 'vodafone_cash', 'bank'] as SubPaymentMethod[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          paymentMethod === m
                            ? 'border-[#D4F542] bg-[#1C2416] text-[#D4F542]'
                            : 'border-[#2B352F] bg-[#0D100F] text-[#A3ADA6]'
                        }`}
                      >
                        {PAYMENT_CHANNELS[m].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#232B26] bg-[#0D100F] px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="block text-[#9EA8A1]">
                      {PAYMENT_CHANNELS[paymentMethod].accountLabel}
                    </span>
                    <span className="font-mono-num font-semibold text-[#F5F6F2]" dir="ltr">
                      {PAYMENT_CHANNELS[paymentMethod].accountValue}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        paymentMethod,
                        PAYMENT_CHANNELS[paymentMethod].accountValue
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-[#333F37] bg-[#151A17] px-2.5 py-1.5 font-semibold text-[#F5F6F2] hover:border-[#D4F542]"
                  >
                    {copiedKey === paymentMethod ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#D4F542]" />
                        تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        نسخ
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-[#A3ADA6]">الاسم الكامل</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: أحمد محمد"
                      className="w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[#A3ADA6]">رقم الموبايل</label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="010xxxxxxxx"
                      className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#A3ADA6]">
                    رقم مرجع التحويل (اختياري)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder="مثال: TRX-84210"
                    className="font-mono-num w-full rounded-lg border border-[#2B352F] bg-[#0D100F] px-3 py-2 text-sm text-[#F5F6F2] outline-none focus:border-[#D4F542]"
                  />
                </div>

                {formError && (
                  <p className="rounded-lg border border-[#7F2A2A] bg-[#241313] px-3 py-2 text-xs text-[#FCA5A5]">
                    {formError}
                  </p>
                )}

                <p className="text-[11px] leading-relaxed text-[#88938B]">
                  ملاحظة: لا يتم خصم أي مبلغ تلقائيًا من التطبيق؛ التفعيل يتم يدويًا بعد التحقق من
                  التحويل عبر واتساب.
                </p>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#D4F542] px-5 py-3 text-sm font-bold text-[#0D100F] hover:bg-[#C3E530]"
                >
                  تسجيل طلب التفعيل
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
