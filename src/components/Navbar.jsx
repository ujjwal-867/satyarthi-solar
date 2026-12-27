import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { businessData } from "../data/businessData";
import { 
  Phone, 
  Menu, 
  X, 
  ShieldCheck, 
  FileText,
  Lock,
  Calculator,
  Home,
  Sun,
  BatteryCharging,
  Tv,
  Camera,
  Award,
  MapPin
} from "lucide-react";
import { InstagramIcon, FacebookIcon } from "./SocialIcons";

function Navbar({ 
  onOpenAdmin, 
  onNavigate, 
  onOpenCalculator, 
  currentRoute = "/" 
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isLightPageTop = currentRoute === "/gallery" || currentRoute === "/certificates";
  const useLightNavbar = isScrolled || isLightPageTop || mobileMenuOpen;

  // Simultaneous English + Hindi Navigation Links across all windows (Compact to fit 1280px screens cleanly)
  const navLinks = [
    { en: "Home", hi: "होम", route: "/", icon: Home },
    { en: "On-Grid", hi: "सब्सिडी दरें", route: "/on-grid", icon: Sun },
    { en: "Off-Grid", hi: "ऑफ-ग्रिड सूची", route: "/off-grid", icon: BatteryCharging },
    { en: "Electronics", hi: "इलेक्ट्रॉनिक्स", route: "/appliances", icon: Tv },
    { en: "Gallery", hi: "गैलरी", route: "/gallery", icon: Camera },
    { en: "Certificates", hi: "प्रमाणपत्र", route: "/certificates", icon: Award },
    { en: "Contact", hi: "संपर्क", href: "#contact" },
  ];

  // Mobile 1-Tap Quick-Switch Portal Tabs (Visible in every window for Mobile Users)
  const mobileQuickPortals = [
    { label: "Home", hi: "होम", route: "/", icon: Home },
    { label: "On-Grid", hi: "सब्सिडी", route: "/on-grid", icon: Sun },
    { label: "Off-Grid", hi: "रेट लिस्ट", route: "/off-grid", icon: BatteryCharging },
    { label: "Electronics", hi: "अप्लायंस", route: "/appliances", icon: Tv },
    { label: "Gallery", hi: "गैलरी", route: "/gallery", icon: Camera },
    { label: "Certs", hi: "प्रमाणपत्र", route: "/certificates", icon: Award },
  ];

  const isRouteActive = (route) => {
    if (!route) return false;
    if (route === "/" && currentRoute === "/") return true;
    if (route === "/appliances" && (currentRoute === "/appliances" || currentRoute === "/electronics")) return true;
    return currentRoute === route;
  };

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      if (link.route === "/certificates" || link.href === "#certificates") {
        window.dispatchEvent(new CustomEvent("load-section-images", { detail: { section: "certificates" } }));
      }
      if (link.route === "/gallery") {
        window.dispatchEvent(new CustomEvent("load-section-images", { detail: { section: "gallery" } }));
      }
    }
    if (link.route) {
      if (onNavigate) {
        onNavigate(link.route);
      }
      return;
    }
    if (link.href) {
      if (currentRoute !== "/" && onNavigate) {
        onNavigate("/" + link.href);
      } else {
        const element = document.querySelector(link.href);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 w-full max-w-full overflow-x-clip transition-all duration-300 ${
        useLightNavbar
          ? "bg-white/80 backdrop-blur-md border-b border-slate-200/70 shadow-xs"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      {/* Top Govt & Contact Strip (Hidden on mobile to keep top header compact) */}
      <div
        className={`hidden sm:block text-xs py-1.5 px-3 sm:px-6 lg:px-8 border-b transition-colors duration-300 ${
          useLightNavbar
            ? "bg-[#0a1e3b]/90 text-slate-100 border-[#132c52]"
            : "bg-black/20 backdrop-blur-xs text-slate-100 border-white/10"
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1 sm:gap-4">
          
          {/* Left: Govt Approvals, Vendor Code & Showroom Address */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center sm:justify-start">
            <span className="inline-flex items-center gap-1 bg-blue-600 text-white font-bold px-2 py-0.5 rounded text-[10px] sm:text-[11px] shadow-xs">
              <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
              UPNEDA APPROVED
            </span>
            <span className="text-blue-900">|</span>
            <span className="text-slate-200 font-medium text-[10px] sm:text-[11px]">
              Code: <strong className="text-sky-300 font-mono">{businessData.vendorCode}</strong>
            </span>
            <span className="hidden sm:inline text-blue-900">|</span>
            <a 
              href={businessData.googleMapLink} 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-sky-300 transition text-[10px] sm:text-[11px]"
              title="Showroom Location & Google Maps"
            >
              <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="hidden lg:inline">{businessData.address}</span>
              <span className="lg:hidden">Motiram Adda, Gorakhpur</span>
            </a>
          </div>

          {/* Right: Social Media, Helplines & Admin */}
          <div className="flex items-center gap-2.5 text-xs flex-wrap justify-center">

            {/* Direct Instagram & Facebook Icons */}
            <div className="flex items-center gap-2 pr-2 sm:border-r border-blue-800/50">
              <a 
                href={businessData.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-200 hover:text-white transition flex items-center gap-1"
                title="Follow on Instagram"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline text-[10px]">Instagram</span>
              </a>
              <span className="text-blue-700">|</span>
              <a 
                href={businessData.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-200 hover:text-white transition flex items-center gap-1"
                title="Connect on Facebook"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline text-[10px]">Facebook</span>
              </a>
            </div>

            <a 
              href={`tel:${businessData.phone[0]}`}
              className="inline-flex items-center gap-1 hover:text-sky-300 transition font-bold text-[11px] sm:text-xs"
              title="24x7 Helpline"
            >
              <Phone className="w-3 h-3 text-sky-400" />
              <span>+91 {businessData.phone[0]}</span>
            </a>

            <span className="text-slate-600 hidden sm:inline">|</span>

            <a 
              href={`tel:${businessData.officeNumber}`}
              className="hidden sm:inline-flex items-center gap-1 text-sky-300 hover:text-white transition font-bold text-[11px] sm:text-xs"
              title="Official Office Number"
            >
              <Phone className="w-3 h-3 text-sky-400" />
              <span>Office: +91 {businessData.officeNumber}</span>
            </a>

            {/* Admin CRM Shortcut */}
            <button
              onClick={onOpenAdmin}
              title="Admin CRM Login"
              className="inline-flex items-center gap-1 text-sky-200 hover:text-white transition text-[11px] ml-0.5 cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span className="hidden lg:inline">Admin</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Navbar Row */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-6">
        <div className="flex justify-between items-center h-13 sm:h-16 gap-2">
          
          {/* Logo & Branding - Guaranteed Single Line on Mobile & Desktop */}
          <button
            type="button"
            onClick={() => {
              if (onNavigate) {
                onNavigate("/");
              } else {
                const el = document.querySelector("#hero");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="flex items-center gap-2 group text-left cursor-pointer min-w-0 shrink-0"
          >
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-xs group-hover:scale-105 transition duration-300 border-2 border-blue-600 bg-white p-0.5 shrink-0">
              <img
                src={businessData.logoImage}
                alt="Satyarthi Solar Solution Logo"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span
                className={`text-[12.5px] min-[375px]:text-[14px] sm:text-[15px] lg:text-base font-black tracking-tight font-sans whitespace-nowrap leading-tight transition-colors ${
                  useLightNavbar ? "text-slate-900 group-hover:text-blue-700" : "text-white group-hover:text-sky-300"
                }`}
              >
                SATYARTHI SOLAR SOLUTION
              </span>
              <p
                className={`text-[9px] sm:text-[9.5px] font-bold tracking-wider uppercase flex items-center gap-1 whitespace-nowrap ${
                  useLightNavbar ? "text-blue-800" : "text-sky-200"
                }`}
              >
                <span>सत्यार्थी सोलर सॉल्यूशन</span>
                <span className={useLightNavbar ? "text-slate-300" : "text-white/40"}>•</span>
                <span className={useLightNavbar ? "text-blue-700" : "text-sky-300"}>{businessData.vendorCode}</span>
              </p>
            </div>
          </button>

          {/* Streamlined Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 text-sm font-semibold min-w-0">
            {navLinks.map((link, idx) => {
              const active = isRouteActive(link.route);
              return (
                <motion.button
                  key={idx}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleNavClick(link)}
                  className={`relative px-3 py-2 rounded-xl transition cursor-pointer flex items-center leading-tight group overflow-hidden whitespace-nowrap ${
                    useLightNavbar
                      ? active
                        ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs"
                        : "text-slate-800 hover:text-blue-700 hover:bg-slate-50 font-semibold"
                      : active
                      ? "bg-white/15 text-white font-bold border border-white/25 backdrop-blur-sm"
                      : "text-white/90 hover:text-white hover:bg-white/10 font-semibold"
                  }`}
                >
                  <span className="text-xs 2xl:text-sm transition">
                    {link.en}
                  </span>
                  <span className={`absolute bottom-0 inset-x-2 h-0.5 transition-transform duration-300 origin-center rounded-full ${
                    useLightNavbar ? "bg-blue-600" : "bg-sky-300"
                  } ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`} />
                </motion.button>
              );
            })}
          </nav>

          {/* Action CTAs: Solar Calculator & Get Quote */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenCalculator}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-xl transition shadow-xs cursor-pointer border border-blue-500 whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Calculator</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (currentRoute !== "/" && onNavigate) {
                  onNavigate("/#contact");
                } else {
                  const el = document.querySelector("#contact");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#0a1e3b] hover:bg-blue-900 px-3 py-2 rounded-xl transition shadow-md shadow-blue-950/20 cursor-pointer border border-blue-900 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Get Quote</span>
            </motion.button>
          </div>

          {/* Mobile Right Controls: Compact so Brand Name stays on 1 Line */}
          <div className="flex items-center gap-1 sm:gap-2 xl:hidden shrink-0">
            <button
              onClick={onOpenCalculator}
              aria-label="Open Solar Calculator"
              title="Solar Calculator"
              className="text-[11px] font-bold text-white bg-blue-600 p-2 rounded-xl sm:hidden shadow-xs border border-blue-500 flex items-center justify-center"
            >
              <Calculator className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-1.5 sm:p-2 rounded-xl transition border ${
                useLightNavbar
                  ? "text-slate-700 hover:bg-slate-100 border-slate-200/80"
                  : "text-white hover:bg-white/15 border-white/25"
              }`}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Hamburger Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 shadow-xl animate-fadeIn">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link, idx) => {
              const active = isRouteActive(link.route);
              return (
                <button
                  key={idx}
                  onClick={() => handleNavClick(link)}
                  className={`text-left px-3 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-between ${
                    active
                      ? "bg-blue-50 text-blue-900 border border-blue-200"
                      : "text-slate-800 hover:bg-blue-50 hover:text-blue-900"
                  }`}
                >
                  <span>{link.en}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenCalculator) onOpenCalculator();
              }}
              className="w-full inline-flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-xs border border-blue-500"
            >
              <Calculator className="w-5 h-5 text-white" />
              <span>Solar Calculator</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (currentRoute !== "/" && onNavigate) {
                  onNavigate("/#contact");
                } else {
                  const el = document.querySelector("#contact");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="w-full inline-flex justify-center items-center gap-2 bg-[#0a1e3b] hover:bg-blue-900 text-white font-black py-3 rounded-xl shadow-xs transition"
            >
              <FileText className="w-5 h-5 text-sky-300" />
              <span>Get Free Quote</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${businessData.phone[0]}`}
                className="w-full inline-flex justify-center items-center gap-1.5 border border-slate-300 text-slate-800 font-bold py-2.5 px-2 rounded-xl text-xs hover:border-blue-500 transition"
              >
                <Phone className="w-4 h-4 text-blue-700 shrink-0" />
                <span>24×7: {businessData.phone[0]}</span>
              </a>

              <a
                href={`tel:${businessData.officeNumber}`}
                className="w-full inline-flex justify-center items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-900 font-bold py-2.5 px-2 rounded-xl text-xs hover:bg-blue-100 transition"
              >
                <Phone className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Office: {businessData.officeNumber}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;