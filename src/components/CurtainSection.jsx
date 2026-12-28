import { useRef, useState, useEffect } from "react";

/**
 * Pure CSS GPU-composited Section Stacking & Curtain Reveal wrapper.
 * Zero JS scroll listeners for 60/120fps scrolling; measures section height
 * via rAF-throttled ResizeObserver so both short and tall sections pin cleanly.
 */
export default function CurtainSection({
  children,
  zIndex = 10,
  bgClass = "bg-white",
  sticky = true,
  className = ""
}) {
  const ref = useRef(null);
  const [stickyTop, setStickyTop] = useState("4rem");

  useEffect(() => {
    if (!sticky || !ref.current) return;

    let rafId = null;
    const updateStickyTop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!ref.current) return;
        const elHeight = ref.current.offsetHeight;
        const vh = window.innerHeight;
        const navbarOffset = 64;
        const nextTop = elHeight <= vh - navbarOffset ? `${navbarOffset}px` : `${vh - elHeight}px`;
        setStickyTop((prev) => (prev === nextTop ? prev : nextTop));
      });
    };

    updateStickyTop();
    const ro = new ResizeObserver(updateStickyTop);
    ro.observe(ref.current);
    window.addEventListener("resize", updateStickyTop, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, [sticky]);

  return (
    <div
      ref={ref}
      style={{
        zIndex,
        ...(sticky ? { top: stickyTop } : {})
      }}
      className={`${sticky ? "md:sticky" : "relative"} ${bgClass} rounded-t-[2rem] shadow-[0_-8px_22px_-10px_rgba(10,30,59,0.14)] border-t border-slate-200/90 overflow-x-clip gpu-layer ${className}`}
    >
      {children}
    </div>
  );
}
