import { motion } from "framer-motion";
import { BatteryCharging, MessageCircle, Phone, Wheat } from "lucide-react";
import { businessData } from "../data/businessData";
import CurtainSection from "../components/CurtainSection";
import Footer from "../components/Footer";
import {
  ExpressiveKineticText,
  KineticMarqueeStrip,
  CollaborativeCursorsOverlay,
  InteractiveZapBurstButton,
  LiveActivityStreamBadge
} from "../components/MotionEffects";

export default function OffGridPage({ onNavigateHome, onNavigate, onOpenAdmin, onOpenCalculator }) {
  const offGridTiers = [
    {
      capacity: "1 kW Off-Grid System",
      capacityHi: "1 किलोवाट ऑफ-ग्रिड (सिंगल बैटरी)",
      rateBadge: "ट्रू रेट: ₹95,000 – ₹1,05,000",
      batterySetup: "1x 150Ah / 200Ah C10 Solar Battery",
      monthlyUnits: "120 - 150 Units",
      idealFor: "1-2 Room Houses, basic lights, fans, TV, Wi-Fi router",
      inverterSpec: "12V / 24V Pure Sine Wave MPPT Solar PCU",
      panelSpec: "2x 550W High-Efficiency Mono PERC Panels",
      backup: "4 - 6 Hours continuous backup during power outages",
      likes: 118
    },
    {
      capacity: "2 kW Off-Grid System",
      capacityHi: "2 किलोवाट ऑफ-ग्रिड (डबल बैटरी)",
      rateBadge: "ट्रू रेट: ₹1,65,000 – ₹1,80,000",
      batterySetup: "2x 150Ah / 200Ah C10 Tall Tubular Batteries",
      monthlyUnits: "240 - 300 Units",
      idealFor: "2-3 BHK Home, Refrigerator, TV, Mixer, Lights & Fans",
      inverterSpec: "24V MPPT Intelligent Solar PCU",
      panelSpec: "4x 550W Tier-1 Mono PERC Panels",
      backup: "6 - 8 Hours reliable night-time battery backup",
      popular: true,
      likes: 164
    },
    {
      capacity: "3 kW Off-Grid System",
      capacityHi: "3 किलोवाट ऑफ-ग्रिड (4 बैटरी बैंक)",
      rateBadge: "ट्रू रेट: ₹2,25,000 – ₹2,50,000",
      batterySetup: "4x 150Ah / 200Ah C10 Heavy Solar Batteries",
      monthlyUnits: "360 - 450 Units",
      idealFor: "3-4 BHK Home, 1.5 Ton Inverter AC, Fridge & Water Pump",
      inverterSpec: "48V Commercial Grade Pure Sine Wave PCU",
      panelSpec: "6x 550W Monocrystalline Half-Cut Panels",
      backup: "Heavy load backup including Inverter AC & Fridge",
      bestValue: true,
      likes: 219
    },
    {
      capacity: "5 kW Hybrid Smart System",
      capacityHi: "5 किलोवाट हाइब्रिड (सोलर + बैटरी + ग्रिड)",
      rateBadge: "ट्रू रेट: ₹3,60,000 – ₹3,95,000",
      batterySetup: "48V High Capacity Tubular / Lithium LiFePO4",
      monthlyUnits: "600 - 750 Units",
      idealFor: "Villas, Nursing Homes, Diagnostics & Fuel Stations",
      inverterSpec: "Bi-directional Hybrid Solar Inverter with Grid Export",
      panelSpec: "10x 550W High-Efficiency Monocrystalline Panels",
      backup: "24x7 Uninterrupted Clean Power with Zero Cut",
      specialOffer: true,
      likes: 152
    },
    {
      capacity: "15 HP Solar Aata Chakki Drive",
      capacityHi: "15 HP सोलर आटा चक्की (डीजल-मुक्त VFD)",
      rateBadge: "टर्नकी रेट: ₹4,20,000 – ₹4,80,000",
      batterySetup: "बिना बैटरी के (डायरेक्ट सोलर VFD ड्राइव)",
      monthlyUnits: "1,500+ Units equivalent power",
      idealFor: "Commercial Flour Mills, Oil Expellers & Agro Pumps",
      inverterSpec: "Heavy Duty High-Torque Solar VFD (IP54 Enclosure)",
      panelSpec: "28x - 32x 550W High-Yield Solar Panels + Elevated Pillars",
      backup: "दिन भर 8 घंटे लगातार सूर्य से संचालन — हर माह ₹35,000+ डीजल बचत",
      aataChakki: true,
      likes: 243
    }
  ];

  const handleInquire = (title) => {
    const text = `Hello Er. Satyaprakash, I want to inquire about ${title} with true rate list. Please share itemized estimate.`;
    window.open(`https://wa.me/91${businessData.whatsapp[0]}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="flex-1 bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between">
      <main className="relative">
        {/* Hero Section (Sticky Base Layer for Curtain Reveal) */}
        <div className="md:sticky md:top-0 z-0">
        <section className="pt-20 pb-6 sm:pt-28 sm:pb-8 bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900 text-white relative overflow-hidden text-center">
          <CollaborativeCursorsOverlay
            cursors={[
              {
                name: "Er. Satyaprakash",
                badge: "24×7 Hybrid Storage",
                color: "bg-blue-600 text-white",
                pathX: ["6%", "20%", "12%", "6%"],
                pathY: ["18%", "48%", "66%", "18%"],
                duration: 16
              },
              {
                name: "15HP Chakki VFD",
                badge: "Zero Diesel • Kushinagar",
                color: "bg-blue-600 text-white",
                pathX: ["83%", "68%", "77%", "83%"],
                pathY: ["22%", "52%", "32%", "22%"],
                duration: 18
              }
            ]}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 text-sky-300 border border-blue-400/30 rounded-full px-4 py-1 text-xs font-bold uppercase tracking-wider">
                <BatteryCharging className="w-3.5 h-3.5 text-sky-400" />
                <span>Independent Energy • 24×7 Power Backup True Rate Card</span>
              </div>
              <LiveActivityStreamBadge dark />
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              <ExpressiveKineticText
                text="Off-Grid & Hybrid Solar: Our True Rate List"
                highlightWords={["True", "Rate", "List"]}
                highlightClass="text-sky-400 font-extrabold"
              />
            </h1>

            <h2 className="text-xl sm:text-2xl font-bold text-sky-300 font-hindi">
              24×7 पावर बैकअप • इन्वर्टर, बैटरी व सोलर आटा चक्की रेट लिस्ट
            </h2>

            <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base leading-relaxed">
              24×7 independent solar power systems with genuine C10 solar tubular and LiFePO4 lithium battery banks for homes, hospitals, and rural flour mills.
            </p>
          </div>
        </section>
        </div>

        <CurtainSection zIndex={10} bgClass="bg-slate-50">
        {/* Expressive Kinetic Marquee Ribbon */}
        <KineticMarqueeStrip
          items={[
            "24×7 BATTERY BACKUP",
            "15 HP SOLAR AATA CHAKKI VFD",
            "C10 TALL TUBULAR & LIFEPO4 LITHIUM",
            "UTL • LUMINOUS • EXIDE • FUJIYAMA",
            "UPNEDA EMPANELLED EPC"
          ]}
        />

        {/* True Rate List 3D Bento Cards */}
        <section className="pt-6 pb-6 sm:pt-8 sm:pb-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="text-center mb-6 sm:mb-8">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
              <ExpressiveKineticText
                text="Verified Off-Grid & Solar Aata Chakki Packages"
                highlightWords={["Off-Grid", "Aata", "Chakki"]}
                highlightClass="text-blue-700 font-extrabold"
              />
            </h3>
            <p className="text-slate-700 font-medium text-xs sm:text-sm mt-1">
              Transparent rate card with Tier-1 solar panels, pure sine wave PCUs, and heavy battery banks.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" style={{ perspective: "1100px" }}>
            {offGridTiers.map((tier, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -20px 0px" }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: (idx % 6) * 0.07 }}
                className={`group relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 desktop-gallery-card-hover overflow-hidden ${
                  tier.bestValue
                    ? "bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900 text-white shadow-xl ring-2 ring-blue-500"
                    : tier.aataChakki
                    ? "bg-gradient-to-br from-blue-50 to-slate-50 text-slate-900 border-2 border-blue-600 shadow-md hover:shadow-2xl"
                    : "bg-white text-slate-900 border border-slate-300 hover:border-blue-500 shadow-xs hover:shadow-2xl"
                }`}
              >
                <div className="relative z-10">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider bg-blue-600 text-white px-2.5 py-0.5 rounded-full">
                      {tier.rateBadge}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <InteractiveZapBurstButton
                        initialCount={tier.likes}
                        label=""
                        dark={Boolean(tier.bestValue)}
                      />
                      {tier.aataChakki && (
                        <span className="p-1.5 bg-blue-50 text-blue-900 border border-blue-200 rounded-xl">
                          <Wheat className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className={`text-xl font-black mt-2 ${tier.bestValue ? "text-white" : "text-slate-900"}`}>
                    {tier.capacity}
                  </h4>

                  <div className={`mt-4 p-3 rounded-2xl space-y-1.5 text-xs ${
                    tier.bestValue ? "bg-white/10" : "bg-slate-50 border border-slate-200"
                  }`}>
                    <div className="flex justify-between gap-2">
                      <span className={tier.bestValue ? "text-slate-300" : "text-slate-700 font-medium"}>Battery Setup:</span>
                      <strong className={`text-right ${tier.bestValue ? "text-sky-300" : "text-slate-900"}`}>{tier.batterySetup}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className={tier.bestValue ? "text-slate-300" : "text-slate-700 font-medium"}>Inverter PCU:</span>
                      <strong className={`text-right ${tier.bestValue ? "text-white" : "text-blue-700"}`}>{tier.inverterSpec}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className={tier.bestValue ? "text-slate-300" : "text-slate-700 font-medium"}>Solar Panels:</span>
                      <strong className={`text-right ${tier.bestValue ? "text-sky-300" : "text-blue-900"}`}>{tier.panelSpec}</strong>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1 text-xs">
                    <p className={`font-semibold ${tier.bestValue ? "text-slate-200" : "text-slate-700"}`}>
                      💡 <strong>Ideal For:</strong> {tier.idealFor}
                    </p>
                    <p className={`font-medium ${tier.bestValue ? "text-sky-200" : "text-blue-900 font-hindi"}`}>
                      <strong>Backup Benefit:</strong> {tier.backup}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-6 pt-4 border-t border-slate-100/20 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleInquire(tier.capacity)}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Quote • कोटेशन लें</span>
                  </button>
                  <a
                    href={`tel:${businessData.phone[0]}`}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition flex items-center justify-center shrink-0"
                    title="Call Engineer"
                  >
                    <Phone className="w-4 h-4 text-blue-700" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Agro Mill Direct Consultation Banner */}
          <motion.div
            whileHover={{ y: -2 }}
            className="mt-8 sm:mt-10 bg-gradient-to-r from-blue-950 via-[#0a1e3b] to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 border border-blue-900/50"
          >
            <div className="space-y-2 text-center md:text-left">
              <span className="text-sky-400 font-bold text-xs uppercase tracking-wider block">
                Solar Flour Mill & Agro VFD Engineering
              </span>
              <h3 className="text-2xl font-black text-white">
                Save ₹25,000 – ₹45,000 Every Month on Diesel
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Run 10 HP to 25 HP flour mills, oil expellers, and tube wells directly on solar. Fully operational installations running in Kushinagar, Gorakhpur, and Deoria.
              </p>
            </div>
            <a
              href={`https://wa.me/91${businessData.whatsapp[0]}?text=${encodeURIComponent("Hello Er. Satyaprakash, I want complete details and quotation for 10HP/15HP Solar Aata Chakki plant.")}`}
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl text-xs text-center transition shadow-md whitespace-nowrap shrink-0"
            >
              Get Chakki Quotation ↗
            </a>
          </motion.div>

          {/* Showroom & Engineering Office Card */}
          <motion.div
            whileHover={{ y: -2 }}
            className="mt-6 sm:mt-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row justify-between items-center gap-6"
          >
            <div className="space-y-1 text-center md:text-left">
              <span className="text-blue-900 font-bold text-xs uppercase tracking-wider block">
                Showroom & Engineering Office • मुख्य पता
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                Visit Our Motiram Adda Showroom in Gorakhpur
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                {businessData.address}. Live demo of UTL, Luminous, Exide & Fujiyama PCUs, C10 Batteries & VFD Flour Mill Drives.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={businessData.googleMapLink}
                target="_blank"
                rel="noreferrer"
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-3 rounded-xl text-xs text-center transition shadow-md"
              >
                Google Maps • लोकेशन ↗
              </a>
              <a
                href={`tel:${businessData.phone[0]}`}
                className="bg-[#0a1e3b] hover:bg-blue-900 text-white font-bold px-5 py-3 rounded-xl text-xs text-center transition flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>+91 {businessData.phone[0]}</span>
              </a>
            </div>
          </motion.div>
        </section>
        </CurtainSection>
      </main>

      <CurtainSection zIndex={20} bgClass="bg-[#0a1e3b]" sticky={false}>
        <Footer onOpenAdmin={onOpenAdmin} onNavigate={onNavigate || onNavigateHome} />
      </CurtainSection>
    </div>
  );
}
