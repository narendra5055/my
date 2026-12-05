import { useState } from 'react';
import { calculateQuotePricing, formatINR, type BottleStyle } from '../shared/pricing';

interface ProcessAndTrustSectionProps {
  onSelectStyleAndCustomize: (style: BottleStyle) => void;
}

const TRIO_IMAGE_PATH = '/src/assets/images/craft_bottle_trio_1796499750347.jpg';
const LOUNGE_IMAGE_PATH = '/src/assets/images/venue_lounge_ambiance_1796499750139.jpg';

const WORKFLOW_STEPS = [
  {
    number: '01.',
    title: 'Customize Label Online',
    description:
      'Choose your bottle silhouette, upload your venue crest, refine colors and Menu QR placement, and preview the finished bottle live.',
  },
  {
    number: '02.',
    title: 'Approve Digital Proof',
    description:
      'Our hospitality print specialists send a calibrated CMYK press proof with waterproof finish recommendations within 24 hours.',
  },
  {
    number: '03.',
    title: 'We Print & Bottle',
    description:
      'Produced in our BIS IS:14543 & FSSAI certified bottling lines with crisp mineral water and ice-bucket waterproof BOPP labels.',
  },
  {
    number: '04.',
    title: 'Fast Delivery to Your Venue',
    description:
      'Scheduled case deliveries straight to your restaurant, hotel pantry, or banquet venue across Mumbai, Delhi NCR, Bengaluru, Goa, and pan-India.',
  },
];

const HOSPITALITY_HIGHLIGHTS = [
  {
    title: 'Waterproof Matte & Glossy Labels',
    detail:
      'Engineered to stay crisp through ice buckets, chilled wine coolers, and humid coastal dining rooms without peeling or ink bleed.',
  },
  {
    title: 'BIS & FSSAI Certified Mineral Water',
    detail:
      'Balanced mineral profile (pH 7.4, controlled TDS) with batch-level lab certification for five-star hotel and restaurant compliance.',
  },
  {
    title: 'Low Minimum Order Quantity',
    detail:
      'Start from just 500 bottles per month so independent specialty cafes, tasting-menu dining rooms, and private weddings can brand every table.',
  },
  {
    title: 'Reliable Scheduled Replenishment',
    detail:
      'Dedicated account concierge and automatic monthly re-orders ensure your floor team never runs short during weekend service.',
  },
];

