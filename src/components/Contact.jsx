import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { businessData } from "../data/businessData";
import confetti from "canvas-confetti";
import { 
  Phone, 
  Mail, 
  MapPin, 
  MessageCircle, 
  Send, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  Building2,
  PhoneCall,
  AlertCircle
} from "lucide-react";
import { InstagramIcon, FacebookIcon } from "./SocialIcons";
import {
  ExpressiveKineticText
} from "./MotionEffects";

function Contact({ prefilledData }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    location: "Gorakhpur",
    service: "Residential Rooftop Solar (PM Surya Ghar)",
    bill: prefilledData?.bill ? String(prefilledData.bill) : "",
    roofArea: prefilledData?.roofArea ? String(prefilledData.roofArea) : "",
    message: prefilledData?.recommendedKw ? `Interested in ${prefilledData.recommendedKw} kW Solar Plant calculation from website.` : "",
    website: "" // Anti-spam bot trap
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedLead, setSubmittedLead] = useState(null);

  // Sync when user applies an estimate from the Solar Calculator Modal or District Hub
  useEffect(() => {
    if (prefilledData) {
      setIsSubmitted(false);
      setFormData((prev) => {
        let defaultMsg = prev.message;
        if (prefilledData.recommendedKw) {
          if (prefilledData.calcMode === "loan" && prefilledData.monthlyEmi) {
            defaultMsg = `Interested in ${prefilledData.recommendedKw} kW Solar Plant with 6-7% Bank Loan (${prefilledData.loanTenure} Yrs EMI: ₹${Number(prefilledData.monthlyEmi).toLocaleString()}/mo vs current bill ₹${Number(prefilledData.bill || 0).toLocaleString()}). Please assist with loan paperwork and roof survey.`;
          } else {
            defaultMsg = `Interested in ${prefilledData.recommendedKw} kW Solar System (Est. Net Cost: ₹${Number(prefilledData.netCost || 0).toLocaleString()} after subsidy).`;
          }
        } else if (prefilledData.customMessage) {
          defaultMsg = prefilledData.customMessage;
        }

        return {
          ...prev,
          bill: prefilledData.bill ? String(prefilledData.bill) : prev.bill,
          roofArea: prefilledData.roofArea ? String(prefilledData.roofArea) : prev.roofArea,
          location: prefilledData.location || prev.location,
          service: prefilledData.service || prev.service,
          message: defaultMsg
        };
      });
    }
  }, [prefilledData]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const buildWhatsAppMessage = (lead) => {
    return (
      `*New Solar & Electronics Inquiry (Satyarthi Solar Solution)*\n\n` +
      `• *Name:* ${lead.name}\n` +
      `• *Mobile:* +91 ${lead.phone}\n` +
      (lead.email ? `• *Email:* ${lead.email}\n` : "") +
      `• *District:* ${lead.location}\n` +
      `• *Service:* ${lead.service}\n` +
      (lead.bill ? `• *Monthly Bill:* ₹${lead.bill}\n` : "") +
      (lead.roofArea ? `• *Roof Area:* ${lead.roofArea} sq.ft.\n` : "") +
      (lead.message ? `• *Requirement:* ${lead.message}\n` : "") +
      `\nPlease share the official quotation, subsidy breakdown, and schedule a free site survey.`
    );
  };

  const buildMailtoHref = (lead) => {
    const subject = encodeURIComponent(`New Solar Inquiry: ${lead.name} (${lead.phone}) - ${lead.location}`);
    const body = encodeURIComponent(
      `New Customer Inquiry from Satyarthi Solar Solution Website:\n\n` +
      `Full Name: ${lead.name}\n` +
      `Mobile / WhatsApp: +91 ${lead.phone}\n` +
      `Email: ${lead.email || "Not provided"}\n` +
      `District: ${lead.location}\n` +
      `Interested Service: ${lead.service}\n` +
      `Monthly Electricity Bill: ${lead.bill ? "₹" + lead.bill : "Not specified"}\n` +
      `Rooftop Area: ${lead.roofArea ? lead.roofArea + " sq. ft." : "Not specified"}\n` +
      `Additional Message: ${lead.message || "None"}\n` +
      `Submitted At: ${new Date(lead.createdAt).toLocaleString("en-IN")}\n`
    );
    return `mailto:${businessData.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Honeypot check: If bot filled the hidden trap field, silently abort
    if (formData.website) {
      setIsSubmitted(true);
      return;
    }

    // 2. Name validation & sanitization
    const cleanName = formData.name.trim().replace(/[<>]/g, "");
    if (!cleanName || cleanName.length < 2) {
      alert("Please provide a valid Full Name • कृपया सही नाम दर्ज करें।");
      return;
    }

    // 3. Strict 10-digit Indian mobile number validation
    const digitsOnly = formData.phone.replace(/\D/g, "");
    const cleanPhone = (digitsOnly.length === 12 && digitsOnly.startsWith("91")) 
      ? digitsOnly.slice(2) 
      : digitsOnly;

    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      alert("Please enter a valid 10-digit Indian Mobile Number (e.g. 8112991941) • कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    const newLead = {
      id: "LEAD-" + Date.now(),
      name: cleanName,
      phone: cleanPhone,
      email: formData.email.trim().replace(/[<>]/g, ""),
      location: formData.location,
      service: formData.service,
      bill: formData.bill.trim().replace(/[<>]/g, ""),
      roofArea: formData.roofArea.trim().replace(/[<>]/g, ""),
      message: formData.message.trim().replace(/[<>]/g, ""),
      status: "New",
      createdAt: new Date().toISOString()
    };

    // POST to PHP API endpoint and verify actual receipt before showing "sent"
    let serverReceived = false;
    let serverErrorMsg = "";
    try {
      const res = await fetch("/api/lead.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        serverReceived = true;
      } else {
        serverErrorMsg = data.error || "Unable to confirm server receipt right now.";
      }
    } catch {
      serverErrorMsg = "Could not reach the server. Please send your inquiry via WhatsApp or call us directly.";
    }

    setSubmittedLead(newLead);
    setIsSubmitting(false);

    if (serverReceived) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore
      }
      setIsSubmitted(true);
    } else {
      setIsSubmitted(false);
      setSubmitError(serverErrorMsg);
    }
  };

  const openWhatsAppLead = (targetNumber = businessData.whatsapp[0]) => {
    if (!submittedLead) return;
    const text = buildWhatsAppMessage(submittedLead);
    window.open(`https://wa.me/91${targetNumber}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section id="contact" className="pt-6 pb-8 sm:pt-8 sm:pb-10 bg-slate-50/70 text-slate-900 relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header with Expressive Kinetic Typography */}
        {/* Section Header: Clean Editorial Layout */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-900 border border-blue-200 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
              <span>UPNEDA Empanelled Contractor • Code: {businessData.vendorCode}</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              <ExpressiveKineticText
                text="Get Your Free Site Survey & Solar Quote"
                highlightWords={["Free", "Site", "Survey", "Quote"]}
                highlightClass="text-blue-600 font-extrabold"
              />
            </h2>
          </div>

          <p className="text-slate-600 text-xs sm:text-sm max-w-sm sm:text-right">
            Fill out the form below or contact Er. Satya Prakash directly for quick quotation & subsidy assistance.
          </p>
        </div>

        {/* Contact Grid */}
        <div className="mt-6 sm:mt-8 grid lg:grid-cols-12 gap-6 sm:gap-8 items-start" style={{ perspective: "1100px" }}>
          
          {/* Left Column: Office Details & Map (5 cols) */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 space-y-6"
          >
            
            {/* Quick Contact 3D Bento Card */}
            <motion.div
              whileHover={{ y: -2 }}
              className="relative bg-white border border-slate-200 hover:border-blue-400 rounded-3xl p-5 sm:p-7 space-y-4 shadow-lg transition-all duration-200 group overflow-hidden"
            >
              <div className="relative z-10 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Company Information</h3>
                  <span className="text-xs text-blue-900 font-semibold">UPNEDA Empanelled Solar EPC in Purvanchal</span>
                </div>
              </div>

              <div className="space-y-3.5 text-sm relative z-10">
                {/* Phone & Office Number */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl shrink-0 border border-blue-200">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <span className="text-xs text-slate-700 font-bold flex items-center gap-1.5 flex-wrap">
                      <span>Calling Lines:</span>
                      <span className="bg-blue-50 text-blue-900 text-[10px] px-2 py-0.5 rounded-full font-black border border-blue-200">Active</span>
                    </span>
                    <a href={`tel:${businessData.phone[0]}`} className="font-bold text-slate-900 hover:text-blue-700 transition block text-sm">
                      +91 {businessData.phone[0]} <span className="text-xs text-slate-600 font-medium">(Er. Satya Prakash • 24×7)</span>
                    </a>
                    <a href={`tel:${businessData.officeNumber}`} className="font-semibold text-blue-900 hover:text-blue-950 transition flex items-center gap-1.5 text-xs bg-blue-50/90 border border-blue-200/80 px-2.5 py-1 rounded-xl w-fit">
                      <PhoneCall className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                      <span>Office: +91 {businessData.officeNumber}</span>
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl shrink-0 border border-emerald-200">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-xs text-slate-700 font-medium block">WhatsApp Support:</span>
                    <a 
                      href={`https://wa.me/91${businessData.whatsapp[0]}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-emerald-800 hover:text-emerald-950 transition block text-xs"
                    >
                      +91 {businessData.whatsapp[0]} (Primary WhatsApp)
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl shrink-0 border border-blue-200">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-700 font-medium block">Official Email:</span>
                    <a 
                      href={`mailto:${businessData.email}`}
                      className="font-semibold text-slate-900 hover:text-blue-700 transition break-all text-xs"
                    >
                      {businessData.email}
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl shrink-0 border border-blue-200">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-700 font-medium block">Showroom Address:</span>
                    <p className="font-medium text-slate-800 text-xs leading-snug">
                      {businessData.address}
                    </p>
                    <a
                      href={businessData.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-700 font-bold hover:underline mt-1"
                    >
                      <span>Open in Google Maps ↗</span>
                    </a>
                  </div>
                </div>

                {/* Working Hours */}
                <div className="flex items-start gap-3 pt-2 border-t border-slate-200">
                  <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl shrink-0 border border-slate-200">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-700 font-medium block">Hours:</span>
                    <p className="font-medium text-slate-800 text-xs">
                      Mon – Sat: 9:00 AM – 7:30 PM (Sunday by Appointment)
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between relative z-10">
                <span className="text-xs text-slate-700 font-medium">Follow Our Solar Updates:</span>
                <div className="flex items-center gap-2">
                  <a
                    href={businessData.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 bg-slate-100 hover:bg-[#0a1e3b] hover:text-sky-300 rounded-xl transition text-slate-800 border border-slate-200"
                    title="Instagram"
                  >
                    <InstagramIcon className="w-4 h-4" />
                  </a>
                  <a
                    href={businessData.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-xl transition text-slate-800 border border-slate-200"
                    title="Facebook"
                  >
                    <FacebookIcon className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Google Map Embedded Frame */}
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-lg">
              <div className="p-3 bg-slate-50 flex justify-between items-center text-xs text-slate-700 px-4">
                <span className="flex items-center gap-1.5 font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" /> Motiram Adda, Gorakhpur
                </span>
                <a
                  href={businessData.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 font-bold hover:underline"
                >
                  View Large Map ↗
                </a>
              </div>
              <div className="aspect-16/9 w-full bg-slate-100">
                <iframe
                  title="Satyarthi Solar Solution Location"
                  src="https://maps.google.com/maps?q=satyarthi%20solar%20solution%20motiram%20adda%20gorakhpur&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>

          </motion.div>

          {/* Right Column: Lead Form (7 cols) */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 bg-white text-slate-900 rounded-3xl p-6 sm:p-10 shadow-2xl border border-slate-200"
          >
            {isSubmitted ? (
              <div className="text-center py-8 space-y-4 animate-fadeIn">
                <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-full flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">
                  Thank You, {submittedLead?.name}!
                </h3>
                <p className="text-base font-bold text-blue-900 font-hindi">
                  धन्यवाद! आपका कोटेशन अनुरोध सफलतापूर्वक प्राप्त हो गया है।
                </p>

                <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full text-xs font-bold text-emerald-800">
                  <span>✅ Saved &amp; Emailed to Team (Ref: {submittedLead?.id})</span>
                </div>

                {/* Instant WhatsApp & Call Actions */}
                <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-5 max-w-lg mx-auto text-left space-y-3">
                  <div className="flex items-center gap-2 text-blue-950 font-bold text-sm">
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Tap to Send Quote / Free Visit Request on WhatsApp</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Your Quote / Free Site Visit request is logged in our portal and emailed to {businessData.email}. Tap below to also send it directly on WhatsApp (+91 {businessData.whatsapp[0]}):
                  </p>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => openWhatsAppLead(businessData.whatsapp[0])}
                      className="sm:col-span-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 fill-white shrink-0" />
                      <span>Send Request on WhatsApp (+91 {businessData.whatsapp[0]})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openWhatsAppLead(businessData.officeNumber)}
                      className="w-full bg-[#0a1e3b] hover:bg-blue-900 text-white font-bold py-3 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 fill-white shrink-0" />
                      <span>Office WhatsApp ({businessData.officeNumber})</span>
                    </button>

                    <a
                      href={submittedLead ? buildMailtoHref(submittedLead) : `mailto:${businessData.email}`}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>Send via Email App</span>
                    </a>

                    <a
                      href={`tel:${businessData.officeNumber}`}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <PhoneCall className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>Call Office: {businessData.officeNumber}</span>
                    </a>
                  </div>
                </div>

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({
                        name: "",
                        phone: "",
                        email: "",
                        location: "Gorakhpur",
                        service: "Residential Rooftop Solar (PM Surya Ghar)",
                        bill: "",
                        roofArea: "",
                        message: "",
                        website: ""
                      });
                    }}
                    className="text-xs text-slate-700 hover:text-slate-900 underline cursor-pointer"
                  >
                    Submit another inquiry • अन्य अनुरोध दर्ज करें
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Anti-spam honeypot input */}
                <div style={{ display: "none", position: "absolute", left: "-9999px" }} aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    type="text"
                    id="website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website || ""}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                    Request Free Solar Site Survey
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium mt-1">
                    Enter your details to calculate subsidy and receive a custom engineering quotation.
                  </p>
                </div>

                {submitError && (
                  <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-3 text-left">
                    <div className="flex items-start gap-2.5 text-amber-950">
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm">
                        <p className="font-bold">Form could not be sent to the server</p>
                        <p className="text-amber-900 mt-0.5">{submitError}</p>
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openWhatsAppLead(businessData.whatsapp[0])}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Send via WhatsApp (+91 {businessData.whatsapp[0]})</span>
                      </button>
                      <a
                        href={`tel:${businessData.phone[0]}`}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <PhoneCall className="w-4 h-4 text-sky-400 shrink-0" />
                        <span>Call +91 {businessData.phone[0]}</span>
                      </a>
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Rameshwar Sharma"
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Mobile / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="yourname@gmail.com"
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      District (Uttar Pradesh) *
                    </label>
                    <select
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
                    >
                      <option value="Gorakhpur">Gorakhpur</option>
                      <option value="Deoria">Deoria</option>
                      <option value="Kushinagar">Kushinagar</option>
                      <option value="Maharajganj">Maharajganj</option>
                      <option value="Basti">Basti</option>
                      <option value="Sant Kabir Nagar">Sant Kabir Nagar</option>
                      <option value="Siddharthnagar">Siddharthnagar</option>
                      <option value="Azamgarh">Azamgarh</option>
                      <option value="Mau">Mau</option>
                      <option value="Ballia">Ballia</option>
                      <option value="Varanasi">Varanasi</option>
                      <option value="Lucknow">Lucknow</option>
                      <option value="Other UP">Other UP District</option>
                    </select>
                  </div>
                </div>

                {/* Service Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Interested Service *
                  </label>
                  <select
                    id="service-select"
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
                  >
                    <option value="Residential Rooftop Solar (PM Surya Ghar)">
                      Residential Rooftop Solar (Up to ₹1,08,000 Subsidy)
                    </option>
                    <option value="Commercial Solar (School, Hospital, Office)">
                      Commercial & Institutional Solar (80% Bill Cut)
                    </option>
                    <option value="Solar Aata Chakki / Flour Mill Drive">
                      Solar Aata Chakki & VFD Heavy Drives (Zero Diesel)
                    </option>
                    <option value="Industrial Solar Plant (20kW - 500kW+)">
                      Industrial Solar Plant (20kW – 500kW+ HT/LT)
                    </option>
                    <option value="Solar + Inverter AC / Home Appliances Combo">
                      Solar + Inverter AC / Appliances Combo
                    </option>
                    <option value="Home Appliances Only (AC, Fridge, Cooler)">
                      5-Star Solar Appliances (AC, Fridge, Deep Freezer)
                    </option>
                    <option value="Solar Water Heater">Solar Water Heater</option>
                    <option value="Solar Maintenance & AMC">Solar Maintenance & AMC</option>
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Monthly Electricity Bill */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Monthly Electricity Bill (₹)
                    </label>
                    <input
                      type="number"
                      name="bill"
                      value={formData.bill}
                      onChange={handleChange}
                      placeholder="e.g. 3500"
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* Roof Area */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Rooftop Area (Sq. Ft.)
                    </label>
                    <input
                      type="number"
                      name="roofArea"
                      value={formData.roofArea}
                      onChange={handleChange}
                      placeholder="e.g. 400"
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Requirements (Optional)
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="2"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about your rooftop or specific requirements..."
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  ></textarea>
                </div>

                {/* Submit Button (Button to Progress) */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="relative overflow-hidden w-full bg-[#0a1e3b] hover:bg-blue-900 text-white font-bold py-3.5 rounded-xl text-sm transition shadow-lg shadow-blue-950/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-90"
                >
                  {isSubmitting && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-1/2 bg-sky-400/25 btn-progress-sweep"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <Send className={`w-4 h-4 ${isSubmitting ? "animate-pulse" : ""}`} />
                    <span>
                      {isSubmitting 
                        ? "Saving & Emailing Request..." 
                        : "Submit Quote Request • निःशुल्क कोटेशन"}
                    </span>
                  </span>
                </button>

                <p className="text-[11px] text-slate-700 font-medium text-center leading-relaxed">
                  🔒 We respect your privacy. Your information is strictly used for the solar site survey and subsidy application.
                </p>
              </form>
            )}
          </motion.div>

        </div>

      </div>
    </section>
  );
}

export default Contact;