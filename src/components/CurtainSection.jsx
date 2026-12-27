import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

/**
 * Scroll-linked Section Stacking & Curtain Reveal wrapper.
 * Elevates each section with rounded top edges and a subtle upward glide
 * so it stacks cleanly over the previous section during scroll.
 */
export default function CurtainSection({
  children,
  zIndex = 10,
  bgClass = "bg-white",
  className = ""
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.3"]
  });

  const y = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [28, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [0.985, 1]);

  return (
    <motion.div
      ref={ref}
      style={{ y, scale, zIndex }}
      className={`relative ${bgClass} rounded-t-3xl shadow-[0_-14px_35px_-12px_rgba(10,30,59,0.16)] border-t border-slate-200/80 overflow-x-clip will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
