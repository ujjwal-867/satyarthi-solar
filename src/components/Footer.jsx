import { businessData } from "../data/businessData";
import { Sun, Lock } from "lucide-react";

function Footer({ onOpenAdmin, onNavigate }) {
  const links = [
    { label: "Home", route: "/" },
    { label: "On-Grid Solar", route: "/on-grid" },
    { label: "Off-Grid & Chakki", route: "/off-grid" },
    { label: "Electronics Store", route: "/appliances" },
    { label: "Site Gallery", route: "/gallery" },
    { label: "Certificates", route: "/certificates" }
  ];

  return (
    <footer className="bg-[#0a1e3b] text-white pt-6 pb-16 sm:pb-6 border-t border-[#16325c]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Top Row: Brand + Essential Page Links */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#16325c]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm border border-blue-400/30 shrink-0">
              <Sun className="w-4 h-4 text-sky-300" />
            </div>
            <div>
              <span className="text-sm sm:text-base font-black tracking-tight text-white block">
                SATYARTHI <span className="text-sky-400">SOLAR SOLUTION</span>
              </span>
              <p className="text-[11px] text-slate-300 font-mono">
                UPNEDA: {businessData.vendorCode} • GST: {businessData.gstin}
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
            {links.map((link) => (
              <button
                key={link.route}
                type="button"
                onClick={() => onNavigate && onNavigate(link.route)}
                className="hover:text-sky-300 transition cursor-pointer font-medium"
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Bottom Row: Copyright & Admin */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-300">
          <p>
            © {new Date().getFullYear()} <strong>Satyarthi Solar Solution</strong> • Motiram Adda, Gorakhpur, UP
          </p>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1 text-slate-300 hover:text-sky-300 transition cursor-pointer"
          >
            <Lock className="w-3 h-3" />
            <span>Admin Login</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
