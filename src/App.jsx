import { useState, useEffect, lazy, Suspense } from "react";
import Navbar from "./components/Navbar";
import BrandHeadlineTicker from "./components/BrandHeadlineTicker";
import Hero from "./components/Hero";
import CurtainSection from "./components/CurtainSection";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import LazySection from "./components/LazySection";
import ErrorBoundary from "./components/ErrorBoundary";
import { LanguageProvider } from "./context/LanguageContext";

// Lazy-loaded Below-the-Fold Sections (Dramatically accelerates initial phone page load)
const Calculator = lazy(() => import("./components/Calculator"));
const BentoGallery = lazy(() => import("./components/BentoGallery"));
const HowItWorks = lazy(() => import("./components/HowItWorks"));
const Services = lazy(() => import("./components/Services"));
const Testimonials = lazy(() => import("./components/Testimonials"));
const FAQ = lazy(() => import("./components/FAQ"));
const Contact = lazy(() => import("./components/Contact"));
const Footer = lazy(() => import("./components/Footer"));

// Deferred Floating Assistants (Zero overhead during initial paint)
const AIChatbot = lazy(() => import("./components/AIChatbot"));

// Lazy-loaded Modals & Independent Portal Pages for Fast Initial Mobile Load
const AdminModal = lazy(() => import("./components/AdminModal"));
const CalculatorModal = lazy(() => import("./components/CalculatorModal"));
const OnGridPage = lazy(() => import("./pages/OnGridPage"));
const OffGridPage = lazy(() => import("./pages/OffGridPage"));
const ElectronicsPage = lazy(() => import("./pages/ElectronicsPage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const CertificatesPage = lazy(() => import("./pages/CertificatesPage"));

function AppContent() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [prefilledQuote, setPrefilledQuote] = useState(null);
  const [loadChatbot, setLoadChatbot] = useState(false);

  // Defer AIChatbot mounting until 2.8s or first scroll/touch to prevent initial thread blocking
  useEffect(() => {
    const onUserActive = () => {
      setLoadChatbot(true);
      window.removeEventListener("scroll", onUserActive);
      window.removeEventListener("touchstart", onUserActive);
    };

    const timer = setTimeout(() => {
      setLoadChatbot(true);
    }, 2800);

    window.addEventListener("scroll", onUserActive, { passive: true });
    window.addEventListener("touchstart", onUserActive, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onUserActive);
      window.removeEventListener("touchstart", onUserActive);
    };
  }, []);

  // Parse path or hash for clean SPA routing with full browser Back/Forward support
  const getInitialRoute = () => {
    if (typeof window === "undefined") return "/";
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();

    if (path.includes("on-grid") || hash === "#on-grid") return "/on-grid";
    if (path.includes("off-grid") || hash === "#off-grid") return "/off-grid";
    if (path.includes("appliance") || path.includes("electronic") || hash === "#appliances" || hash === "#electronics") return "/appliances";
    if (path.includes("gallery") || hash === "#gallery") return "/gallery";
    if (path.includes("certificate") || hash === "#certificates") return "/certificates";
    return "/";
  };

  const [currentRoute, setCurrentRoute] = useState(getInitialRoute);

  // Dynamic SEO Page Title per Route: Local Gorakhpur & Motiram Adda Optimization
  useEffect(() => {
    const titles = {
      "/": "Solar Service in Gorakhpur & Motiram Adda | Satyarthi Solar Solution (UPNEDA Empanelled)",
      "/on-grid": "PM Surya Ghar On-Grid Solar in Gorakhpur (Up to ₹1,08,000 Subsidy) | Satyarthi Solar",
      "/off-grid": "Off-Grid Solar & Aata Chakki Price List in Gorakhpur & UP | Satyarthi Solar",
      "/appliances": "Solar Smart Appliances & Electronics Showroom in Motiram Adda Gorakhpur | Satyarthi Solar",
      "/gallery": "Real Solar Installation Sites in Gorakhpur & Purvanchal | Satyarthi Solar",
      "/certificates": "UPNEDA Empanelled Solar Vendor Certificates (Code: GKP2604066741) | Satyarthi Solar"
    };

    if (titles[currentRoute]) {
      document.title = titles[currentRoute];
    }
  }, [currentRoute]);

  // Sync route on browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getInitialRoute());
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handlePopState);
    };
  }, []);

  const navigateTo = (route) => {
    // Notify all lazy sections to mount immediately if navigation occurred
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("mount-all-sections"));
      if (route.includes("certificates")) {
        window.dispatchEvent(new CustomEvent("load-section-images", { detail: { section: "certificates" } }));
      }
      if (route.includes("gallery")) {
        window.dispatchEvent(new CustomEvent("load-section-images", { detail: { section: "gallery" } }));
      }
    }

    if (route.startsWith("/#") || route.startsWith("#")) {
      const targetHash = route.replace("/", "");
      if (currentRoute !== "/") {
        setCurrentRoute("/");
        window.history.pushState({}, "", "/" + targetHash);
        setTimeout(() => {
          const el = document.querySelector(targetHash);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        const el = document.querySelector(targetHash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    setCurrentRoute(route);
    window.history.pushState({}, "", route);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between pb-14 sm:pb-0">
      {/* Persistent Global Navigation Panel across Every Window (Desktop + 1-Tap Mobile Strip) */}
      <Navbar 
        onOpenAdmin={() => setIsAdminOpen(true)} 
        onNavigate={navigateTo}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
        currentRoute={currentRoute}
      />

      {/* Route-Based Dynamic View Rendering */}
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center bg-slate-50 text-slate-600 text-sm font-bold">
            Loading Satyarthi Solar Portal...
          </div>
        }
      >
        {currentRoute === "/on-grid" ? (
          <OnGridPage 
            onNavigateHome={() => navigateTo("/")}
            onNavigate={navigateTo}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onOpenCalculator={() => setIsCalculatorOpen(true)}
          />
        ) : currentRoute === "/off-grid" ? (
          <OffGridPage 
            onNavigateHome={() => navigateTo("/")}
            onNavigate={navigateTo}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onOpenCalculator={() => setIsCalculatorOpen(true)}
          />
        ) : currentRoute === "/appliances" || currentRoute === "/electronics" ? (
          <ElectronicsPage 
            onNavigateHome={() => navigateTo("/")}
            onNavigate={navigateTo}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onOpenCalculator={() => setIsCalculatorOpen(true)}
          />
        ) : currentRoute === "/gallery" ? (
          <GalleryPage 
            onNavigateHome={() => navigateTo("/")}
            onNavigate={navigateTo}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onOpenCalculator={() => setIsCalculatorOpen(true)}
          />
        ) : currentRoute === "/certificates" ? (
          <CertificatesPage 
            onNavigateHome={() => navigateTo("/")}
            onNavigate={navigateTo}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onOpenCalculator={() => setIsCalculatorOpen(true)}
          />
        ) : (
          /* Main Spacious Homepage: Only Highlighted Points, 6 Navigation Portals, 3D AR/VR & Contact */
          <div className="flex-1 flex flex-col justify-between">
            {/* Website Master Headline Bar: Primary Dealer of All Leading Solar Brands */}
            <BrandHeadlineTicker />

            {/* Main Content Sections - Section Stacking & Curtain Reveal */}
            <main className="relative">
              {/* Sticky Base Layer on Desktop/Tablet so Calculator Curtain Glides Over Hero */}
              <div className="md:sticky md:top-16 z-0">
                <Hero 
                  onNavigate={navigateTo} 
                  onOpenCalculator={() => setIsCalculatorOpen(true)}
                />
              </div>

              {/* 1. Interactive Solar Subsidy & ROI Calculator Curtain */}
              <CurtainSection zIndex={10} bgClass="bg-white">
                <LazySection anchorId="calculator" minHeight="560px">
                  <Suspense fallback={<div className="min-h-[500px]" />}>
                    <Calculator
                      onSelectQuote={(quoteData) => {
                        setPrefilledQuote(quoteData);
                        const el = document.querySelector("#contact");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }}
                    />
                  </Suspense>
                </LazySection>
              </CurtainSection>

              {/* 2. Real Rooftop Projects Curtain */}
              <CurtainSection zIndex={20} bgClass="bg-white">
                <LazySection anchorId="gallery" minHeight="520px">
                  <Suspense fallback={<div className="min-h-[480px]" />}>
                    <BentoGallery />
                  </Suspense>
                </LazySection>
              </CurtainSection>

              {/* 3. How Rooftop Solar Works Curtain */}
              <CurtainSection zIndex={30} bgClass="bg-slate-50">
                <LazySection anchorId="how-it-works" minHeight="340px">
                  <Suspense fallback={<div className="min-h-[300px]" />}>
                    <HowItWorks />
                  </Suspense>
                </LazySection>
              </CurtainSection>

              {/* 4. Core Solar EPC Pillars Curtain */}
              <CurtainSection zIndex={40} bgClass="bg-slate-50">
                <LazySection anchorId="services" minHeight="420px">
                  <Suspense fallback={<div className="min-h-[380px]" />}>
                    <Services onNavigate={navigateTo} />
                  </Suspense>
                </LazySection>
              </CurtainSection>

              {/* 5. Customer Reviews Curtain */}
              <CurtainSection zIndex={50} bgClass="bg-slate-50">
                <LazySection anchorId="testimonials" minHeight="420px">
                  <Suspense fallback={<div className="min-h-[380px]" />}>
                    <Testimonials />
                  </Suspense>
                </LazySection>
              </CurtainSection>

              {/* 6. Frequently Asked Questions Curtain */}
              <CurtainSection zIndex={60} bgClass="bg-white">
                <LazySection anchorId="faq" minHeight="420px">
                  <Suspense fallback={<div className="min-h-[380px]" />}>
                    <FAQ />
                  </Suspense>
                </LazySection>
              </CurtainSection>

              {/* 7. Lead Generation & Free Site Survey Curtain */}
              <CurtainSection zIndex={70} bgClass="bg-slate-50">
                <LazySection anchorId="contact" minHeight="550px">
                  <Suspense fallback={<div className="min-h-[500px]" />}>
                    <Contact prefilledData={prefilledQuote} />
                  </Suspense>
                </LazySection>
              </CurtainSection>
            </main>

            {/* Comprehensive Clean Footer with Direct Portal Links & Socials */}
            <LazySection minHeight="240px">
              <Suspense fallback={<div className="min-h-[200px]" />}>
                <Footer 
                  onOpenAdmin={() => setIsAdminOpen(true)} 
                  onNavigate={navigateTo}
                />
              </Suspense>
            </LazySection>
          </div>
        )}
      </Suspense>

      {/* Persistent Global Floating Assistants across All Pages (Chatbot deferred for instant mobile paint) */}
      {loadChatbot && (
        <Suspense fallback={null}>
          <AIChatbot />
        </Suspense>
      )}
      <FloatingWhatsApp />

      {/* Lazy-Loaded Modals */}
      <Suspense fallback={null}>
        <ErrorBoundary>
          {isCalculatorOpen && (
            <CalculatorModal 
              isOpen={isCalculatorOpen} 
              onClose={() => setIsCalculatorOpen(false)}
              onApplyQuote={(quoteData) => {
                setPrefilledQuote(quoteData);
                setIsCalculatorOpen(false);
                navigateTo("/#contact");
              }}
            />
          )}

          {isAdminOpen && (
            <AdminModal 
              isOpen={isAdminOpen} 
              onClose={() => setIsAdminOpen(false)} 
            />
          )}
        </ErrorBoundary>
      </Suspense>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;