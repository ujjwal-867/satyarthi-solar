import { useState, useMemo } from "react";
import { businessData } from "../data/businessData";
import { usePricing } from "../context/PricingContext";
import {
  Calculator as CalcIcon,
  ArrowRight,
  MessageCircle,
  Zap,
  Clock,
  Coins,
  Building,
  Home,
  Factory,
  Wheat,
  CheckCircle2,
  Landmark,
  AlertTriangle
} from "lucide-react";

function Calculator({ onSelectQuote }) {
  const { tiers } = usePricing();
  const [bill, setBill] = useState(3500);
  const [roofArea, setRoofArea] = useState(400);
  const [propertyType, setPropertyType] = useState("residential");
  const [location, setLocation] = useState("Gorakhpur");
  const [calcMode, setCalcMode] = useState("subsidy"); // "subsidy" | "loan"
  const [loanTenure, setLoanTenure] = useState(5);

  const calculation = useMemo(() => {
    const tariffPerUnit = propertyType === "residential" ? 7.5 : 9.5;
    const monthlyUnits = bill / tariffPerUnit;

    let idealKw = Math.ceil(monthlyUnits / 125);
    if (idealKw < 1) idealKw = 1;

    const maxKwByRoof = Math.floor(roofArea / 85);
    const recommendedKw = Math.max(1, Math.min(idealKw, Math.max(1, maxKwByRoof)));

    const tierPrice = (kw, fallback) => {
      const found = tiers.find((t) => String(t.capacity || "").startsWith(`${kw} `));
      return found ? Number(found.approxSystemCost) || fallback : fallback;
    };
    const tierSubsidy = (kw, fallback) => {
      const found = tiers.find((t) => String(t.capacity || "").startsWith(`${kw} `));
      return found ? Number(found.totalSubsidy) || fallback : fallback;
    };

    const p1 = tierPrice(1, 85000);
    const p2 = tierPrice(2, 140000);
    const p3 = tierPrice(3, 190000);
    const p5 = tierPrice(5, 300000);
    const p10 = tierPrice(10, 600000);

    let grossCost = 0;
    if (recommendedKw === 1) grossCost = p1;
    else if (recommendedKw === 2) grossCost = p2;
    else if (recommendedKw === 3) grossCost = p3;
    else if (recommendedKw <= 5) grossCost = p3 + (recommendedKw - 3) * ((p5 - p3) / 2);
    else if (recommendedKw <= 10) grossCost = p5 + (recommendedKw - 5) * ((p10 - p5) / 5);
    else grossCost = recommendedKw * (p10 / 10);

    let subsidy = 0;
    if (propertyType === "residential") {
      if (recommendedKw === 1) subsidy = tierSubsidy(1, 45000);
      else if (recommendedKw === 2) subsidy = tierSubsidy(2, 90000);
      else subsidy = tierSubsidy(3, 108000);
    }

    const netCost = Math.max(0, grossCost - subsidy);
    const generationMonthlyUnits = recommendedKw * 125;
    const monthlySaving = Math.round(Math.min(bill, generationMonthlyUnits * tariffPerUnit));
    const annualSaving = monthlySaving * 12;
    const paybackYears = annualSaving > 0 ? (netCost / annualSaving).toFixed(1) : "N/A";
    const panelCount = Math.ceil((recommendedKw * 1000) / 550);

    const isRoofTooSmallFor1Kw = roofArea < 85;
    const isRoofConstrained = !isRoofTooSmallFor1Kw && idealKw > maxKwByRoof;

    return {
      idealKw,
      maxKwByRoof,
      isRoofTooSmallFor1Kw,
      isRoofConstrained,
      recommendedKw,
      grossCost,
      subsidy,
      netCost,
      monthlySaving,
      annualSaving,
      paybackYears,
      panelCount
    };
  }, [bill, roofArea, propertyType, tiers]);

  const loanCalc = useMemo(() => {
    const monthlyRate = 0.07 / 12;
    const totalMonths = loanTenure * 12;
    const minDownPayment = Math.round(calculation.grossCost * 0.1);
    const effectiveLoanPrincipal = Math.max(0, calculation.grossCost - calculation.subsidy - minDownPayment);

    const emi =
      effectiveLoanPrincipal > 0
        ? Math.round(
            (effectiveLoanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
              (Math.pow(1 + monthlyRate, totalMonths) - 1)
          )
        : 0;

    return {
      minDownPayment,
      effectiveLoanPrincipal,
      emi,
      isCheaperThanBill: emi < bill
    };
  }, [calculation, loanTenure, bill]);

  const handleApplyEstimate = () => {
    if (onSelectQuote) {
      onSelectQuote({
        bill,
        roofArea,
        location,
        propertyType,
        recommendedKw: calculation.recommendedKw,
        netCost: calculation.netCost,
        calcMode,
        monthlyEmi: calcMode === "loan" ? loanCalc.emi : null,
        loanTenure: calcMode === "loan" ? loanTenure : null
      });
    }
    const contactEl = document.querySelector("#contact");
    if (contactEl) contactEl.scrollIntoView({ behavior: "smooth" });
  };

  const shareOnWhatsApp = () => {
    const text =
      `Hello Er. Satyaprakash, I used the Solar Calculator (${location}):\n` +
      `• Bill: ₹${bill}/mo | Roof: ${roofArea} sq ft | Type: ${propertyType}\n` +
      `• Est. System: ${calculation.recommendedKw} kW | Est. Net Cost: ₹${calculation.netCost.toLocaleString()}` +
      (calcMode === "loan" ? ` | Est. EMI (${loanTenure}Y): ₹${loanCalc.emi}/mo` : "");
    window.open(`https://wa.me/91${businessData.whatsapp[0]}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section
      id="calculator"
      className="min-h-[calc(100svh-4rem)] flex flex-col justify-center py-6 sm:py-8 bg-white text-slate-900"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <CalcIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                Calculate Solar Capacity &amp; <span className="text-blue-700">Govt Subsidy</span>
              </h2>
            </div>
          </div>
          <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[11px] px-2.5 py-0.5 rounded-full font-extrabold">
            Estimate Only
          </span>
        </div>

        {/* Compact 2-Column Board */}
        <div className="mt-4 grid lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Inputs */}
          <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 flex flex-col justify-between">
            {/* 1. Property Type */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                1. Property Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: "residential", label: "Home", icon: Home },
                  { id: "commercial", label: "Commercial", icon: Building },
                  { id: "industrial", label: "Industrial", icon: Factory },
                  { id: "agro", label: "Aata Chakki", icon: Wheat }
                ].map((item) => {
                  const Icon = item.icon;
                  const active = propertyType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPropertyType(item.id)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer toggle-squash ${
                        active
                          ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                          : "bg-white border-slate-200 text-slate-700 hover:border-blue-400"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Monthly Bill */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  2. Monthly Electricity Bill
                </label>
                <span className="text-sm font-black text-blue-700 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 font-mono">
                  ₹{bill.toLocaleString()}/mo
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="30000"
                step="500"
                value={bill}
                onChange={(e) => setBill(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
              />
            </div>

            {/* 3. Roof Area */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  3. Shadow-Free Roof Area
                </label>
                <span className="text-sm font-black text-blue-800 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 font-mono">
                  {roofArea} sq ft
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="2500"
                step="25"
                value={roofArea}
                onChange={(e) => setRoofArea(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
              />
              {(calculation.isRoofTooSmallFor1Kw || calculation.isRoofConstrained) && (
                <div className="mt-2 p-2.5 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2 text-[11px] text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    {calculation.isRoofTooSmallFor1Kw
                      ? `Roof too small: minimum ~85 sq ft needed for 1 kW (current: ${roofArea} sq ft).`
                      : `Roof limit: bill needs ${calculation.idealKw} kW, but ${roofArea} sq ft fits ~${calculation.maxKwByRoof} kW.`}
                  </span>
                </div>
              )}
            </div>

            {/* 4. Location */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                4. District (UP)
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="Gorakhpur">Gorakhpur (Motiram Adda)</option>
                <option value="Deoria">Deoria</option>
                <option value="Kushinagar">Kushinagar</option>
                <option value="Maharajganj">Maharajganj</option>
                <option value="Basti">Basti</option>
                <option value="Sant Kabir Nagar">Sant Kabir Nagar</option>
                <option value="Siddharthnagar">Siddharthnagar</option>
                <option value="Other Uttar Pradesh">Other District (UP)</option>
              </select>
            </div>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-6 bg-gradient-to-br from-white to-blue-50/40 border-2 border-blue-600/25 rounded-2xl p-4 sm:p-5 space-y-3.5 flex flex-col justify-between">
            {/* Estimated System Size */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
              <div>
                <span className="text-[11px] font-bold uppercase text-blue-900 tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  Estimated System Size
                </span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  ~{calculation.recommendedKw} kW <span className="text-blue-600">Solar</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  ~{calculation.panelCount} panels (550W) • ~{calculation.recommendedKw * 85} sq ft roof
                </p>
              </div>
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                <Zap className="w-6 h-6" />
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setCalcMode("subsidy")}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer toggle-squash ${
                  calcMode === "subsidy"
                    ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Coins className="w-3.5 h-3.5 text-blue-700" />
                <span>Cash &amp; Subsidy</span>
              </button>
              <button
                type="button"
                onClick={() => setCalcMode("loan")}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer toggle-squash ${
                  calcMode === "loan"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>6–7% Bank Loan EMI</span>
              </button>
            </div>

            {calcMode === "loan" ? (
              <div className="space-y-2.5">
                <div className="bg-[#0a1e3b] text-white p-3.5 rounded-xl flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-sky-300 block">
                      Est. Monthly EMI ({loanTenure} Yrs @ 7%)
                    </span>
                    <span className="text-2xl font-black text-white font-mono">
                      ~₹{loanCalc.emi.toLocaleString()}/mo
                    </span>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-slate-300 block">10% Margin: ₹{loanCalc.minDownPayment.toLocaleString()}</span>
                    <span className="text-emerald-300 font-bold">
                      Loan: ₹{loanCalc.effectiveLoanPrincipal.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[3, 5, 7, 10].map((yrs) => (
                    <button
                      key={yrs}
                      type="button"
                      onClick={() => setLoanTenure(yrs)}
                      className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer border toggle-squash ${
                        loanTenure === yrs
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {yrs} Years
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-emerald-600" />
                      Est. Monthly Saving
                    </span>
                    <p className="text-xl font-black text-blue-900 font-mono mt-0.5">
                      ~₹{calculation.monthlySaving.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-blue-700" />
                      Est. Payback
                    </span>
                    <p className="text-xl font-black text-blue-700 font-mono mt-0.5">
                      {calculation.paybackYears === "N/A" ? "N/A" : `~${calculation.paybackYears} Yrs`}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Est. Gross Cost:</span>
                    <span className="font-bold font-mono">₹{calculation.grossCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">
                      {propertyType === "residential" ? "PM Surya Ghar Subsidy:" : "Commercial Benefit:"}
                    </span>
                    <span className="text-emerald-700 font-mono">
                      {propertyType === "residential" ? `- ₹${calculation.subsidy.toLocaleString()}` : "40% Tax Depreciation"}
                    </span>
                  </div>
                  <div className="pt-1.5 border-t border-slate-200 flex justify-between items-baseline">
                    <span className="font-bold text-slate-900">Est. Net Investment:</span>
                    <span className="text-2xl font-black text-blue-950 font-mono">
                      ~₹{calculation.netCost.toLocaleString()}*
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleApplyEstimate}
                  className="flex-1 bg-[#0a1e3b] hover:bg-blue-900 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <span>Book Survey ({calculation.recommendedKw} kW)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={shareOnWhatsApp}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
              </div>
              <p className="text-[10px] text-slate-500 text-center">
                *Estimate only based on MNRE/UPNEDA rates; final cost confirmed after site survey.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Sizing Reference Strip */}
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
            <span className="text-xs font-extrabold text-slate-900">1 kW Starter</span>
            <p className="text-[11px] text-slate-600 mt-0.5">~85 sq ft roof • ₹1,200/mo bill • ₹45,000 subsidy</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
            <span className="text-xs font-extrabold text-slate-900">2 kW Home</span>
            <p className="text-[11px] text-slate-600 mt-0.5">~170 sq ft roof • ₹2,500/mo bill • ₹90,000 subsidy</p>
          </div>
          <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-3 text-center">
            <span className="text-xs font-extrabold text-blue-950">3 kW+ Max Subsidy</span>
            <p className="text-[11px] text-blue-900 mt-0.5">~255 sq ft roof • ₹4,500/mo bill • ₹1,08,000 subsidy</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Calculator;
