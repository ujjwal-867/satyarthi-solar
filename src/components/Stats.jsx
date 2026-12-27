import { motion } from "framer-motion";
import { 
  Award, 
  Sun, 
  Star, 
  ShieldCheck, 
  Zap,
  Users
} from "lucide-react";

function Stats() {
  const bilingualStats = [
    { 
      value: "Purvanchal", 
      suffix: "Service", 
      en: "Regional EPC", 
      hi: "गोरखपुर व पूर्वांचल सेवा", 
      desc: "Gorakhpur & UP East",
      icon: Users,
      iconStyle: "bg-[#0a1e3b] text-sky-400"
    },
    { 
      value: "6–7%", 
      suffix: "Bank Loan", 
      en: "Easy Solar EMI", 
      hi: "आसान बैंक लोन सुविधा", 
      desc: "JanSamarth Portal",
      icon: Sun,
      iconStyle: "bg-blue-600 text-white"
    },
    { 
      value: "5+", 
      suffix: "Years", 
      en: "EPC Experience", 
      hi: "5+ वर्षों का अनुभव", 
      desc: "Trusted Solar Engineering",
      icon: Award,
      iconStyle: "bg-blue-600 text-white"
    },
    { 
      value: "100%", 
      suffix: "UPNEDA", 
      en: "Govt Empanelled", 
      hi: "सरकारी स्वीकृति", 
      desc: "Code: GKP2604066741",
      icon: ShieldCheck,
      iconStyle: "bg-[#0a1e3b] text-white"
    },
    { 
      value: "25", 
      suffix: "Years", 
      en: "Panel Warranty", 
      hi: "पैनल वारंटी", 
      desc: "Tier-1 Performance",
      icon: Star,
      iconStyle: "bg-blue-600 text-white"
    },
    { 
      value: "₹1.08L", 
      suffix: "Subsidy", 
      en: "PM Surya Ghar", 
      hi: "सरकारी सब्सिडी", 
      desc: "Direct Bank DBT",
      icon: Zap,
      iconStyle: "bg-emerald-600 text-white",
      isEmerald: true
    },
  ];

  return (
    <section className="relative z-20 -mt-6 sm:-mt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-4 sm:p-5">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {bilingualStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -20px 0px" }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: idx * 0.05 }}
                className="group relative rounded-xl p-3.5 bg-slate-50/80 hover:bg-white border border-slate-300 hover:border-blue-400 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-2xs ${stat.iconStyle}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700">
                    {stat.suffix}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <div className={`text-xl sm:text-2xl font-black tracking-tight font-mono tabular-nums ${stat.isEmerald ? "text-emerald-700" : "text-slate-900"}`}>
                    {stat.value}
                  </div>
                  
                  <h4 className="text-xs font-bold text-slate-900 leading-tight">
                    {stat.en}
                  </h4>

                  <p className="text-[10px] text-slate-700 font-semibold font-hindi leading-tight">
                    {stat.hi}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Stats;