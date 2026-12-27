import { motion } from "framer-motion";
import { ClipboardCheck, FileText, Wrench, Banknote, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: ClipboardCheck,
    title: "Free Roof Survey",
    titleHi: "निःशुल्क साइट सर्वे",
    desc: "Our engineer visits your home or business in Gorakhpur/Purvanchal to check roof space, shadow-free area, and your electricity meter load."
  },
  {
    step: "02",
    icon: FileText,
    title: "Design & PM Surya Ghar Portal",
    titleHi: "डिजाइन और सरकारी आवेदन",
    desc: "We prepare your custom solar layout, register on the PM Surya Ghar national portal, and assist with 6–7% bank loan paperwork if needed."
  },
  {
    step: "03",
    icon: Wrench,
    title: "Installation & UPPCL Net Meter",
    titleHi: "स्थापना और नेट मीटरिंग",
    desc: "Our team installs the hot-dip galvanized structure, Tier-1 solar panels, inverter, and completes UPPCL bidirectional net metering."
  },
  {
    step: "04",
    icon: Banknote,
    title: "Subsidy DBT & 25-Yr Support",
    titleHi: "बैंक सब्सिडी व 25 साल वारंटी",
    desc: "After inspection, the government subsidy (up to ₹1,08,000 for residential) is credited directly to your bank account via DBT."
  }
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="pt-6 pb-8 sm:pt-8 sm:pb-10 bg-slate-50/70 text-slate-900 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1.5">
            <span className="inline-block bg-blue-50 text-blue-900 border border-blue-200 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider">
              4-Step Process • आसान प्रक्रिया
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How Rooftop Solar <span className="text-blue-700">Works</span>
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600 font-hindi">
              सर्वे से लेकर बैंक खाते में सब्सिडी आने तक की पूरी प्रक्रिया
            </p>
          </div>
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-900 transition"
          >
            <span>Start Step 1: Book Free Survey</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -20px 0px" }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xl font-black text-slate-200 font-mono">
                      {item.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
                    <p className="text-xs font-bold text-blue-800 font-hindi mt-0.5">{item.titleHi}</p>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