export function ProcessAndTrustSection({
  onSelectStyleAndCustomize,
}: ProcessAndTrustSectionProps) {
  const [trioError, setTrioError] = useState(false);
  const [loungeError, setLoungeError] = useState(false);

  const vesselTiers: { style: BottleStyle; summary: string; bestFor: string }[] = [
    {
      style: 'Clear PET',
      summary: 'Crystal-clarity food-grade cylindrical PET with brushed silver cap.',
      bestFor: 'Specialty Cafes · Events · Banquets',
    },
    {
      style: 'Matte Black',
      summary: 'Soft-touch obsidian finish with brushed champagne collar for dramatic table presence.',
      bestFor: 'Cocktail Lounges · Boutique Hotels · Nightlife',
    },
    {
      style: 'Premium Glass',
      summary: 'Heavy-base flint glass carafe with machined brushed-gold aluminum closure.',
      bestFor: 'Fine Dining · Tasting Menus · Luxury Suites',
    },
  ];

  return (
    <>
      {/* Vessel Collection Showcase */}
      <section id="vessels" className="scroll-mt-20 border-b border-[#0C1322]/10 bg-[#FAF9F6]">
        <div className="mx-auto max-w-[1280px] px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-xl border border-[#0C1322]/10 bg-[#EAE5DC]">
                {!trioError ? (
                  <img
                    src={TRIO_IMAGE_PATH}
                    alt="Three Vellora bottle finishes on travertine stone: Clear PET, Matte Black, and Premium Glass"
                    referrerPolicy="no-referrer"
                    onError={() => setTrioError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] items-center justify-center bg-[#EAE5DC] p-8 text-center">
                    <span className="font-display text-2xl text-[#0C1322]">
                      Clear PET · Matte Black · Premium Glass
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-sm font-medium text-[#8C6D32]">Vessel Architecture</p>
                <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-tight text-[#0C1322] [text-wrap:balance]">
                  Three Silhouettes Tailored for Hospitality Service
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#0C1322]/70">
                  Available across 250ml tasting pours, 500ml table standards, and 1L sharing
                  carafes. Select a vessel to load it directly into the studio.
                </p>
              </div>

              <div className="mt-8 divide-y divide-[#0C1322]/10 border-y border-[#0C1322]/10">
                {vesselTiers.map((tier) => {
                  const low = calculateQuotePricing({
                    bottleSize: '500ml',
                    bottleStyle: tier.style,
                    quantity: 5000,
                  });
                  const high = calculateQuotePricing({
                    bottleSize: '500ml',
                    bottleStyle: tier.style,
                    quantity: 500,
                  });
                  return (
                    <div
                      key={tier.style}
                      className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                    >
                      <div className="max-w-md">
                        <div className="flex items-baseline gap-3">
                          <h3 className="text-base font-semibold text-[#0C1322]">{tier.style}</h3>
                          <span className="font-mono-tabular text-xs font-medium text-[#8C6D32]">
                            {formatINR(low.unitPriceINR)} – {formatINR(high.unitPriceINR)} / 500ml
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#0C1322]/68">
                          {tier.summary}
                        </p>
                        <p className="mt-1 text-xs text-[#0C1322]/50">{tier.bestFor}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectStyleAndCustomize(tier.style)}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#0C1322]/20 bg-white px-4 py-2 text-xs font-medium text-[#0C1322] whitespace-nowrap shrink-0 transition-colors hover:border-[#0C1322] hover:bg-[#0C1322] hover:text-[#FAF9F6]"
                      >
                        Customize {tier.style}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step How It Works & Hospitality Standards */}
      <section id="process" className="scroll-mt-20 border-b border-[#0C1322]/10 bg-white">
        <div className="mx-auto max-w-[1280px] px-6 py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#8C6D32]">Production &amp; Fulfillment</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-tight text-[#0C1322] [text-wrap:balance]">
              From Online Proof to Your Dining Room in Four Steps
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.number}
                className="flex flex-col border-t border-[#0C1322]/15 pt-5"
              >
                <span className="font-mono-tabular text-sm font-semibold text-[#8C6D32]">
                  {step.number}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#0C1322]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0C1322]/68">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Editorial Ambiance + Trust Standards Split */}
          <div className="mt-16 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              {HOSPITALITY_HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-[#0C1322]/10 bg-[#FAF9F6] p-6"
                >
                  <h3 className="text-base font-semibold text-[#0C1322]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0C1322]/70">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-[#0C1322]/10 bg-[#0C1322]">
                {!loungeError ? (
                  <img
                    src={LOUNGE_IMAGE_PATH}
                    alt="Boutique hotel dining lounge with bespoke labeled water bottles at golden hour"
                    referrerPolicy="no-referrer"
                    onError={() => setLoungeError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] items-center justify-center p-8 text-center text-[#FAF9F6]">
                    <span className="font-display text-2xl">Trusted by Leading Indian Venues</span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C1322]/85 via-[#0C1322]/45 to-transparent p-6 text-[#FAF9F6]">
                  <p className="font-display text-xl font-medium">
                    &ldquo;Every guest notices the bottle before the menu arrives. Our table check
                    experience feels cohesive from the very first pour.&rdquo;
                  </p>
                  <p className="mt-2 text-xs text-[#FAF9F6]/80">
                    Ananya Rao · Beverage Director, The Banyan Room, Bengaluru
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
