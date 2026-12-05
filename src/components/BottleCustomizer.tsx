import {
  Check,
  Download,
  ImagePlus,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  BOTTLE_SIZES,
  BOTTLE_STYLES,
  DEFAULT_DESIGN,
  FONT_STYLES,
  LABEL_TEMPLATES,
  calculateQuotePricing,
  formatINR,
  sanitizeLogoDataUrl,
  type BottleDesignConfig,
  type LabelTemplateSpec,
} from '../shared/pricing';
import { CANVAS_HEIGHT, CANVAS_WIDTH, renderBottleMockup } from '../utils/bottleCanvas';

interface BottleCustomizerProps {
  design: BottleDesignConfig;
  onChange: (next: BottleDesignConfig) => void;
  onOpenQuoteModal: () => void;
}

const CURATED_BG_SWATCHES = [
  { hex: '#FAF8F3', name: 'Alabaster Ivory' },
  { hex: '#F4EDE1', name: 'Warm Champagne' },
  { hex: '#0C1322', name: 'Obsidian Navy' },
  { hex: '#1B2D26', name: 'Deep Forest' },
  { hex: '#2B1F17', name: 'Espresso Roast' },
  { hex: '#FFFFFF', name: 'Pure Crisp White' },
];

const CURATED_TEXT_SWATCHES = [
  { hex: '#0C1322', name: 'Obsidian Ink' },
  { hex: '#FAF8F3', name: 'Ivory Silk' },
  { hex: '#C9A96E', name: 'Brushed Gold' },
  { hex: '#2B1F17', name: 'Roast Umber' },
  { hex: '#163028', name: 'Botanical Pine' },
];

