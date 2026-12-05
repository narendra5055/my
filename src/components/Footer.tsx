interface FooterProps {
  onNavigate: (path: string) => void;
  onCustomizeClick: () => void;
}

export function Footer({ onNavigate, onCustomizeClick }: FooterProps) {
  return (
    <footer className="bg-[#0C1322] text-[#FAF9F6]">
      <div className="mx-auto max-w-[1280px] px-6 py-14">
        <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <span className="font-display text-2xl font-semibold tracking-[0.04em] text-[#FAF9F6]">
              Vellora
            </span>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#FAF9F6]/70">
              Bespoke custom-labeled mineral water bottles engineered for India&apos;s finest
              restaurants, specialty cafes, luxury hotels, and signature events.
            </p>
            <p className="mt-4 text-xs text-[#D6B87A]">
              BIS IS:14543 &amp; FSSAI Licensed · Mumbai · New Delhi · Bengaluru · Goa
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#FAF9F6]/60">Navigation</p>
            <ul className="mt-3 space-y-2.5 text-sm text-[#FAF9F6]/80">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('/');
                    setTimeout(onCustomizeClick, 60);
                  }}
                  className="transition-colors hover:text-[#D6B87A]"
                >
                  Interactive Label Studio
                </button>
              </li>
              <li>
                <a
                  href="#vessels"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                    setTimeout(() => {
                      document.getElementById('vessels')?.scrollIntoView({ behavior: 'smooth' });
                    }, 60);
                  }}
                  className="transition-colors hover:text-[#D6B87A]"
                >
                  Bottle Formats &amp; INR Rates
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/admin');
                  }}
                  className="transition-colors hover:text-[#D6B87A]"
                >
                  Orders Admin Console
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#FAF9F6]/60">Hospitality Desk</p>
            <p className="mt-3 text-sm text-[#FAF9F6]/85">narendrabind221356@gmail.com</p>
            <p className="mt-1 font-mono-tabular text-sm text-[#FAF9F6]/75">+91  73981 15055</p>
            <p className="mt-2 text-xs text-[#FAF9F6]/55">Mon – Sat · 9:30 AM – 7:00 PM IST</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#FAF9F6]/50 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Vellora Hospitality Beverages Pvt. Ltd.</p>
          <p>Custom Mineral Water Packaging · All Prices in Indian Rupees (₹)</p>
        </div>
      </div>
    </footer>
  );
}
