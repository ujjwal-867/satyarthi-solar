import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

/**
 * Scroll-linked Section Stacking & Curtain Reveal wrapper.
 * Automatically calculates sticky top offset via ResizeObserver so both short
 * and tall sections pin cleanly at their bottom before the next curtain slides over.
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
      const navbarOffset = 64; // 4rem sticky navbar height
      if (elHeight <= vh - navbarOffset) {
        setStickyTop(`${navbarOffset}px`);
      } else {
        setStickyTop(`${vh - elHeight}px`);
      }
    };

    updateStickyTop();
    const ro = new ResizeObserver(updateStickyTop);
    ro.observe(ref.current);
    window.addEventListener("resize", updateStickyTop);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, [sticky]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.25"]
  });

  const y = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [64, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [0.965, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], prefersReducedMotion ? [1, 1, 1] : [0.8, 0.96, 1]);

  return (
    <motion.div
      ref={ref}
      style={{
        y,
        scale,
        opacity,
        zIndex,
        ...(sticky ? { top: stickyTop } : {})
      }}
      className={`${sticky ? "md:sticky" : "relative"} ${bgClass} rounded-t-[2rem] shadow-[0_-22px_50px_-12px_rgba(10,30,59,0.28)] border-t border-slate-200/90 overflow-x-clip will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
