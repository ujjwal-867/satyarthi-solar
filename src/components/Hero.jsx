import { motion } from "framer-motion";
import { businessData } from "../data/businessData";
import { ArrowRight, Phone, FileText, Calculator } from "lucide-react";

const HERO_IMAGE = "/images/projects/mono-perc-array-closeup.jpg";

function Hero({ onOpenCalculator }) {
  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative w-full min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-6rem)] flex items-center justify-center overflow-hidden bg-[#0a1e3b] text-white py-12 sm:py-16"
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1e3b]/80 via-[#0a1e3b]/70 to-[#0a1e3b]/90" />
      </div>

      {/* Clear Centered Hero: Only Logo, Name, Headline & Primary Actions */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center gap-3"
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white p-1.5 shadow-2xl border-2 border-sky-400">
            <img
              src={businessData.logoImage}
              alt="Satyarthi Solar Solution Logo"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-wide text-white">
              SATYARTHI <span className="text-sky-400">SOLAR SOLUTION</span>
            </h2>
            <p className="text-xs sm:text-sm font-bold text-sky-200 font-hindi mt-0.5">
              सत्यार्थी सोलर सॉल्यूशन • मोतीराम अड्डा, गोरखपुर
            </p>
          </div>

          {/* Compact Engineer Profile Pill */}
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-3.5 py-2 shadow-lg">
            <img
              src={businessData.engineerImage}
              alt="Er. Satyaprakash Satyarthi - Chief Solar EPC Engineer"
              loading="eager"
              className="w-11 h-11 rounded-xl object-cover object-top border border-sky-400 shrink-0"
            />
            <div className="text-left">
              <p className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                Er. Satyaprakash Satyarthi
              </p>
              <p className="text-[11px] text-sky-200 font-medium leading-tight">
                Chief Solar EPC Engineer • UPNEDA Verified
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="space-y-2"
        >
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Rooftop Solar in <span className="text-sky-300">Gorakhpur</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto">
            UPNEDA Empanelled Vendor ({businessData.vendorCode}) • PM Surya Ghar Subsidy &amp; Turnkey Solar EPC
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14 }}
          className="flex flex-wrap items-center justify-center gap-3 pt-1"
        >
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
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