export function BottleCustomizer({
  design,
  onChange,
  onOpenQuoteModal,
}: BottleCustomizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loadedLogo, setLoadedLogo] = useState<HTMLImageElement | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);

  const starterPricing = calculateQuotePricing({
    bottleSize: design.bottleSize,
    bottleStyle: design.bottleStyle,
    quantity: 500,
  });
  const bulkPricing = calculateQuotePricing({
    bottleSize: design.bottleSize,
    bottleStyle: design.bottleStyle,
    quantity: 5000,
  });

  // Ensure Google Fonts are loaded before final canvas typography paint
  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }
    return () => {
      active = false;
    };
  }, []);

  // Load uploaded logo data URL into an HTMLImageElement
  useEffect(() => {
    if (!design.logoData) {
      setLoadedLogo(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setLoadedLogo(img);
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setLoadedLogo(null);
        setLogoError('Could not render that image file. Try a standard PNG, JPG, or SVG.');
      }
    };
    img.src = design.logoData;
    return () => {
      cancelled = true;
    };
  }, [design.logoData]);

  // Repaint live HTML5 canvas whenever design, logo, or fonts update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderBottleMockup(ctx, design, loadedLogo);
  }, [design, loadedLogo, fontsReady]);

  const handleSelectTemplate = (template: LabelTemplateSpec) => {
    onChange({
      ...design,
      templateId: template.id,
      templateName: template.name,
      bgColor: template.defaultBgColor,
      textColor: template.defaultTextColor,
      fontStyle: template.defaultFontStyle,
    });
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1_000_000) {
      setLogoError('Logo must be smaller than 1 MB.');
      e.target.value = '';
      return;
    }

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setLogoError('Please upload a PNG, JPG, or SVG file.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const check = sanitizeLogoDataUrl(result);
      if (!check.ok) {
        setLogoError(check.error);
        return;
      }
      onChange({ ...design, logoData: check.value });
    };
    reader.onerror = () => {
      setLogoError('Failed to read the selected logo file.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const safeSlug =
      design.brandText
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'vellora-bottle';
    const link = document.createElement('a');
    link.download = `${safeSlug}-${design.bottleSize}-mockup.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadNotice('High-resolution PNG mockup downloaded.');
    window.setTimeout(() => setDownloadNotice(null), 3200);
  };

  return (
    <section id="customizer" className="scroll-mt-16 border-b border-[#0C1322]/10 bg-white">
      <div className="mx-auto max-w-[1280px] px-6 py-12 lg:py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#0C1322]/10 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-[#8C6D32]">Interactive Design Studio</p>
            <h2 className="mt-1.5 font-display text-[clamp(2rem,3.2vw,2.75rem)] font-semibold leading-tight text-[#0C1322] [text-wrap:balance]">
              Design Your Custom Bottle Label Live
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setLogoError(null);
              onChange({ ...DEFAULT_DESIGN });
            }}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-md border border-[#0C1322]/15 px-4 py-2 text-xs font-medium text-[#0C1322]/75 whitespace-nowrap shrink-0 transition-colors hover:border-[#0C1322]/35 hover:text-[#0C1322] md:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to Sample Venue
          </button>
        </div>

        {/* Split-Screen Studio: Controls Left, Live Bottle Mockup Right */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Controls Panel */}
          <div className="space-y-8 lg:col-span-6">
            {/* 1. Bottle Format & Material */}
            <div className="space-y-5 border-b border-[#0C1322]/10 pb-8">
              <h3 className="text-sm font-semibold text-[#0C1322]">01. Bottle Size &amp; Material</h3>

              <div>
                <span className="mb-2 block text-xs font-medium text-[#0C1322]/65">
                  Bottle Size
                </span>
                <div
                  role="group"
                  aria-label="Bottle size"
                  className="grid grid-cols-3 gap-2 rounded-lg bg-[#F4F1EA] p-1"
                >
                  {BOTTLE_SIZES.map((size) => {
                    const active = design.bottleSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange({ ...design, bottleSize: size })}
                        className={`min-h-[42px] rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#0C1322] text-[#FAF9F6] shadow-sm'
                            : 'text-[#0C1322]/75 hover:bg-white/70 hover:text-[#0C1322]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-[#0C1322]/65">
                  Bottle Style
                </span>
                <div
                  role="group"
                  aria-label="Bottle style"
                  className="grid grid-cols-3 gap-2 rounded-lg bg-[#F4F1EA] p-1"
                >
                  {BOTTLE_STYLES.map((style) => {
                    const active = design.bottleStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange({ ...design, bottleStyle: style })}
                        className={`min-h-[42px] rounded-md px-2.5 py-2 text-xs font-medium sm:text-sm whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#0C1322] text-[#FAF9F6] shadow-sm'
                            : 'text-[#0C1322]/75 hover:bg-white/70 hover:text-[#0C1322]'
                        }`}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Label Templates */}
            <div className="space-y-4 border-b border-[#0C1322]/10 pb-8">
              <h3 className="text-sm font-semibold text-[#0C1322]">02. Label Template</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {LABEL_TEMPLATES.map((tpl) => {
                  const active = design.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectTemplate(tpl)}
                      className={`flex items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-[#0C1322] bg-[#FAF8F3]'
                          : 'border-[#0C1322]/12 bg-white hover:border-[#0C1322]/35'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-[#0C1322]/20"
                            style={{ backgroundColor: tpl.defaultBgColor }}
                            aria-hidden="true"
                          />
                          <span className="truncate text-sm font-semibold text-[#0C1322]">
                            {tpl.name}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-snug text-[#0C1322]/65">
                          {tpl.subtitle}
                        </p>
                      </div>
                      {active && (
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6D32]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Brand Copy & Logo Upload */}
            <div className="space-y-5 border-b border-[#0C1322]/10 pb-8">
              <h3 className="text-sm font-semibold text-[#0C1322]">03. Brand Identity &amp; Logo</h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="brand-name-input"
                    className="mb-1.5 block text-xs font-medium text-[#0C1322]/75"
                  >
                    Restaurant / Cafe Name
                  </label>
                  <input
                    id="brand-name-input"
                    type="text"
                    maxLength={60}
                    value={design.brandText}
                    onChange={(e) => onChange({ ...design, brandText: e.target.value })}
                    placeholder="e.g. The Velvet Roast Cafe"
                    className="min-h-[44px] w-full rounded-md border border-[#0C1322]/18 bg-white px-3.5 py-2 text-sm text-[#0C1322] placeholder:text-[#0C1322]/35 focus:border-[#0C1322] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="brand-tagline-input"
                    className="mb-1.5 block text-xs font-medium text-[#0C1322]/75"
                  >
                    Tagline / Location / Instagram
                  </label>
                  <input
                    id="brand-tagline-input"
                    type="text"
                    maxLength={80}
                    value={design.tagline}
                    onChange={(e) => onChange({ ...design, tagline: e.target.value })}
                    placeholder="e.g. Bandra West · @velvetroast"
                    className="min-h-[44px] w-full rounded-md border border-[#0C1322]/18 bg-white px-3.5 py-2 text-sm text-[#0C1322] placeholder:text-[#0C1322]/35 focus:border-[#0C1322] focus:outline-none"
                  />
                </div>
              </div>

              {/* Logo Upload & Size Slider */}
              <div className="rounded-lg border border-[#0C1322]/12 bg-[#FAF9F6] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#0C1322]">Venue Logo (Optional)</p>
                    <p className="text-xs text-[#0C1322]/60">
                      Accepts PNG, JPG, or SVG · Max 1 MB
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      className="sr-only"
                      id="logo-file-upload"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#0C1322]/20 bg-white px-3.5 py-2 text-xs font-medium text-[#0C1322] whitespace-nowrap transition-colors hover:border-[#0C1322]/45"
                    >
                      <ImagePlus className="h-4 w-4 text-[#8C6D32]" aria-hidden="true" />
                      {design.logoData ? 'Replace Logo' : 'Upload Logo'}
                    </button>

                    {design.logoData && (
                      <button
                        type="button"
                        aria-label="Remove uploaded logo"
                        onClick={() => {
                          setLogoError(null);
                          onChange({ ...design, logoData: null, logoScale: 1 });
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                {logoError && (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-red-700">
                    {logoError}
                  </p>
                )}

                {design.logoData && (
                  <div className="mt-4 border-t border-[#0C1322]/10 pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="logo-size-slider" className="font-medium text-[#0C1322]/80">
                        Logo Size on Label
                      </label>
                      <span className="font-mono-tabular text-[#0C1322]/70">
                        {Math.round(design.logoScale * 100)}%
                      </span>
                    </div>
                    <input
                      id="logo-size-slider"
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.05}
                      value={design.logoScale}
                      onChange={(e) =>
                        onChange({ ...design, logoScale: Number(e.target.value) })
                      }
                      className="vellora-slider mt-2.5 w-full"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 4. Colors, Typography & Menu QR */}
            <div className="space-y-6">
              <h3 className="text-sm font-semibold text-[#0C1322]">
                04. Colors, Typography &amp; Menu QR
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Label Background Color */}
                <div>
                  <label
                    htmlFor="label-bg-color"
                    className="mb-2 block text-xs font-medium text-[#0C1322]/75"
                  >
                    Label Background Color
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      id="label-bg-color"
                      type="color"
                      value={design.bgColor}
                      onChange={(e) => onChange({ ...design, bgColor: e.target.value })}
                      className="h-10 w-12 cursor-pointer rounded border border-[#0C1322]/20 bg-white p-1"
                    />
                    <span className="font-mono-tabular text-xs text-[#0C1322]/75">
                      {design.bgColor.toUpperCase()}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CURATED_BG_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.hex}
                        type="button"
                        aria-label={`Set label background to ${swatch.name}`}
                        onClick={() => onChange({ ...design, bgColor: swatch.hex })}
                        className={`h-7 w-7 rounded-full border transition-transform hover:scale-110 ${
                          design.bgColor.toLowerCase() === swatch.hex.toLowerCase()
                            ? 'ring-2 ring-[#0C1322] ring-offset-2'
                            : 'border-[#0C1322]/20'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Label Text Color */}
                <div>
                  <label
                    htmlFor="label-text-color"
                    className="mb-2 block text-xs font-medium text-[#0C1322]/75"
                  >
                    Label Text Color
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      id="label-text-color"
                      type="color"
                      value={design.textColor}
                      onChange={(e) => onChange({ ...design, textColor: e.target.value })}
                      className="h-10 w-12 cursor-pointer rounded border border-[#0C1322]/20 bg-white p-1"
                    />
                    <span className="font-mono-tabular text-xs text-[#0C1322]/75">
                      {design.textColor.toUpperCase()}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CURATED_TEXT_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.hex}
                        type="button"
                        aria-label={`Set label text color to ${swatch.name}`}
                        onClick={() => onChange({ ...design, textColor: swatch.hex })}
                        className={`h-7 w-7 rounded-full border transition-transform hover:scale-110 ${
                          design.textColor.toLowerCase() === swatch.hex.toLowerCase()
                            ? 'ring-2 ring-[#0C1322] ring-offset-2'
                            : 'border-[#0C1322]/20'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Font Style Selector */}
              <div>
                <span className="mb-2 block text-xs font-medium text-[#0C1322]/75">
                  Label Typography
                </span>
                <div
                  role="group"
                  aria-label="Font style"
                  className="grid grid-cols-3 gap-2 rounded-lg bg-[#F4F1EA] p-1"
                >
                  {FONT_STYLES.map((font) => {
                    const active = design.fontStyle === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange({ ...design, fontStyle: font.id })}
                        className={`min-h-[42px] rounded-md px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#0C1322] text-[#FAF9F6] shadow-sm'
                            : 'text-[#0C1322]/75 hover:bg-white/70 hover:text-[#0C1322]'
                        }`}
                      >
                        {font.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Menu QR Toggle */}
              <div className="flex items-center justify-between gap-4 rounded-lg border border-[#0C1322]/12 bg-[#FAF9F6] px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <QrCode className="h-5 w-5 shrink-0 text-[#8C6D32]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-[#0C1322]">
                      Include &ldquo;Scan for Menu&rdquo; QR Code
                    </p>
                    <p className="text-xs text-[#0C1322]/60">
                      Link guests directly to your digital menu or Instagram page
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={design.includeQr}
                  aria-label="Toggle Scan for Menu QR code on label"
                  onClick={() => onChange({ ...design, includeQr: !design.includeQr })}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96E] ${
                    design.includeQr ? 'bg-[#0C1322]' : 'bg-[#0C1322]/20'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      design.includeQr ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Right Sticky Live Bottle Preview Stage */}
          <div className="lg:sticky lg:top-20 lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#0C1322]/12 bg-[#EFECE4] shadow-[0_24px_60px_-28px_rgba(12,19,34,0.22)]">
              {/* Quiet Spec Bar above Canvas */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0C1322]/10 bg-white px-5 py-3 text-xs text-[#0C1322]/70">
                <span>
                  {design.bottleSize} · {design.bottleStyle} · {design.templateName}
                </span>
                <span className="font-mono-tabular font-medium text-[#0C1322]">
                  {formatINR(bulkPricing.unitPriceINR)} – {formatINR(starterPricing.unitPriceINR)} / bottle
                </span>
              </div>

              {/* Seamless Edge-to-Edge Live HTML5 Canvas Mockup */}
              <div className="relative flex items-center justify-center bg-[#F4F1EA]">
                <canvas
                  ref={canvasRef}
                  width={CANVAS_WIDTH}
                  height={CANVAS_HEIGHT}
                  data-testid="bottle-preview-canvas"
                  data-brand-text={design.brandText}
                  data-bottle-size={design.bottleSize}
                  data-bottle-style={design.bottleStyle}
                  data-template={design.templateName}
                  data-include-qr={String(design.includeQr)}
                  aria-label={`Live mockup of a ${design.bottleSize} ${design.bottleStyle} bottle labeled ${design.brandText}`}
                  className="block max-h-[540px] w-full object-contain"
                />
              </div>

              {/* Primary Export & Quote Action Bar */}
              <div className="border-t border-[#0C1322]/10 bg-white p-4 sm:p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#0C1322]/22 bg-white px-4 py-3 text-sm font-medium text-[#0C1322] whitespace-nowrap transition-colors hover:border-[#0C1322]/50 hover:bg-[#FAF9F6]"
                  >
                    <Download className="h-4 w-4 text-[#8C6D32]" aria-hidden="true" />
                    Download Mockup (PNG)
                  </button>

                  <button
                    type="button"
                    onClick={onOpenQuoteModal}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#0C1322] px-4 py-3 text-sm font-medium text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-[#1B2840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96E]"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#D6B87A]" aria-hidden="true" />
                    Order This Design / Get Quote
                  </button>
                </div>

                {downloadNotice && (
                  <p
                    role="status"
                    className="mt-3 text-center text-xs font-medium text-[#163028]"
                  >
                    {downloadNotice}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
