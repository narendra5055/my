export type BottleSize = '250ml' | '500ml' | '1L';

export type BottleStyle = 'Clear PET' | 'Matte Black' | 'Premium Glass';

export type LabelTemplateId =
  | 'minimalist-luxury'
  | 'classic-cafe'
  | 'modern-bold'
  | 'eco-pure';

export type FontStyle = 'serif' | 'sans' | 'display';

export type OrderStatus = 'Pending' | 'Proof Sent' | 'In Production' | 'Delivered';

export type QuantityTier = 500 | 1000 | 2500 | 5000;

export interface LabelTemplateSpec {
  id: LabelTemplateId;
  name: string;
  subtitle: string;
  defaultBgColor: string;
  defaultTextColor: string;
  defaultFontStyle: FontStyle;
}

export interface BottleDesignConfig {
  bottleSize: BottleSize;
  bottleStyle: BottleStyle;
  templateId: LabelTemplateId;
  templateName: string;
  brandText: string;
  tagline: string;
  bgColor: string;
  textColor: string;
  fontStyle: FontStyle;
  includeQr: boolean;
  logoData: string | null;
  logoScale: number;
}

export interface QuoteSubmissionPayload {
  businessName: string;
  contactName: string;
  phone: string;
  city: string;
  bottleSize: BottleSize;
  bottleStyle: BottleStyle;
  templateName: string;
  brandText: string;
  tagline: string;
  bgColor: string;
  textColor: string;
  fontStyle: FontStyle;
  includeQr: boolean;
  logoData: string | null;
  logoScale: number;
  quantity: number;
}

export interface StoredOrderQuote extends QuoteSubmissionPayload {
  _id: string;
  referenceCode: string;
  estimatedPricePerBottleINR: number;
  totalEstimatedINR: number;
  status: OrderStatus;
  createdAt: string;
}

export interface PricingEstimate {
  unitPriceINR: number;
  totalINR: number;
  baselineUnitPriceINR: number;
  savingsPercent: number;
  tierLabel: string;
}

export const BOTTLE_SIZES: readonly BottleSize[] = ['250ml', '500ml', '1L'];

export const BOTTLE_STYLES: readonly BottleStyle[] = [
  'Clear PET',
  'Matte Black',
  'Premium Glass',
];

export const FONT_STYLES: readonly { id: FontStyle; label: string; sample: string }[] = [
  { id: 'serif', label: 'Editorial Serif', sample: 'Aa' },
  { id: 'sans', label: 'Clean Sans', sample: 'Aa' },
  { id: 'display', label: 'Modern Display', sample: 'AA' },
];

export const QUANTITY_TIERS: readonly { value: QuantityTier; label: string; note: string }[] = [
  { value: 500, label: '500', note: 'Starter MOQ' },
  { value: 1000, label: '1,000', note: 'Boutique Cafe' },
  { value: 2500, label: '2,500', note: 'Fine Dining' },
  { value: 5000, label: '5,000+', note: 'Hotel & Events' },
];

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'Pending',
  'Proof Sent',
  'In Production',
  'Delivered',
];

export const LABEL_TEMPLATES: readonly LabelTemplateSpec[] = [
  {
    id: 'minimalist-luxury',
    name: 'Minimalist Luxury',
    subtitle: 'Hairline border & refined serif spacing',
    defaultBgColor: '#FAF8F3',
    defaultTextColor: '#0C1322',
    defaultFontStyle: 'serif',
  },
  {
    id: 'classic-cafe',
    name: 'Classic Cafe',
    subtitle: 'Warm espresso crest & centered medallion',
    defaultBgColor: '#F4EDE1',
    defaultTextColor: '#2B1F17',
    defaultFontStyle: 'serif',
  },
  {
    id: 'modern-bold',
    name: 'Modern Bold',
    subtitle: 'Full-bleed obsidian wrap & architectural type',
    defaultBgColor: '#0C1322',
    defaultTextColor: '#F5EFE3',
    defaultFontStyle: 'display',
  },
  {
    id: 'eco-pure',
    name: 'Eco & Pure',
    subtitle: 'Botanical contour & mineral wave motif',
    defaultBgColor: '#F2F6F3',
    defaultTextColor: '#163028',
    defaultFontStyle: 'sans',
  },
];

export const DEFAULT_DESIGN: BottleDesignConfig = {
  bottleSize: '500ml',
  bottleStyle: 'Clear PET',
  templateId: 'minimalist-luxury',
  templateName: 'Minimalist Luxury',
  brandText: 'The Velvet Roast Cafe',
  tagline: 'Bandra West · Mumbai · @velvetroast',
  bgColor: '#FAF8F3',
  textColor: '#0C1322',
  fontStyle: 'serif',
  includeQr: true,
  logoData: null,
  logoScale: 1,
};

