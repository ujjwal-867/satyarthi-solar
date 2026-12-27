import { motion } from "framer-motion";
import { businessData } from "../data/businessData";
import { ArrowRight, Phone, FileText, Calculator, ShieldCheck } from "lucide-react";

const HERO_IMAGE = "/images/projects/mono-perc-array-closeup.jpg";

function Hero({ onOpenCalculator }) {
  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative w-full min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4.5rem)] flex items-center justify-center overflow-hidden bg-[#0a1e3b] text-white py-10 sm:py-14"
    >
      {/* Clean Real Rooftop Installation Background (No GPS Watermark) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Rooftop Solar Panel Installation in Gorakhpur by Satyarthi Solar Solution"
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center filter brightness-75 contrast-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a1e3b]/95 via-[#0a1e3b]/80 to-[#0a1e3b]/60" />
      </div>

      {/* 2-Column Hero: Text on Left, Larger Engineer Photo on Right */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Logo, Name, Headline & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 text-left space-y-5"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-white p-1.5 shadow-xl border-2 border-sky-400 shrink-0">
                <img
                  src={businessData.logoImage}
                  alt="Satyarthi Solar Solution Logo"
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
              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black tracking-tight leading-[1.12] text-white">
                Rooftop Solar in <span className="text-sky-300">Gorakhpur</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl">
                UPNEDA Empanelled Vendor ({businessData.vendorCode}) • PM Surya Ghar Subsidy &amp; Turnkey Solar EPC
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollTo("#contact")}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg transition cursor-pointer text-sm border border-blue-400/40"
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
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold px-5 py-3 rounded-2xl border border-white/25 transition cursor-pointer text-sm"
              >
                <Calculator className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Solar Calculator</span>
              </button>

              <a
                href={`tel:${businessData.phone[0]}`}
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-semibold px-4 py-3 rounded-2xl border border-white/25 transition text-sm"
              >
                <Phone className="w-4 h-4 text-sky-300 shrink-0" />
                <span>+91 {businessData.phone[0]}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Larger Engineer Portrait Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="w-64 sm:w-72 md:w-80 bg-[#0d284f]/90 backdrop-blur-md border border-sky-400/35 rounded-3xl p-3 shadow-2xl">
              <div className="relative h-64 sm:h-72 md:h-80 w-full rounded-2xl overflow-hidden border border-sky-400/50 bg-slate-900">
                <img
                  src={businessData.engineerImage}
                  alt="Er. Satyaprakash Satyarthi - Chief Solar EPC Engineer"
                  loading="eager"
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
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
