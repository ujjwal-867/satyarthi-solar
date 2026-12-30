import { useState, useEffect, useRef } from "react";

/**
 * LazySection
 * Defers rendering and mounting of below-the-fold components until:
 * 1. The component is within 450px of the viewport (via IntersectionObserver)
 * 2. An explicit hash/anchor navigation occurs (e.g. clicking "Book Free Survey")
 * 3. The browser is idle (after a 3.5s delay fallback)
 *
 * This dramatically reduces initial JS execution, DOM nodes, and layout
 * calculations on mobile devices, ensuring instant first paint on 3G/4G.
 */
export default function LazySection({
  children,
  minHeight = "360px",
  anchorId,
  className = "",
  forceMount = false
}) {
  const [shouldMount, setShouldMount] = useState(forceMount);
  const containerRef = useRef(null);

  useEffect(() => {
    if (shouldMount) return;

    // Check if current URL hash matches this section's ID
    if (
      anchorId &&
      window.location.hash &&
      window.location.hash.toLowerCase() === `#${anchorId.toLowerCase()}`
    ) {
      setShouldMount(true);
      return;
    }

    // Fallback if IntersectionObserver is unsupported
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setShouldMount(true);
      return;
    }

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    // Pre-mount well ahead of the viewport for zero-jank scrolling
    const rootMargin = isMobile ? "900px 0px" : "1400px 0px";

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      {
        rootMargin,
        threshold: 0.01
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Idle fallback: pre-mount remaining sections in background after 3.5s
    const idleTimer = setTimeout(() => {
      setShouldMount(true);
    }, 3500);

    // Trigger on global mount event (dispatched when clicking nav anchors)
    const handleMountAll = () => setShouldMount(true);
    window.addEventListener("mount-all-sections", handleMountAll, { once: true });

    return () => {
      clearTimeout(idleTimer);
      observer.disconnect();
      window.removeEventListener("mount-all-sections", handleMountAll);
    };
  }, [anchorId, shouldMount]);

  return (
    <div
      ref={containerRef}
      id={!shouldMount ? anchorId : undefined}
      className={className}
      style={!shouldMount ? { minHeight } : undefined}
    >
      {shouldMount ? (
        <div className="handoff-reveal">{children}</div>
      ) : (
        <div
          style={{ minHeight }}
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-center gap-4"
          aria-hidden="true"
        >
          <div className="h-5 w-40 rounded-full skeleton-shimmer" />
          <div className="h-8 w-72 max-w-full rounded-xl skeleton-shimmer" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            <div className="h-32 rounded-2xl skeleton-shimmer" />
            <div className="h-32 rounded-2xl skeleton-shimmer hidden sm:block" />
            <div className="h-32 rounded-2xl skeleton-shimmer hidden sm:block" />
          </div>
        </div>
      )}
    </div>
  );
}
