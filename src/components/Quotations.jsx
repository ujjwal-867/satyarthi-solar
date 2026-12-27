import { businessData } from "../data/businessData";
import { Coins, MessageCircle, Calendar, CheckCircle2 } from "lucide-react";

function Quotations() {
  const { subsidyData } = businessData;

  const handleWhatsAppQuote = (tier) => {
    const text = `Hello Er. Satyaprakash, I saw the ${tier.capacity} On-Grid quotation (Gross ₹${tier.approxSystemCost.toLocaleString()}, Net ₹${tier.netPayable.toLocaleString()}). Please share a customized estimate for my property.`;
    window.open(`https://wa.me/91${businessData.whatsapp[0]}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section id="quotations" className="pt-8 pb-8 sm:pt-10 sm:pb-10 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-900 border border-blue-200 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <Coins className="w-3.5 h-3.5 text-blue-600" />
              <span>Official On-Grid Rate List • आधिकारिक सोलर दर सूची</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Latest Solar <span className="text-blue-700">Rate List &amp; Quotes</span>
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600 font-hindi">
              पीएम सूर्य घर योजना के अंतर्गत सब्सिडी के बाद शुद्ध देय राशि (1 kW से 10 kW)
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#0a1e3b] text-white px-4 py-2 rounded-xl text-xs font-bold shrink-0">
            <Calendar className="w-4 h-4 text-sky-300" />
            <span>Subsidy Valid till 31 March 2027</span>
          </div>
        </div>

        {/* Manual On-Grid Quotation Cards (Synced with On-Grid Page Rates) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
          {subsidyData.tiers.map((tier, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-5 flex flex-col justify-between transition border ${
                tier.bestValue
                  ? "bg-gradient-to-b from-[#0a1e3b] via-blue-950 to-slate-950 text-white border-blue-500 shadow-xl ring-2 ring-blue-500"
                  : "bg-white text-slate-900 border-slate-200 shadow-xs hover:border-blue-400"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    tier.bestValue
                      ? "bg-blue-600 text-white"
                      : tier.popular
                      ? "bg-blue-50 text-blue-800 border border-blue-200"
                      : tier.specialOffer
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-slate-100 text-slate-700"
                  }`}>
                    {tier.bestValue
                      ? "Best Value"
                      : tier.popular
                      ? "Popular"
                      : tier.specialOffer
                      ? "Special Rate"
                      : tier.commercialGrade
                      ? "Commercial"
                      : "Starter"}
                  </span>
                  <span className={`text-[11px] font-bold font-mono ${tier.bestValue ? "text-sky-300" : "text-blue-700"}`}>
                    EMI {tier.emi}
                  </span>
                </div>

                <div>
                  <h3 className={`text-lg font-black ${tier.bestValue ? "text-white" : "text-slate-900"}`}>
                    {tier.capacity}
                  </h3>
                  <p className={`text-xs font-bold font-hindi ${tier.bestValue ? "text-sky-300" : "text-blue-800"}`}>
                    {tier.capacityHi}
                  </p>
                </div>

                <div className={`space-y-1.5 pt-2 border-t text-xs ${tier.bestValue ? "border-white/15" : "border-slate-100"}`}>
                  <div className="flex justify-between">
                    <span className={tier.bestValue ? "text-slate-300" : "text-slate-600"}>Gross Price:</span>
                    <span className="font-bold font-mono">₹{tier.approxSystemCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={tier.bestValue ? "text-slate-300" : "text-slate-600"}>Central Subsidy:</span>
                    <span className={`font-bold font-mono ${tier.bestValue ? "text-emerald-300" : "text-emerald-700"}`}>
                      -₹{tier.centralSubsidy.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={tier.bestValue ? "text-slate-300" : "text-slate-600"}>UP State Subsidy:</span>
                    <span className={`font-bold font-mono ${tier.bestValue ? "text-emerald-300" : "text-emerald-700"}`}>
                      -₹{tier.upStateSubsidy.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className={`p-3 rounded-2xl ${tier.bestValue ? "bg-white/10" : "bg-blue-50/80 border border-blue-100"}`}>
                  <span className={`text-[10px] font-bold uppercase block ${tier.bestValue ? "text-sky-200" : "text-blue-900"}`}>
                    Est. Net Payable
                  </span>
                  <span className={`text-2xl font-black font-mono ${tier.bestValue ? "text-white" : "text-blue-950"}`}>
                    ₹{tier.netPayable.toLocaleString()}*
                  </span>
                </div>

                <div className={`flex items-start gap-1.5 text-[11px] ${tier.bestValue ? "text-slate-200" : "text-slate-600"}`}>
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${tier.bestValue ? "text-sky-300" : "text-emerald-600"}`} />
                  <span>{tier.monthlyUnits} / mo • {tier.idealFor}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleWhatsAppQuote(tier)}
                className={`mt-4 w-full py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  tier.bestValue
                    ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                    : "bg-[#0a1e3b] hover:bg-blue-800 text-white"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Get This Quote</span>
              </button>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-slate-600 text-center mt-4">
          *Estimated pricing as per PM Surya Ghar (UPNEDA) guidelines; 6–7% bank loan available via JanSamarth. Final quote confirmed after free roof survey.
        </p>
      </div>
    </section>
  );
}

export default Quotations;
