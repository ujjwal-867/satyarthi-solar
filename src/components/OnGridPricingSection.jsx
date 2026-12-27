import { businessData } from "../data/businessData";
import { Sun, MessageCircle, CheckCircle2 } from "lucide-react";

export default function OnGridPricingSection() {
  const { tiers } = businessData.subsidyData;

  const handleQuote = (tier) => {
    const text = `Hello Er. Satyaprakash, I checked the ${tier.capacity} On-Grid Solar price (Gross ₹${tier.approxSystemCost.toLocaleString()}, Est. Net ₹${tier.netPayable.toLocaleString()}) on your homepage. Please share a site survey & quotation.`;
    window.open(`https://wa.me/91${businessData.whatsapp[0]}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section id="on-grid-pricing" className="py-6 sm:py-8 bg-slate-50 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0a1e3b] text-sky-300 flex items-center justify-center shrink-0">
              <Sun className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                On-Grid Solar <span className="text-blue-700">Price List</span>
              </h2>
              <p className="text-[11px] text-slate-600 font-hindi font-semibold">
                पीएम सूर्य घर सब्सिडी के बाद शुद्ध अनुमानित लागत (1 kW – 10 kW)
              </p>
            </div>
          </div>
          <span className="bg-blue-50 text-blue-900 border border-blue-200 text-[11px] px-3 py-1 rounded-full font-bold">
            6–7% Bank EMI Available
          </span>
        </div>

        {/* Compact 5-Card Grid (Fits in One Page) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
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
                      {tier.emi}
                    </span>
                  </div>

                  <div>
                    <h3 className={`text-base font-black ${featured ? "text-white" : "text-slate-900"}`}>
                      {tier.capacity}
                    </h3>
                    <p className={`text-[11px] font-bold font-hindi ${featured ? "text-sky-300" : "text-blue-800"}`}>
                      {tier.capacityHi}
                    </p>
                  </div>

                  <div className={`space-y-1 pt-2 border-t text-[11px] ${featured ? "border-white/15" : "border-slate-100"}`}>
                    <div className="flex justify-between">
                      <span className={featured ? "text-slate-300" : "text-slate-600"}>Gross:</span>
                      <span className="font-bold font-mono">₹{tier.approxSystemCost.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={featured ? "text-slate-300" : "text-slate-600"}>Govt Subsidy:</span>
                      <span className={`font-bold font-mono ${featured ? "text-emerald-300" : "text-emerald-700"}`}>
                        -₹{tier.totalSubsidy.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className={`p-2.5 rounded-xl ${featured ? "bg-white/10" : "bg-blue-50/80 border border-blue-100"}`}>
                    <span className={`text-[10px] font-bold uppercase block ${featured ? "text-sky-200" : "text-blue-900"}`}>
                      Est. Net Cost
                    </span>
                    <span className={`text-xl font-black font-mono ${featured ? "text-white" : "text-blue-950"}`}>
                      ₹{tier.netPayable.toLocaleString()}*
                    </span>
                  </div>

                  <p className={`text-[11px] flex items-start gap-1 leading-snug ${featured ? "text-slate-200" : "text-slate-600"}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${featured ? "text-sky-300" : "text-emerald-600"}`} />
                    <span>{tier.monthlyUnits}/mo</span>
                  </p>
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

        <p className="text-[10px] text-slate-500 text-center mt-3">
          *Estimated On-Grid pricing under PM Surya Ghar (UPNEDA). Final quote confirmed after free site survey.
        </p>
      </div>
    </section>
  );
}
