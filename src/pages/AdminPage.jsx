import { useState, useEffect, useRef } from "react";
import {
  Lock,
  Users,
  Download,
  Phone,
  MessageCircle,
  Search,
  Trash2,
  LogOut,
  ShieldCheck,
  RefreshCw,
  Eye,
  EyeOff,
  Coins,
  Tag,
  Save,
  ArrowLeft,
  CheckCircle2
} from "lucide-react";
import { usePricing } from "../context/PricingContext";

export default function AdminPage({ onNavigateHome }) {
  const { tiers, offer, setLivePricing } = usePricing();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("leads"); // "leads" | "pricing" | "offer"
  const [leads, setLeads] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchExpanded, setSearchExpanded] = useState(false);
  const searchInputRef = useRef(null);

  // Pricing & Offer Editor State
  const [editableTiers, setEditableTiers] = useState(tiers);
  const [editableOffer, setEditableOffer] = useState(offer);
  const [savingPricing, setSavingPricing] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");

  useEffect(() => {
    setEditableTiers(tiers);
  }, [tiers]);

  useEffect(() => {
    setEditableOffer(offer);
  }, [offer]);

  useEffect(() => {
    const storedToken = sessionStorage.getItem("satyarthi_admin_token");
    if (storedToken) {
      verifyExistingSession(storedToken);
    }
  }, []);

  const verifyExistingSession = async (token) => {
    try {
      const res = await fetch("/api/auth.php?action=verify", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.valid) {
          setIsAuthenticated(true);
          setAuthToken(token);
          fetchServerLeads(token);
          return;
        }
      }
    } catch {
      // ignore
    }
    sessionStorage.removeItem("satyarthi_admin_token");
    setIsAuthenticated(false);
    setAuthToken("");
  };

  const fetchServerLeads = async (token) => {
    try {
      const res = await fetch("/api/leads.php", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.leads)) {
          setLeads(data.leads);
        }
      }
    } catch (err) {
      console.error("Failed to fetch leads:", err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setPinError("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth.php?action=login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pin })
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        setIsAuthenticated(true);
        setAuthToken(data.token);
        sessionStorage.setItem("satyarthi_admin_token", data.token);
        setPin("");
        fetchServerLeads(data.token);
      } else {
        setPinError(data.error || "Invalid administrative credentials.");
      }
    } catch {
      setPinError("Unable to reach authentication server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch("/api/auth.php?action=logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${authToken}` }
        });
      } catch {
        // ignore
      }
    }
    sessionStorage.removeItem("satyarthi_admin_token");
    setIsAuthenticated(false);
    setAuthToken("");
    setLeads([]);
  };

  const handleStatusChange = async (id, newStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
    if (authToken) {
      try {
        await fetch("/api/leads.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify({ leadId: id, status: newStatus })
        });
      } catch (err) {
        console.error("Failed to update status:", err);
      }
    }
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer inquiry?")) return;
    setLeads((prev) => prev.filter((l) => l.id !== id));
    if (authToken) {
      try {
        await fetch(`/api/leads.php?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${authToken}` }
        });
      } catch (err) {
        console.error("Delete failed:", err);
      }
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Name",
      "Phone",
      "Email",
      "Location",
      "Service",
      "Monthly Bill (INR)",
      "Roof Area (sq ft)",
      "Status",
      "Date",
      "Message"
    ];
    const cell = (value) => {
      let text = String(value ?? "");
      if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const rows = leads.map((l) =>
      [
        l.id,
        l.name,
        l.phone,
        l.email,
        l.location,
        l.service,
        l.bill,
        l.roofArea,
        l.status || "New",
        new Date(l.createdAt).toLocaleDateString(),
        l.message
      ]
        .map(cell)
        .join(",")
    );
    const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\r\n")], {
      type: "text/csv;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `satyarthi_solar_leads_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleTierChange = (idx, field, value) => {
    setEditableTiers((prev) =>
      prev.map((t, i) => {
        if (i !== idx) return t;
        const updated = { ...t, [field]: value };
        if (field === "approxSystemCost" || field === "centralSubsidy" || field === "upStateSubsidy") {
          const gross = Number(updated.approxSystemCost) || 0;
          const central = Number(updated.centralSubsidy) || 0;
          const state = Number(updated.upStateSubsidy) || 0;
          updated.totalSubsidy = central + state;
          updated.netPayable = Math.max(0, gross - updated.totalSubsidy);
        }
        return updated;
      })
    );
  };

  const handleSavePricingAndOffer = async () => {
    setSavingPricing(true);
    setSaveNotice("");
    try {
      const res = await fetch("/api/pricing.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          tiers: editableTiers,
          offer: editableOffer
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLivePricing(data.tiers || editableTiers, data.offer || editableOffer);
        setSaveNotice("Saved! Live website prices and offer section updated.");
      } else {
        setSaveNotice(data.error || "Failed to save changes.");
      }
    } catch {
      setSaveNotice("Network error while saving.");
    } finally {
      setSavingPricing(false);
    }
  };

  const filteredLeads = leads.filter((l) => {
    const matchStatus = statusFilter === "All" || l.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      (l.name || "").toLowerCase().includes(q) ||
      (l.phone || "").includes(q) ||
      (l.location || "").toLowerCase().includes(q) ||
      (l.service || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const visitCount = leads.filter((l) => l.status === "Site Visit").length;
  const newCount = leads.filter((l) => l.status === "New").length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Portal Header */}
        <div className="bg-[#0a1e3b] text-white rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black">Satyarthi Solar • Separate Admin Portal</h1>
              <p className="text-xs text-sky-300">
                Manage Quote &amp; Site Visit Requests, Live Solar Prices, and Active Offers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onNavigateHome}
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </button>
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>

        {!isAuthenticated ? (
          /* Login Card */
          <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-5">
            <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mx-auto border border-blue-200">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">Admin Authentication</h2>
              <p className="text-xs text-slate-600 mt-1">
                Sign in to view quote/visit requests, edit solar prices, and manage website offers.
              </p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <input
                  type={showPin ? "text" : "password"}
                  placeholder="Enter Admin Password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  autoFocus
                  disabled={isLoading}
                  className="w-full text-center tracking-wider text-base font-bold border border-slate-300 rounded-xl py-3 px-11 focus:outline-none focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {pinError && (
                <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                  {pinError}
                </p>
              )}
              <button
                type="submit"
                disabled={isLoading || !pin.trim()}
                className="w-full bg-[#0a1e3b] hover:bg-blue-900 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                <span>{isLoading ? "Verifying..." : "Unlock Admin Portal"}</span>
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Portal Tabs */
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("leads")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
                  activeTab === "leads"
                    ? "bg-[#0a1e3b] text-white shadow"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Quotes &amp; Site Visits ({leads.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("pricing")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
                  activeTab === "pricing"
                    ? "bg-[#0a1e3b] text-white shadow"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Coins className="w-4 h-4" />
                <span>Edit Solar Prices</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("offer")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
                  activeTab === "offer"
                    ? "bg-[#0a1e3b] text-white shadow"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>Offer Section {editableOffer.enabled ? "(Live)" : "(Off)"}</span>
              </button>
            </div>

            {activeTab === "leads" && (
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Total Requests</span>
                    <p className="text-2xl font-black text-slate-900">{leads.length}</p>
                  </div>
                  <div className="bg-blue-50 p-3.5 rounded-2xl border border-blue-200">
                    <span className="text-[11px] font-bold text-blue-700 uppercase">New Quotes</span>
                    <p className="text-2xl font-black text-blue-900">{newCount}</p>
                  </div>
                  <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200">
                    <span className="text-[11px] font-bold text-amber-800 uppercase">Site Visits</span>
                    <p className="text-2xl font-black text-amber-900">{visitCount}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 flex-1">
                    {/* Search Expand */}
                    <div
                      className={`relative flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        searchExpanded || searchQuery ? "w-56 sm:w-64" : "w-9"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSearchExpanded(true);
                          setTimeout(() => searchInputRef.current?.focus(), 60);
                        }}
                        aria-label="Expand search"
                        className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-blue-700 shrink-0 cursor-pointer"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search name, phone, city..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onBlur={() => {
                          if (!searchQuery.trim()) setSearchExpanded(false);
                        }}
                        className={`w-full pr-3 py-2 text-xs bg-transparent focus:outline-none transition-opacity duration-200 ${
                          searchExpanded || searchQuery ? "opacity-100" : "opacity-0 pointer-events-none"
                        }`}
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="text-xs font-bold border border-slate-300 rounded-xl px-3 py-2 bg-white cursor-pointer"
                    >
                      <option value="All">All Statuses</option>
                      <option value="New">New</option>
                      <option value="Site Visit">Site Visit</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fetchServerLeads(authToken)}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Excel/CSV</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                        <th className="py-2.5 pr-3">Customer</th>
                        <th className="py-2.5 pr-3">Service / Requirement</th>
                        <th className="py-2.5 pr-3">Location &amp; Bill</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">
                            No quote or site visit requests found.
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-50/70">
                            <td className="py-3 pr-3 align-top">
                              <div className="font-bold text-slate-900">{lead.name}</div>
                              <div className="text-slate-600 font-mono">+91 {lead.phone}</div>
                              {lead.email && <div className="text-[11px] text-slate-500">{lead.email}</div>}
                            </td>
                            <td className="py-3 pr-3 align-top">
                              <div className="font-semibold text-blue-900">{lead.service}</div>
                              {lead.message && <p className="text-[11px] text-slate-600 max-w-xs mt-0.5">{lead.message}</p>}
                            </td>
                            <td className="py-3 pr-3 align-top">
                              <div className="font-semibold">{lead.location}</div>
                              <div className="text-[11px] text-slate-500">
                                {lead.bill ? `Bill: ₹${lead.bill}` : ""} {lead.roofArea ? `• ${lead.roofArea} sq ft` : ""}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {new Date(lead.createdAt).toLocaleString()}
                              </div>
                            </td>
                            <td className="py-3 pr-3 align-top">
                              <select
                                value={lead.status || "New"}
                                onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                                className="border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold bg-white cursor-pointer"
                              >
                                <option value="New">New</option>
                                <option value="Site Visit">Site Visit</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Converted">Converted</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            </td>
                            <td className="py-3 text-right align-top">
                              <div className="inline-flex items-center gap-1.5">
                                <a
                                  href={`tel:${lead.phone}`}
                                  className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                                  title="Call"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                                <a
                                  href={`https://wa.me/91${lead.phone}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  title="WhatsApp"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLead(lead.id)}
                                  className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "pricing" && (
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Edit Live On-Grid Solar Prices</h2>
                    <p className="text-xs text-slate-600">
                      Changes update the Homepage Rate List, On-Grid Page, and Solar Calculator immediately.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSavePricingAndOffer}
                    disabled={savingPricing}
                    className="bg-[#0a1e3b] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingPricing ? "Saving..." : "Save Live Prices"}</span>
                  </button>
                </div>

                {saveNotice && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{saveNotice}</span>
                  </div>
                )}

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {editableTiers.map((tier, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-black text-slate-900">{tier.capacity}</h3>
                        <span className="text-xs font-mono font-bold text-blue-800">
                          Net: ₹{(Number(tier.netPayable) || 0).toLocaleString()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Gross Price (₹)</label>
                          <input
                            type="number"
                            value={tier.approxSystemCost}
                            onChange={(e) => handleTierChange(idx, "approxSystemCost", Number(e.target.value))}
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">EMI Text</label>
                          <input
                            type="text"
                            value={tier.emi}
                            onChange={(e) => handleTierChange(idx, "emi", e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Central Subsidy (₹)</label>
                          <input
                            type="number"
                            value={tier.centralSubsidy}
                            onChange={(e) => handleTierChange(idx, "centralSubsidy", Number(e.target.value))}
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">UP State Subsidy (₹)</label>
                          <input
                            type="number"
                            value={tier.upStateSubsidy}
                            onChange={(e) => handleTierChange(idx, "upStateSubsidy", Number(e.target.value))}
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="text-xs">
                        <label className="block font-bold text-slate-600 mb-1">Ideal For</label>
                        <input
                          type="text"
                          value={tier.idealFor}
                          onChange={(e) => handleTierChange(idx, "idealFor", e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "offer" && (
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5 max-w-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Manage Website Offer Section</h2>
                    <p className="text-xs text-slate-600">
                      Turn on an offer banner to highlight seasonal discounts on the homepage &amp; On-Grid page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSavePricingAndOffer}
                    disabled={savingPricing}
                    className="relative overflow-hidden bg-[#0a1e3b] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-90"
                  >
                    {savingPricing && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-1/2 bg-sky-400/25 btn-progress-sweep"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Save className="w-4 h-4" />
                      <span>{savingPricing ? "Saving..." : "Save Offer"}</span>
                    </span>
                  </button>
                </div>

                {saveNotice && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 handoff-reveal">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{saveNotice}</span>
                  </div>
                )}

                {/* Toggle Squash Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(editableOffer.enabled)}
                  onClick={() => setEditableOffer((prev) => ({ ...prev, enabled: !prev.enabled }))}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/80 transition"
                >
                  <span className="text-sm font-bold text-slate-900">
                    Show Offer Banner Live on Website
                  </span>
                  <span
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 toggle-squash ${
                      editableOffer.enabled ? "bg-emerald-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                        editableOffer.enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </span>
                </button>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Offer Badge</label>
                    <input
                      type="text"
                      placeholder="e.g. Winter Solar Offer"
                      value={editableOffer.badge}
                      onChange={(e) => setEditableOffer((prev) => ({ ...prev, badge: e.target.value }))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Offer Headline</label>
                    <input
                      type="text"
                      placeholder="e.g. Free Site Survey + ₹5,000 Instant Discount on 3 kW"
                      value={editableOffer.title}
                      onChange={(e) => setEditableOffer((prev) => ({ ...prev, title: e.target.value }))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Offer Details</label>
                    <textarea
                      rows={3}
                      placeholder="Describe the offer terms..."
                      value={editableOffer.description}
                      onChange={(e) => setEditableOffer((prev) => ({ ...prev, description: e.target.value }))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Valid Till</label>
                    <input
                      type="text"
                      placeholder="e.g. 31 January 2027"
                      value={editableOffer.validTill}
                      onChange={(e) => setEditableOffer((prev) => ({ ...prev, validTill: e.target.value }))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
