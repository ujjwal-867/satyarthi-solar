import { useState, useEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight, MapPin, ZoomIn, Camera } from "lucide-react";

const GALLERY_ITEMS = [
  {
    id: "saketpuri",
    title: "Elevated Rooftop Pergola",
    location: "Saketpuri Colony, Rajendra Nagar",
    image: "/images/projects/team-saketpuri-pergola.webp",
    badge: "On-Grid Pergola"
  },
  {
    id: "railvihar",
    title: "High-Rise Rooftop Solar",
    location: "Railvihar Ph-2, Gorakhpur",
    image: "/images/projects/elevated-solar-railvihar.webp",
    badge: "GI Structure"
  },
  {
    id: "fertilizer",
    title: "Grouted Pillar Solar Array",
    location: "Fertilizer Colony, Gorakhpur",
    image: "/images/projects/fertilizer-colony-completed-array.webp",
    badge: "Storm-Proof"
  },
  {
    id: "rajendranagar",
    title: "Dual-Tier Elevated Structure",
    location: "Rajendra Nagar, Gorakhpur",
    image: "/images/projects/elevated-pergola-rajendranagar.webp",
    badge: "Heavy GI"
  },
  {
    id: "purdilpur",
    title: "Residential Rooftop Plant",
    location: "Purdilpur, Gorakhpur",
    image: "/images/projects/purdilpur-pillar-array.webp",
    badge: "Net Metered"
  },
  {
    id: "monoperc",
    title: "Mono PERC Solar Array",
    location: "Gorakhpur & Purvanchal",
    image: "/images/projects/mono-perc-array-closeup.webp",
    badge: "Tier-1 Panels"
  }
];

export function BentoGallery() {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const gridRef = useRef(null);

  const currentItem = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  // Subtle GPU-only scroll velocity tilt on desktop (resets to 0deg when idle)
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let lastY = window.scrollY;
    let rafId = null;
    let resetTimer = null;

    const applyTilt = (deg) => {
      if (gridRef.current) {
        gridRef.current.style.transform = deg === 0 ? "perspective(1000px) rotateX(0deg)" : `perspective(1000px) rotateX(${deg}deg)`;
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const dy = window.scrollY - lastY;
        lastY = window.scrollY;
        const clamped = Math.max(-1.6, Math.min(1.6, dy * 0.04));
        applyTilt(Number(clamped.toFixed(2)));
        rafId = null;

        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => applyTilt(0), 140);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resetTimer) clearTimeout(resetTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length);
      if (e.key === "ArrowLeft") setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex]);

  return (
    <section id="gallery" className="py-6 sm:py-8 bg-white text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-900 border border-blue-200 rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider">
              <Camera className="w-3.5 h-3.5 text-blue-600" />
              <span>Real Rooftop Installations</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              Real Works &amp; Site Gallery
            </h2>
          </div>
          <p className="text-xs text-slate-600 font-hindi font-semibold">
            गोरखपुर व पूर्वांचल की वास्तविक सोलर स्थापना फोटो
          </p>
        </div>

        {/* Compact 1-Page Grid (Fits comfortably inside a single viewport) */}
        <div
          ref={gridRef}
          className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-4 transition-transform duration-200 ease-out will-change-transform"
        >
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-blue-400 shadow-xs transition text-left cursor-pointer"
            >
              <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-slate-100">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2 left-2 bg-[#0a1e3b]/85 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {item.badge}
                </span>
                <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-white/90 text-slate-900 flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="p-2.5 sm:p-3">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {item.title}
                </h3>
                <p className="text-[11px] text-slate-600 flex items-center gap-1 truncate mt-0.5">
                  <MapPin className="w-3 h-3 text-blue-600 shrink-0" />
                  <span className="truncate">{item.location}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {currentItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
              <div>
                <h3 className="text-base font-black text-slate-900">{currentItem.title}</h3>
                <p className="text-xs text-slate-600">{currentItem.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-slate-900 flex items-center justify-center max-h-[70vh]">
              <img
                src={currentItem.image}
                alt={currentItem.title}
                className="w-full h-auto max-h-[70vh] object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/80 text-white hover:bg-blue-600 flex items-center justify-center cursor-pointer"
                aria-label="Previous"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/80 text-white hover:bg-blue-600 flex items-center justify-center cursor-pointer"
                aria-label="Next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default BentoGallery;