// INR per-bottle rate table by style, size, and monthly quantity bracket
const RATE_TABLE_INR: Record<BottleStyle, Record<BottleSize, Record<QuantityTier, number>>> = {
  'Clear PET': {
    '250ml': { 500: 15, 1000: 13, 2500: 11, 5000: 10 },
    '500ml': { 500: 18, 1000: 16, 2500: 14, 5000: 12 },
    '1L': { 500: 25, 1000: 22, 2500: 19, 5000: 17 },
  },
  'Matte Black': {
    '250ml': { 500: 26, 1000: 23, 2500: 20, 5000: 18 },
    '500ml': { 500: 32, 1000: 28, 2500: 25, 5000: 22 },
    '1L': { 500: 42, 1000: 38, 2500: 34, 5000: 30 },
  },
  'Premium Glass': {
    '250ml': { 500: 48, 1000: 44, 2500: 39, 5000: 35 },
    '500ml': { 500: 58, 1000: 52, 2500: 46, 5000: 42 },
    '1L': { 500: 78, 1000: 70, 2500: 62, 5000: 56 },
  },
};

export function resolveQuantityTier(quantity: number): QuantityTier {
  if (quantity >= 5000) return 5000;
  if (quantity >= 2500) return 2500;
  if (quantity >= 1000) return 1000;
  return 500;
}

export function calculateQuotePricing(params: {
  bottleSize: BottleSize;
  bottleStyle: BottleStyle;
  quantity: number;
}): PricingEstimate {
  const safeQuantity = Math.max(500, Math.round(Number.isFinite(params.quantity) ? params.quantity : 500));
  const tier = resolveQuantityTier(safeQuantity);
  const sizeRates = RATE_TABLE_INR[params.bottleStyle][params.bottleSize];
  const unitPriceINR = sizeRates[tier];
  const baselineUnitPriceINR = sizeRates[500];
  const savingsPercent =
    baselineUnitPriceINR > unitPriceINR
      ? Math.round(((baselineUnitPriceINR - unitPriceINR) / baselineUnitPriceINR) * 100)
      : 0;

  const tierLabel =
    tier === 5000
      ? '5,000+ bottles / month'
      : `${tier.toLocaleString('en-IN')} bottles / month`;

  return {
    unitPriceINR,
    totalINR: unitPriceINR * safeQuantity,
    baselineUnitPriceINR,
    savingsPercent,
    tierLabel,
  };
}

