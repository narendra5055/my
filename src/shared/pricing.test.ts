import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuotePricing,
  formatINR,
  validateQuotePayload,
  buildWhatsAppOrderUrl,
  sanitizeLogoDataUrl,
} from './pricing';

test('Clear PET 500ml pricing follows INR bulk tiers from ₹18 down to ₹12', () => {
  const q500 = calculateQuotePricing({ bottleSize: '500ml', bottleStyle: 'Clear PET', quantity: 500 });
  assert.equal(q500.unitPriceINR, 18);
  assert.equal(q500.totalINR, 9000);
  assert.equal(q500.savingsPercent, 0);

  const q1000 = calculateQuotePricing({ bottleSize: '500ml', bottleStyle: 'Clear PET', quantity: 1000 });
  assert.equal(q1000.unitPriceINR, 16);
  assert.equal(q1000.totalINR, 16000);

  const q2500 = calculateQuotePricing({ bottleSize: '500ml', bottleStyle: 'Clear PET', quantity: 2500 });
  assert.equal(q2500.unitPriceINR, 14);
  assert.equal(q2500.totalINR, 35000);

  const q5000 = calculateQuotePricing({ bottleSize: '500ml', bottleStyle: 'Clear PET', quantity: 5000 });
  assert.equal(q5000.unitPriceINR, 12);
  assert.equal(q5000.totalINR, 60000);
  assert.equal(q5000.savingsPercent, 33);
});

test('Matte Black and Premium Glass carry progressively higher tiers across sizes', () => {
  const pet500 = calculateQuotePricing({ bottleSize: '500ml', bottleStyle: 'Clear PET', quantity: 1000 });
  const matte500 = calculateQuotePricing({ bottleSize: '500ml', bottleStyle: 'Matte Black', quantity: 1000 });
  const glass500 = calculateQuotePricing({ bottleSize: '500ml', bottleStyle: 'Premium Glass', quantity: 1000 });

  assert.ok(pet500.unitPriceINR < matte500.unitPriceINR);
  assert.ok(matte500.unitPriceINR < glass500.unitPriceINR);

  const glass250 = calculateQuotePricing({ bottleSize: '250ml', bottleStyle: 'Premium Glass', quantity: 1000 });
  const glass1L = calculateQuotePricing({ bottleSize: '1L', bottleStyle: 'Premium Glass', quantity: 1000 });
  assert.ok(glass250.unitPriceINR < glass500.unitPriceINR);
  assert.ok(glass500.unitPriceINR < glass1L.unitPriceINR);
});

test('formatINR uses Indian numbering convention', () => {
  assert.equal(formatINR(18), '₹18');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(560000), '₹5,60,000');
});

test('validateQuotePayload accepts valid hospitality quote and rejects invalid inputs', () => {
  const valid = validateQuotePayload({
    businessName: 'The Velvet Roast Cafe',
    contactName: 'Aarav Mehta',
    phone: '+91 98201 55432',
    city: 'Mumbai',
    bottleSize: '500ml',
    bottleStyle: 'Premium Glass',
    templateName: 'Minimalist Luxury',
    brandText: 'The Velvet Roast Cafe',
    tagline: 'Bandra West · Mumbai',
    bgColor: '#FAF8F3',
    textColor: '#0C1322',
    fontStyle: 'serif',
    includeQr: true,
    logoData: null,
    logoScale: 1.1,
    quantity: 2500,
  });

  assert.equal(valid.ok, true);
  assert.equal(valid.data?.businessName, 'The Velvet Roast Cafe');
  assert.equal(valid.data?.quantity, 2500);

  const invalid = validateQuotePayload({
    businessName: '',
    contactName: { $gt: '' },
    phone: '123',
    city: '',
    bottleSize: '999ml',
    bottleStyle: 'Clear PET',
    templateName: 'Unknown',
    brandText: '',
    bgColor: 'not-a-hex',
    textColor: '#000000',
    fontStyle: 'serif',
    includeQr: false,
    quantity: 100,
  });

  assert.equal(invalid.ok, false);
  assert.ok(invalid.errors.businessName);
  assert.ok(invalid.errors.contactName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.bottleSize);
  assert.ok(invalid.errors.bgColor);
  assert.ok(invalid.errors.quantity);
});

test('sanitizeLogoDataUrl blocks unsafe SVG script payloads while allowing safe PNG data URLs', () => {
  const safePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  assert.equal(sanitizeLogoDataUrl(safePng).ok, true);

  const maliciousSvg =
    'data:image/svg+xml;base64,' +
    Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>').toString('base64');
  assert.equal(sanitizeLogoDataUrl(maliciousSvg).ok, false);

  assert.equal(sanitizeLogoDataUrl('javascript:alert(1)').ok, false);
});

test('buildWhatsAppOrderUrl encodes order details safely', () => {
  const url = buildWhatsAppOrderUrl({
    referenceCode: 'VLR-2026-1042',
    businessName: 'Saffron & Salt',
    contactName: 'Meera Nair',
    city: 'Bengaluru',
    bottleSize: '500ml',
    bottleStyle: 'Matte Black',
    templateName: 'Modern Bold',
    brandText: 'Saffron & Salt',
    quantity: 1000,
    estimatedPricePerBottleINR: 28,
    totalEstimatedINR: 28000,
    includeQr: true,
  });

  assert.ok(url.startsWith('https://wa.me/917398115055?text='));
  assert.ok(url.includes(encodeURIComponent('VLR-2026-1042')));
  assert.ok(url.includes(encodeURIComponent('Saffron & Salt')));
  assert.ok(url.includes(encodeURIComponent('₹28,000')));
});
