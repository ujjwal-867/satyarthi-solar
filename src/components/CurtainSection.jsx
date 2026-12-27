import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

/**
 * Scroll-linked Section Stacking & Curtain Reveal wrapper.
 * Each section rises one-by-one over the previous section like a curtain
 * with rounded top edges and deep elevation shadow.
 */
export default function CurtainSection({
  children,
  zIndex = 10,
  bgClass = "bg-white",
  sticky = false,
  className = ""
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.25"]
  });

  const y = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [72, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [0.96, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], prefersReducedMotion ? [1, 1, 1] : [0.75, 0.95, 1]);

  return (
    <motion.div
      ref={ref}
      style={{ y, scale, opacity, zIndex }}
      className={`${sticky ? "md:sticky md:top-16" : "relative"} ${bgClass} rounded-t-[2rem] shadow-[0_-22px_50px_-12px_rgba(10,30,59,0.28)] border-t border-slate-200/90 overflow-x-clip will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