export function formatINR(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/;
const MAX_LOGO_BYTES = 1_500_000; // ~1.5 MB base64 string limit

export function sanitizeLogoDataUrl(input: unknown): { ok: true; value: string | null } | { ok: false; error: string } {
  if (input === null || input === undefined || input === '') {
    return { ok: true, value: null };
  }
  if (typeof input !== 'string') {
    return { ok: false, error: 'Logo data must be a valid base64 image string.' };
  }
  const trimmed = input.trim();
  if (trimmed.length > MAX_LOGO_BYTES) {
    return { ok: false, error: 'Logo file exceeds the 1MB upload limit.' };
  }
  if (!DATA_IMAGE_RE.test(trimmed)) {
    return { ok: false, error: 'Logo must be a PNG, JPG, WebP, or SVG image.' };
  }
  // Extra guard for SVG data URIs to block active scripts or inline handlers
  if (trimmed.startsWith('data:image/svg+xml;base64,')) {
    const b64 = trimmed.slice('data:image/svg+xml;base64,'.length);
    try {
      const decoded =
        typeof Buffer !== 'undefined'
          ? Buffer.from(b64, 'base64').toString('utf8')
          : atob(b64);
      const lower = decoded.toLowerCase();
      if (
        lower.includes('<script') ||
        lower.includes('<foreignobject') ||
        lower.includes('javascript:') ||
        /\son[a-z]+\s*=/.test(lower)
      ) {
        return { ok: false, error: 'SVG logos cannot contain scripts or event handlers.' };
      }
    } catch {
      return { ok: false, error: 'Invalid SVG encoding.' };
    }
  }
  return { ok: true, value: trimmed };
}

export interface QuoteValidationResult {
  ok: boolean;
  errors: Record<string, string>;
  data?: QuoteSubmissionPayload;
}

export function validateQuotePayload(raw: unknown): QuoteValidationResult {
  const errors: Record<string, string> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, errors: { form: 'Invalid request body.' } };
  }
  const body = raw as Record<string, unknown>;

  const businessName = typeof body.businessName === 'string' ? body.businessName.trim() : '';
  const contactName = typeof body.contactName === 'string' ? body.contactName.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const city = typeof body.city === 'string' ? body.city.trim() : '';
  const brandText = typeof body.brandText === 'string' ? body.brandText.trim() : '';
  const tagline = typeof body.tagline === 'string' ? body.tagline.trim() : '';
  const templateName = typeof body.templateName === 'string' ? body.templateName.trim() : '';
  const bgColor = typeof body.bgColor === 'string' ? body.bgColor.trim() : '';
  const textColor = typeof body.textColor === 'string' ? body.textColor.trim() : '';

  if (businessName.length < 2 || businessName.length > 100) {
    errors.businessName = 'Enter your restaurant, cafe, or hotel name (2–100 characters).';
  }
  if (contactName.length < 2 || contactName.length > 80) {
    errors.contactName = 'Enter a contact person name (2–80 characters).';
  }
  const digitsOnly = phone.replace(/[^\d]/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Enter a valid 10-digit Indian phone or WhatsApp number.';
  }
  if (city.length < 2 || city.length > 60) {
    errors.city = 'Enter your delivery city (e.g., Mumbai, Delhi, Bengaluru).';
  }
  if (brandText.length < 1 || brandText.length > 60) {
    errors.brandText = 'Label brand name must be between 1 and 60 characters.';
  }
  if (tagline.length > 80) {
    errors.tagline = 'Tagline must be 80 characters or fewer.';
  }
  if (!BOTTLE_SIZES.includes(body.bottleSize as BottleSize)) {
    errors.bottleSize = 'Select a valid bottle size (250ml, 500ml, or 1L).';
  }
  if (!BOTTLE_STYLES.includes(body.bottleStyle as BottleStyle)) {
    errors.bottleStyle = 'Select a valid bottle style.';
  }
  const allowedTemplates = LABEL_TEMPLATES.map((t) => t.name);
  if (!allowedTemplates.includes(templateName)) {
    errors.templateName = 'Select a valid label template.';
  }
  if (!HEX_COLOR_RE.test(bgColor)) {
    errors.bgColor = 'Background color must be a valid hex color.';
  }
  if (!HEX_COLOR_RE.test(textColor)) {
    errors.textColor = 'Text color must be a valid hex color.';
  }
  if (!(['serif', 'sans', 'display'] as readonly string[]).includes(String(body.fontStyle))) {
    errors.fontStyle = 'Select a valid font style.';
  }

  const quantityNum = typeof body.quantity === 'number' ? body.quantity : Number(body.quantity);
  if (!Number.isFinite(quantityNum) || quantityNum < 500 || quantityNum > 500000) {
    errors.quantity = 'Monthly quantity must be at least 500 bottles.';
  }

  const logoScaleNum =
    body.logoScale === undefined ? 1 : Number(body.logoScale);
  const safeLogoScale =
    Number.isFinite(logoScaleNum) && logoScaleNum >= 0.4 && logoScaleNum <= 1.8
      ? Number(logoScaleNum.toFixed(2))
      : 1;

  const logoCheck = sanitizeLogoDataUrl(body.logoData);
  if (!logoCheck.ok) {
    errors.logoData = logoCheck.error;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      businessName,
      contactName,
      phone,
      city,
      bottleSize: body.bottleSize as BottleSize,
      bottleStyle: body.bottleStyle as BottleStyle,
      templateName,
      brandText,
      tagline,
      bgColor,
      textColor,
      fontStyle: body.fontStyle as FontStyle,
      includeQr: Boolean(body.includeQr),
      logoData: logoCheck.ok ? logoCheck.value : null,
      logoScale: safeLogoScale,
      quantity: Math.round(quantityNum),
    },
  };
}

export function buildWhatsAppOrderUrl(
  quote: Pick<
    StoredOrderQuote,
    | 'referenceCode'
    | 'businessName'
    | 'contactName'
    | 'city'
    | 'bottleSize'
    | 'bottleStyle'
    | 'templateName'
    | 'brandText'
    | 'quantity'
    | 'estimatedPricePerBottleINR'
    | 'totalEstimatedINR'
    | 'includeQr'
  >,
  conciergeNumber = '917398115055'
): string {
  const safeNumber = conciergeNumber.replace(/[^\d]/g, '') || '917398115055';
  const lines = [
    `Hello Vellora Team, I just submitted a custom bottled water quote (${quote.referenceCode}).`,
    `Venue: ${quote.businessName} (${quote.city})`,
    `Contact: ${quote.contactName}`,
    `Bottle: ${quote.bottleSize} · ${quote.bottleStyle}`,
    `Label: ${quote.templateName} — "${quote.brandText}"${quote.includeQr ? ' (with Menu QR)' : ''}`,
    `Monthly Qty: ${quote.quantity.toLocaleString('en-IN')} bottles`,
    `Estimate: ${formatINR(quote.estimatedPricePerBottleINR)}/bottle · ${formatINR(quote.totalEstimatedINR)} total`,
  ];
  return `https://wa.me/${safeNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}
