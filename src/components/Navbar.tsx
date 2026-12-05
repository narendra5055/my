import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onCustomizeClick: () => void;
}

export function Navbar({ currentPath, onNavigate, onCustomizeClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = currentPath.startsWith('/admin');

  const handleSectionLink = (sectionId: string) => {
    setMobileOpen(false);
    if (isAdmin) {
      onNavigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#0C1322]/10 bg-[#FAF9F6]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-2xl font-semibold tracking-[0.04em] text-[#0C1322] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A96E]"
        >
          Vellora
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#0C1322]/75"
        >
          <a
            href="#customizer"
            onClick={(e) => {
              e.preventDefault();
              handleSectionLink('customizer');
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0C1322] hover:underline hover:underline-offset-4"
          >
            Label Studio
          </a>
          <a
            href="#vessels"
            onClick={(e) => {
              e.preventDefault();
              handleSectionLink('vessels');
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0C1322] hover:underline hover:underline-offset-4"
          >
            Bottle Collection
          </a>
          <a
            href="#process"
            onClick={(e) => {
              e.preventDefault();
              handleSectionLink('process');
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0C1322] hover:underline hover:underline-offset-4"
          >
            How It Works
          </a>
          <a
            href={isAdmin ? '/' : '/admin'}
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onNavigate(isAdmin ? '/' : '/admin');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0C1322] hover:underline hover:underline-offset-4 ${
              isAdmin ? 'text-[#0C1322] underline underline-offset-4' : ''
            }`}
          >
            {isAdmin ? 'Storefront' : 'Orders Admin'}
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA button (+ mobile toggle on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              if (isAdmin) {
                onNavigate('/');
                setTimeout(onCustomizeClick, 60);
              } else {
                onCustomizeClick();
              }
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0C1322] px-5 py-2.5 text-sm font-medium text-[#FAF9F6] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1A263D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96E]"
          >
            Customize Your Bottle
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#0C1322]/15 text-[#0C1322] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#0C1322]/10 bg-[#FAF9F6] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#0C1322]">
            <button
              type="button"
              onClick={() => handleSectionLink('customizer')}
              className="py-2 text-left"
            >
              Label Studio
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('vessels')}
              className="py-2 text-left"
            >
              Bottle Collection
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('process')}
              className="py-2 text-left"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate(isAdmin ? '/' : '/admin');
              }}
              className="py-2 text-left"
            >
              {isAdmin ? 'Storefront' : 'Orders Admin'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (isAdmin) {
                  onNavigate('/');
                  setTimeout(onCustomizeClick, 60);
                } else {
                  onCustomizeClick();
                }
              }}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0C1322] px-5 py-2.5 text-sm font-medium text-[#FAF9F6]"
            >
              Customize Your Bottle
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
