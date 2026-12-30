import { useRef } from "react";
import { businessData } from "../data/businessData";
import { ArrowRight, Phone, FileText, Calculator, ShieldCheck } from "lucide-react";

const HERO_IMAGE = "/images/projects/mono-perc-array-closeup.webp";

function Hero({ onOpenCalculator }) {
  const magneticRef = useRef(null);

  const handleMagneticMove = (e) => {
    if (!magneticRef.current || window.matchMedia("(pointer: coarse)").matches) return;
    const rect = magneticRef.current.getBoundingClientRect();
    const dx = Math.max(-5, Math.min(5, ((e.clientX - rect.left) / rect.width - 0.5) * 10));
    const dy = Math.max(-4, Math.min(4, ((e.clientY - rect.top) / rect.height - 0.5) * 8));
    magneticRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMagneticLeave = () => {
    if (magneticRef.current) {
      magneticRef.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#0a1e3b] text-white pt-20 pb-10 sm:pt-24 sm:pb-12"
    >
      {/* Clean Real Rooftop Installation Background (No GPS Watermark) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Rooftop Solar Panel Installation in Gorakhpur by Satyarthi Solar Solution"
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a1e3b]/95 via-[#0a1e3b]/85 to-[#0a1e3b]/65" />
      </div>

      {/* 2-Column Hero: Text on Left, Larger Engineer Photo on Right */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Logo, Name, Headline & CTAs */}
          <div className="lg:col-span-7 text-left space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-white p-1.5 shadow-xl border-2 border-sky-400 shrink-0">
                <img
                  src={businessData.logoImage}
                  alt="Satyarthi Solar Solution Logo"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-black tracking-wide text-white leading-tight">
                  SATYARTHI <span className="text-sky-400">SOLAR SOLUTION</span>
                </h2>
                <p className="text-xs sm:text-sm font-bold text-sky-200 font-hindi mt-0.5">
                  सत्यार्थी सोलर सॉल्यूशन • मोतीराम अड्डा, गोरखपुर
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-3xl sm:text-5xl lg:text-[3.1rem] font-black tracking-tight leading-[1.12] text-white">
                Solar Panel Installation in <span className="text-sky-300">Gorakhpur</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl">
                Residential &amp; Commercial Solar EPC • UPNEDA Empanelled ({businessData.vendorCode}) • PM Surya Ghar Subsidy &amp; Industrial Solar Plants
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                ref={magneticRef}
                type="button"
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                onClick={() => scrollTo("#contact")}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg transition-transform duration-150 ease-out cursor-pointer text-sm border border-blue-400/40 will-change-transform"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Book Free Survey</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onOpenCalculator) onOpenCalculator();
                }}
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold px-5 py-3 rounded-2xl border border-white/25 transition cursor-pointer text-sm toggle-squash"
              >
                <Calculator className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Solar Calculator</span>
              </button>

              <a
                href={`tel:${businessData.phone[0]}`}
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-semibold px-4 py-3 rounded-2xl border border-white/25 transition text-sm toggle-squash"
              >
                <Phone className="w-4 h-4 text-sky-300 shrink-0" />
                <span>+91 {businessData.phone[0]}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Larger Engineer Portrait Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-64 sm:w-72 md:w-80 bg-[#0d284f]/95 border border-sky-400/35 rounded-3xl p-3 shadow-2xl">
              <div className="relative h-64 sm:h-72 md:h-80 w-full rounded-2xl overflow-hidden border border-sky-400/50 bg-slate-900">
                <img
                  src={businessData.engineerImage}
                  alt="Er. Satyaprakash Satyarthi - Chief Solar EPC Engineer"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="pt-3 pb-1 px-1 text-center space-y-0.5">
                <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                  Er. Satyaprakash Satyarthi
                </h3>
                <p className="text-xs text-sky-300 font-semibold flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Chief Solar EPC Engineer • UPNEDA Verified</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
