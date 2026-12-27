import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

/**
 * GPU-composited Section Stacking & Curtain Reveal wrapper.
 * Animates only translateY (no scale/opacity repaints) for 60/120fps scrolling,
 * and measures section height so both short and tall sections pin cleanly.
 */
export default function CurtainSection({
  children,
  zIndex = 10,
  bgClass = "bg-white",
  sticky = true,
  className = ""
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [stickyTop, setStickyTop] = useState("4rem");

  useEffect(() => {
    if (!sticky || !ref.current) return;

    const updateStickyTop = () => {
      if (!ref.current) return;
      const elHeight = ref.current.offsetHeight;
      const vh = window.innerHeight;
      const navbarOffset = 64;
      setStickyTop(elHeight <= vh - navbarOffset ? `${navbarOffset}px` : `${vh - elHeight}px`);
    };

    updateStickyTop();
    const ro = new ResizeObserver(updateStickyTop);
    ro.observe(ref.current);
    window.addEventListener("resize", updateStickyTop, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, [sticky]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.35"]
  });

  const y = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [48, 0]);

  return (
    <motion.div
      ref={ref}
      style={{
        y,
        zIndex,
        ...(sticky ? { top: stickyTop } : {})
      }}
      className={`${sticky ? "md:sticky" : "relative"} ${bgClass} rounded-t-[2rem] shadow-[0_-16px_38px_-12px_rgba(10,30,59,0.22)] border-t border-slate-200/90 overflow-x-clip will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
