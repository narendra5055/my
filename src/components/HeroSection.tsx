import { ArrowDownRight } from 'lucide-react';
import { useState } from 'react';

interface HeroSectionProps {
  onCustomizeClick: () => void;
  onExploreVesselsClick: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_hospitality_table_1796499750139.jpg';

export function HeroSection({ onCustomizeClick, onExploreVesselsClick }: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section className="border-b border-[#0C1322]/10 bg-[#FAF9F6]">
      <div className="mx-auto max-w-[1280px] px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="space-y-6">
              <p className="text-sm font-medium text-[#8C6D32]">
                Bespoke Hospitality Water · Pan-India B2B Supply
              </p>

              <h1 className="font-display text-[clamp(2.5rem,4.2vw,3.9rem)] font-semibold leading-[1.06] tracking-[-0.015em] text-[#0C1322] [text-wrap:balance]">
                Your Restaurant&apos;s Brand, On Every Table.
              </h1>

              <p className="max-w-[46ch] text-base leading-relaxed text-[#0C1322]/72">
                Vellora crafts custom-labeled mineral water bottles for fine-dining restaurants,
                specialty cafes, luxury hotels, and signature events across India. Preview your
                label live, lock in direct factory INR pricing, and approve digital proofs in
                24 hours.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onCustomizeClick}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#0C1322] px-6 py-3 text-sm font-medium text-[#FAF9F6] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B2840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96E]"
                >
                  Customize Your Bottle
                  <ArrowDownRight className="h-4 w-4 text-[#D6B87A]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onExploreVesselsClick}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-[#0C1322]/20 bg-white px-5 py-3 text-sm font-medium text-[#0C1322] whitespace-nowrap shrink-0 transition-colors hover:border-[#0C1322]/45 hover:bg-[#F5F2EB]"
                >
                  Explore Bottle Formats
                </button>
              </div>
            </div>

            <div className="mt-10 border-t border-[#0C1322]/10 pt-6">
              <p className="text-xs font-medium text-[#0C1322]/60">
                BIS IS:14543 &amp; FSSAI Certified · Waterproof Matte &amp; Gloss Labels · Starting at 500 Bottles MOQ
              </p>
            </div>
          </div>

          {/* Primary 16:9 Editorial Hospitality Visual */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-[#0C1322]/10 bg-[#EAE5DC] shadow-[0_24px_60px_-28px_rgba(12,19,34,0.28)]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Fine-dining restaurant table set with crystal glassware and a custom-labeled luxury water bottle"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[360px] flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] to-[#DCD4C6] p-8 text-center">
                  <span className="font-display text-3xl text-[#0C1322]">Vellora Hospitality</span>
                  <span className="mt-2 text-sm text-[#0C1322]/65">
                    Custom-Labeled Mineral Water for Fine Dining &amp; Luxury Hotels
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C1322]/75 via-[#0C1322]/25 to-transparent px-6 py-5">
                <p className="text-xs font-medium text-[#FAF9F6]/90">
                  Featured Table Setting · 500ml Heavy-Base Flint Glass with Waterproof Ivory Cotton Label
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Key Hospitality Proof Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#0C1322]/10 pt-8 md:grid-cols-4">
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#0C1322]">₹12 – ₹78</p>
            <p className="mt-1 text-xs text-[#0C1322]/65">Direct factory INR range per bottle</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#0C1322]">500 Units</p>
            <p className="mt-1 text-xs text-[#0C1322]/65">Low monthly MOQ for boutique venues</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#0C1322]">24 Hours</p>
            <p className="mt-1 text-xs text-[#0C1322]/65">Print-ready digital proof turnaround</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-semibold text-[#0C1322]">7–10 Days</p>
            <p className="mt-1 text-xs text-[#0C1322]/65">Pan-India hospitality dispatch</p>
          </div>
        </div>
      </div>
    </section>
  );
}
