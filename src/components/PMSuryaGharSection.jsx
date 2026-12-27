import { Sun, Zap, Landmark, CalendarClock, Building2, ArrowRight, ClipboardCheck, FileCheck2, Banknote } from "lucide-react";

const HEADLINES = [
  {
    icon: Sun,
    title: "Up to ₹1,08,000 Direct Subsidy",
    hi: "केंद्र (₹78,000) + यूपी सरकार (₹30,000) की सीधी DBT सब्सिडी"
  },
  {
    icon: Zap,
    title: "300 Units Free Electricity / Month",
    hi: "पीएम सूर्य घर: मुफ्त बिजली योजना के तहत बिजली बिल में भारी बचत"
  },
  {
    icon: Building2,
    title: "Commercial & Industrial Solar (5 kW – 100 kW+)",
    hi: "स्कूल, अस्पताल, पेट्रोल पंप, शोरूम, फैक्ट्री व सोलर आटा चक्की हेतु 40% टैक्स छूट"
  },
  {
    icon: Landmark,
    title: "6–7% Bank Loan via JanSamarth",
    hi: "कम ब्याज दर पर आसान मासिक किस्त (EMI) सुविधा"
  },
  {
    icon: CalendarClock,
    title: "UP Special Scheme till 31 March 2027",
    hi: "उत्तर प्रदेश राज्य सरकार की अतिरिक्त सब्सिडी का लाभ उठाएँ"
  }
];

const ELIGIBILITY_STEPS = [
  {
    icon: ClipboardCheck,
    title: "1. Active Meter & Roof",
    desc: "Residential electricity connection + shadow-free roof (~85 sq ft/kW)"
  },
  {
    icon: FileCheck2,
    title: "2. UPNEDA Installation",
    desc: "Turnkey installation & UPPCL net metering via Vendor Code GKP2604066741"
  },
  {
    icon: Banknote,
    title: "3. Direct Bank Subsidy",
    desc: "Central & UP State subsidy credited directly to your bank via DBT"
  }
];

export default function PMSuryaGharSection() {
  return (
    <section
      id="pm-surya-ghar"
      className="min-h-[calc(100svh-4rem)] flex flex-col justify-center py-6 sm:py-8 bg-white text-slate-900"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <span className="inline-block bg-amber-50 text-amber-900 border border-amber-300 rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider">
              PM Surya Ghar: Muft Bijli Yojana
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5">
              PM Surya Ghar Yojana Highlights
            </h2>
            <p className="text-xs sm:text-sm font-bold text-blue-900 font-hindi">
              प्रधानमंत्री सूर्य घर मुफ्त बिजली योजना • मुख्य बिंदु
            </p>
          </div>
          <a
            href="#calculator"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-900"
          >
            <span>Calculate Your Subsidy</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-center">
          {/* Left: Headline Points */}
          <div className="lg:col-span-6 space-y-2.5">
            {HEADLINES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#0a1e3b] text-sky-300 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-700 font-hindi mt-0.5">
                      {item.hi}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Clean Solar Panel Installation Photos */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 h-72 sm:h-80 lg:h-96">
            <div className="col-span-1 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 h-full">
              <img
                src="/images/projects/mono-perc-array-closeup.webp"
                alt="High-Efficiency Mono PERC Rooftop Solar Panels"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="col-span-1 flex flex-col gap-3 h-full">
              <div className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
                <img
                  src="/images/projects/elevated-pergola-rajendranagar.webp"
                  alt="Elevated Rooftop Solar Structure in Gorakhpur"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
                <img
                  src="/images/projects/fertilizer-colony-completed-array.webp"
                  alt="Completed Solar Panel Array"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Eligibility & DBT Summary Strip */}
        <div className="grid sm:grid-cols-3 gap-3">
          {ELIGIBILITY_STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className="bg-blue-50/60 border border-blue-100 rounded-2xl p-3.5 flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900">{s.title}</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
