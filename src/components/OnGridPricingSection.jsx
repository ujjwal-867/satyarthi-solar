import { businessData } from "../data/businessData";
import { usePricing } from "../context/PricingContext";
import { Sun, MessageCircle, CheckCircle2, ShieldCheck, Zap, Landmark, Award, Tag } from "lucide-react";

const INCLUSIONS = [
  {
    icon: ShieldCheck,
    title: "UPNEDA Direct DBT",
    desc: `Empanelled Vendor (${businessData.vendorCode}) • Direct bank subsidy`
  },
  {
    icon: Zap,
    title: "UPPCL Net Metering",
    desc: "Complete bidirectional meter approval & grid sync"
  },
  {
    icon: Award,
    title: "25-Yr Panel Warranty",
    desc: "Tier-1 Mono PERC / TOPCon + 150 km/h GI structure"
  },
  {
    icon: Landmark,
    title: "6–7% Bank Loan EMI",
    desc: "JanSamarth financing • Scheme valid till 31 Mar 2027"
  }
];

export default function OnGridPricingSection() {
  const { tiers, offer } = usePricing();

  const handleQuote = (tier) => {
    const text = `Hello Er. Satyaprakash, I checked the ${tier.capacity} On-Grid Solar price (Gross ₹${tier.approxSystemCost.toLocaleString()}, Est. Net ₹${tier.netPayable.toLocaleString()}) on your homepage. Please share a site survey & quotation.`;
    window.open(`https://wa.me/91${businessData.whatsapp[0]}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section
      id="on-grid-pricing"
      className="min-h-[calc(100svh-4rem)] flex flex-col justify-center py-6 sm:py-8 bg-slate-50 text-slate-900"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#0a1e3b] text-sky-300 flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                On-Grid Solar <span className="text-blue-700">Price List &amp; Subsidy</span>
              </h2>
              <p className="text-xs text-slate-600 font-hindi font-semibold">
                पीएम सूर्य घर योजना के अंतर्गत केंद्र व यूपी राज्य सब्सिडी के बाद शुद्ध अनुमानित लागत (1 kW – 10 kW)
              </p>
            </div>
          </div>
          <span className="bg-blue-50 text-blue-900 border border-blue-200 text-xs px-3 py-1 rounded-full font-bold">
            Valid till 31 March 2027
          </span>
        </div>

        {offer?.enabled && offer?.title && (
          <div className="bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full">
                  {offer.badge || "Special Offer"}
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1">{offer.title}</h3>
                {offer.description && <p className="text-xs text-slate-700 mt-0.5">{offer.description}</p>}
              </div>
            </div>
            {offer.validTill && (
              <span className="text-xs font-bold text-amber-950 bg-white border border-amber-300 px-3 py-1.5 rounded-xl shrink-0">
                Valid till: {offer.validTill}
              </span>
            )}
          </div>
        )}

        {/* 5-Card Pricing Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {tiers.map((tier, idx) => {
            const featured = Boolean(tier.bestValue);
            return (
              <div
                key={idx}
                className={`rounded-2xl p-4 flex flex-col justify-between border transition ${
                  featured
                    ? "bg-gradient-to-b from-[#0a1e3b] to-slate-950 text-white border-blue-500 shadow-lg ring-2 ring-blue-500"
                    : "bg-white text-slate-900 border-slate-200 hover:border-blue-400 shadow-xs"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        featured
                          ? "bg-blue-600 text-white"
                          : tier.popular
                          ? "bg-blue-50 text-blue-800 border border-blue-200"
                          : tier.specialOffer
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {featured
                        ? "Best Value"
                        : tier.popular
                        ? "Popular"
                        : tier.specialOffer
                        ? "Special"
                        : tier.commercialGrade
                        ? "Commercial"
                        : "Starter"}
                    </span>
                    <span className={`text-[11px] font-bold font-mono ${featured ? "text-sky-300" : "text-blue-700"}`}>
                      EMI {tier.emi}
                    </span>
                  </div>

                  <div>
                    <h3 className={`text-lg font-black ${featured ? "text-white" : "text-slate-900"}`}>
                      {tier.capacity}
                    </h3>
                    <p className={`text-[11px] font-bold font-hindi ${featured ? "text-sky-300" : "text-blue-800"}`}>
                      {tier.capacityHi}
                    </p>
                  </div>

                  <div className={`space-y-1 pt-2 border-t text-[11px] ${featured ? "border-white/15" : "border-slate-100"}`}>
                    <div className="flex justify-between">
                      <span className={featured ? "text-slate-300" : "text-slate-600"}>Gross Price:</span>
                      <span className="font-bold font-mono">₹{tier.approxSystemCost.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={featured ? "text-slate-300" : "text-slate-600"}>Central Subsidy:</span>
                      <span className={`font-bold font-mono ${featured ? "text-emerald-300" : "text-emerald-700"}`}>
                        -₹{tier.centralSubsidy.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={featured ? "text-slate-300" : "text-slate-600"}>UP State Subsidy:</span>
                      <span className={`font-bold font-mono ${featured ? "text-emerald-300" : "text-emerald-700"}`}>
                        -₹{tier.upStateSubsidy.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className={`p-2.5 rounded-xl ${featured ? "bg-white/10" : "bg-blue-50/80 border border-blue-100"}`}>
                    <span className={`text-[10px] font-bold uppercase block ${featured ? "text-sky-200" : "text-blue-900"}`}>
                      Est. Net Payable
                    </span>
                    <span className={`text-xl font-black font-mono ${featured ? "text-white" : "text-blue-950"}`}>
                      ₹{tier.netPayable.toLocaleString()}*
                    </span>
                  </div>

                  <div className={`text-[11px] space-y-1 ${featured ? "text-slate-200" : "text-slate-600"}`}>
                    <p className="flex items-center gap-1 font-semibold">
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${featured ? "text-sky-300" : "text-emerald-600"}`} />
                      <span>{tier.monthlyUnits}/mo generation</span>
                    </p>
                    <p className="text-[10px] opacity-90 line-clamp-2">{tier.idealFor}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuote(tier)}
                  className={`mt-3 w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    featured
                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                      : "bg-[#0a1e3b] hover:bg-blue-800 text-white"
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Get Quote</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Key Inclusions Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {INCLUSIONS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-start gap-3 shadow-2xs"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-extrabold text-slate-900 leading-tight">{item.title}</h4>
                  <p className="text-[11px] text-slate-600 leading-snug mt-0.5">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 text-center">
          *Estimated pricing under PM Surya Ghar (UPNEDA). Commercial installations qualify for 40% accelerated tax depreciation. Final quote confirmed after free site survey.
        </p>
      </div>
    </section>
  );
}
