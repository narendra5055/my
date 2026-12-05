import { CheckCircle2, Loader2, MessageCircle, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  QUANTITY_TIERS,
  buildWhatsAppOrderUrl,
  calculateQuotePricing,
  formatINR,
  validateQuotePayload,
  type BottleDesignConfig,
  type QuantityTier,
  type StoredOrderQuote,
} from '../shared/pricing';

interface QuoteModalProps {
  isOpen: boolean;
  design: BottleDesignConfig;
  onClose: () => void;
  onQuoteCreated?: (quote: StoredOrderQuote) => void;
}

export function QuoteModal({
  isOpen,
  design,
  onClose,
  onQuoteCreated,
}: QuoteModalProps) {
  const [businessName, setBusinessName] = useState(design.brandText);
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [quantity, setQuantity] = useState<QuantityTier>(1000);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedQuote, setConfirmedQuote] = useState<StoredOrderQuote | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBusinessName((prev) => (prev.trim() ? prev : design.brandText));
      setFieldErrors({});
      setServerError(null);
      setConfirmedQuote(null);
    }
  }, [isOpen, design.brandText]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pricing = calculateQuotePricing({
    bottleSize: design.bottleSize,
    bottleStyle: design.bottleStyle,
    quantity,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const payload = {
      businessName,
      contactName,
      phone,
      city,
      bottleSize: design.bottleSize,
      bottleStyle: design.bottleStyle,
      templateName: design.templateName,
      brandText: design.brandText,
      tagline: design.tagline,
      bgColor: design.bgColor,
      textColor: design.textColor,
      fontStyle: design.fontStyle,
      includeQr: design.includeQr,
      logoData: design.logoData,
      logoScale: design.logoScale,
      quantity,
    };

    const check = validateQuotePayload(payload);
    if (!check.ok) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(check.data),
      });

      const body = (await response.json()) as {
        quote?: StoredOrderQuote;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !body.quote) {
        if (body.fieldErrors) {
          setFieldErrors(body.fieldErrors);
        }
        setServerError(body.error || 'Could not submit your quote request. Please try again.');
        return;
      }

      setConfirmedQuote(body.quote);
      onQuoteCreated?.(body.quote);
    } catch {
      setServerError('Network error while submitting your quote. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1322]/65 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#0C1322]/15 bg-[#FAF9F6] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#0C1322]/10 bg-white px-6 py-5">
          <div>
            <p className="text-xs font-medium text-[#8C6D32]">
              {confirmedQuote ? 'Quote Request Received' : 'Direct Factory B2B Quote · INR'}
            </p>
            <h2
              id="quote-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#0C1322]"
            >
              {confirmedQuote
                ? `Order Reference ${confirmedQuote.referenceCode}`
                : 'Order This Design & Lock INR Pricing'}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close quote modal"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#0C1322]/15 text-[#0C1322]/75 transition-colors hover:bg-[#FAF9F6] hover:text-[#0C1322]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedQuote ? (
          /* Post-Submission Confirmation Screen */
          <div className="space-y-6 p-6">
            <div className="flex items-start gap-3.5 rounded-lg border border-[#163028]/20 bg-[#F2F6F3] p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#163028]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#163028]">
                  Your custom bottle specification has been saved.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#163028]/80">
                  Our hospitality print concierge will reach out to{' '}
                  <span className="font-medium">{confirmedQuote.contactName}</span> within 24 hours
                  with a press-ready digital proof for{' '}
                  <span className="font-medium">{confirmedQuote.businessName}</span>.
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#0C1322]/10 rounded-lg border border-[#0C1322]/10 bg-white px-5">
              <div className="flex justify-between py-3 text-sm">
                <span className="text-[#0C1322]/65">Bottle Configuration</span>
                <span className="font-medium text-[#0C1322]">
                  {confirmedQuote.bottleSize} · {confirmedQuote.bottleStyle}
                </span>
              </div>
              <div className="flex justify-between py-3 text-sm">
                <span className="text-[#0C1322]/65">Label Design</span>
                <span className="font-medium text-[#0C1322]">
                  {confirmedQuote.templateName} · &ldquo;{confirmedQuote.brandText}&rdquo;
                </span>
              </div>
              <div className="flex justify-between py-3 text-sm">
                <span className="text-[#0C1322]/65">Monthly Quantity</span>
                <span className="font-mono-tabular font-medium text-[#0C1322]">
                  {confirmedQuote.quantity.toLocaleString('en-IN')} bottles
                </span>
              </div>
              <div className="flex justify-between py-3 text-sm">
                <span className="text-[#0C1322]/65">Estimated Unit Rate</span>
                <span className="font-mono-tabular font-medium text-[#0C1322]">
                  {formatINR(confirmedQuote.estimatedPricePerBottleINR)} / bottle
                </span>
              </div>
              <div className="flex justify-between py-3.5 text-base font-semibold">
                <span className="text-[#0C1322]">Estimated Monthly Total</span>
                <span className="font-mono-tabular text-[#0C1322]">
                  {formatINR(confirmedQuote.totalEstimatedINR)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppOrderUrl(confirmedQuote)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[#163028] px-5 py-3 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#1E4237]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send Order Summary via WhatsApp
              </a>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-[#0C1322]/20 bg-white px-5 py-3 text-sm font-medium text-[#0C1322] whitespace-nowrap transition-colors hover:bg-[#F4F1EA]"
              >
                Return to Studio
              </button>
            </div>
          </div>
        ) : (
          /* Quote Form & Dynamic INR Pricing */
          <form onSubmit={handleSubmit} noValidate className="space-y-6 p-6">
            {/* Design Specification Summary */}
            <div className="rounded-lg border border-[#0C1322]/12 bg-white p-4">
              <p className="text-xs font-semibold text-[#0C1322]/65">Selected Bottle Specification</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-base font-semibold text-[#0C1322]">
                    {design.brandText.trim() || 'Untitled Venue'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#0C1322]/65">
                    {design.bottleSize} · {design.bottleStyle} · {design.templateName}
                    {design.includeQr ? ' · Includes Menu QR' : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs text-[#0C1322]/70">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#0C1322]/20"
                      style={{ backgroundColor: design.bgColor }}
                      aria-hidden="true"
                    />
                    <span className="font-mono-tabular">{design.bgColor.toUpperCase()}</span>
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#0C1322]/20"
                      style={{ backgroundColor: design.textColor }}
                      aria-hidden="true"
                    />
                    <span className="font-mono-tabular">{design.textColor.toUpperCase()}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Monthly Quantity Selector & Live INR Price Engine */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[#0C1322]">
                Select Monthly Quantity (Bottles)
              </label>
              <div
                role="group"
                aria-label="Monthly quantity tier"
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                {QUANTITY_TIERS.map((tier) => {
                  const active = quantity === tier.value;
                  const tierRate = calculateQuotePricing({
                    bottleSize: design.bottleSize,
                    bottleStyle: design.bottleStyle,
                    quantity: tier.value,
                  });
                  return (
                    <button
                      key={tier.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setQuantity(tier.value)}
                      className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#0C1322] bg-[#0C1322] text-[#FAF9F6]'
                          : 'border-[#0C1322]/15 bg-white text-[#0C1322] hover:border-[#0C1322]/40'
                      }`}
                    >
                      <span className="font-mono-tabular text-sm font-semibold">{tier.label}</span>
                      <span
                        className={`mt-0.5 text-xs ${
                          active ? 'text-[#D6B87A]' : 'text-[#8C6D32]'
                        } font-mono-tabular`}
                      >
                        {formatINR(tierRate.unitPriceINR)}/bottle
                      </span>
                      <span
                        className={`mt-1 text-[11px] ${
                          active ? 'text-[#FAF9F6]/70' : 'text-[#0C1322]/55'
                        }`}
                      >
                        {tier.note}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic INR Estimate Banner */}
              <div
                data-testid="quote-pricing-summary"
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#C9A96E]/40 bg-[#F7F2E7] px-5 py-4"
              >
                <div>
                  <p className="text-xs font-medium text-[#0C1322]/70">
                    Estimated Rate · {pricing.tierLabel}
                  </p>
                  <p className="mt-0.5 font-mono-tabular text-xl font-semibold text-[#0C1322]">
                    {formatINR(pricing.unitPriceINR)}
                    <span className="text-xs font-normal text-[#0C1322]/65"> / bottle</span>
                    {pricing.savingsPercent > 0 && (
                      <span className="ml-2 text-xs font-medium text-[#163028]">
                        Save {pricing.savingsPercent}% vs MOQ
                      </span>
                    )}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs font-medium text-[#0C1322]/70">Estimated Monthly Total</p>
                  <p className="mt-0.5 font-mono-tabular text-2xl font-semibold text-[#0C1322]">
                    {formatINR(pricing.totalINR)}
                  </p>
                </div>
              </div>
            </div>

            {/* B2B Venue & Contact Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="quote-business-name"
                  className="mb-1.5 block text-xs font-medium text-[#0C1322]/80"
                >
                  Business / Venue Name *
                </label>
                <input
                  id="quote-business-name"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. The Velvet Roast Cafe"
                  className="min-h-[44px] w-full rounded-md border border-[#0C1322]/20 bg-white px-3.5 py-2 text-sm text-[#0C1322] focus:border-[#0C1322] focus:outline-none"
                />
                {fieldErrors.businessName && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.businessName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-contact-name"
                  className="mb-1.5 block text-xs font-medium text-[#0C1322]/80"
                >
                  Contact Person Name *
                </label>
                <input
                  id="quote-contact-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="min-h-[44px] w-full rounded-md border border-[#0C1322]/20 bg-white px-3.5 py-2 text-sm text-[#0C1322] focus:border-[#0C1322] focus:outline-none"
                />
                {fieldErrors.contactName && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.contactName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-phone"
                  className="mb-1.5 block text-xs font-medium text-[#0C1322]/80"
                >
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98201 55432"
                  className="min-h-[44px] w-full rounded-md border border-[#0C1322]/20 bg-white px-3.5 py-2 text-sm text-[#0C1322] focus:border-[#0C1322] focus:outline-none"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-city"
                  className="mb-1.5 block text-xs font-medium text-[#0C1322]/80"
                >
                  Delivery City *
                </label>
                <input
                  id="quote-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai, Bengaluru, Delhi NCR"
                  className="min-h-[44px] w-full rounded-md border border-[#0C1322]/20 bg-white px-3.5 py-2 text-sm text-[#0C1322] focus:border-[#0C1322] focus:outline-none"
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.city}</p>
                )}
              </div>
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
              >
                {serverError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-[#0C1322]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#0C1322]/60">
                No advance payment required to receive your custom digital print proof.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#0C1322] px-6 py-3 text-sm font-medium text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-[#1B2840] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Submitting Quote...' : 'Submit Quote Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
