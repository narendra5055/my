import { useCallback, useEffect, useState } from 'react';
import { AdminOrdersView } from './components/AdminOrdersView';
import { BottleCustomizer } from './components/BottleCustomizer';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProcessAndTrustSection } from './components/ProcessAndTrustSection';
import { QuoteModal } from './components/QuoteModal';
import {
  DEFAULT_DESIGN,
  type BottleDesignConfig,
  type BottleStyle,
} from './shared/pricing';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [design, setDesign] = useState<BottleDesignConfig>(DEFAULT_DESIGN);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToCustomizer = useCallback(() => {
    document.getElementById('customizer')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToVessels = useCallback(() => {
    document.getElementById('vessels')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSelectStyleAndCustomize = useCallback(
    (style: BottleStyle) => {
      setDesign((prev) => ({ ...prev, bottleStyle: style }));
      scrollToCustomizer();
    },
    [scrollToCustomizer]
  );

  const isAdminRoute = currentPath.startsWith('/admin');

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#0C1322]">
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onCustomizeClick={scrollToCustomizer}
      />

      <div className="flex-1">
        {isAdminRoute ? (
          <AdminOrdersView onBackToStorefront={() => navigate('/')} />
        ) : (
          <main>
            <HeroSection
              onCustomizeClick={scrollToCustomizer}
              onExploreVesselsClick={scrollToVessels}
            />

            <BottleCustomizer
              design={design}
              onChange={setDesign}
              onOpenQuoteModal={() => setQuoteModalOpen(true)}
            />

            <ProcessAndTrustSection
              onSelectStyleAndCustomize={handleSelectStyleAndCustomize}
            />
          </main>
        )}
      </div>

      <Footer onNavigate={navigate} onCustomizeClick={scrollToCustomizer} />

      <QuoteModal
        isOpen={quoteModalOpen}
        design={design}
        onClose={() => setQuoteModalOpen(false)}
      />
    </div>
  );
}
