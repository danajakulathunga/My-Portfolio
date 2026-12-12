import { useEffect, useRef, useState } from "react";

export function useSectionAnimation(options = {}) {
  const {
    initialVisible = false,
    threshold = 0.25,
    rootMargin = "0px 0px -10% 0px",
  } = options;
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(initialVisible);

  useEffect(() => {
    if (isVisible) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const reveal = () => {
      setIsVisible(true);
    };

    const checkInViewport = () => {
      const rect = node.getBoundingClientRect();
      const viewportH =
        window.innerHeight || document.documentElement.clientHeight || 800;
      // Reveal if visible, partially scrolled into view, or already scrolled past
      if (rect.top <= viewportH + 120) {
        reveal();
        return true;
      }
      return false;
    };

    if (checkInViewport()) {
      return undefined;
    }

    const isMobile = window.matchMedia("(max-width: 960px)").matches;
    const isTallSection = node.offsetHeight > window.innerHeight * 0.75;
    const effectiveThreshold =
      isMobile || isTallSection ? 0.01 : Math.min(threshold, 0.08);
    const effectiveRootMargin = isMobile ? "0px 0px 140px 0px" : rootMargin;

    let observer = null;
    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            reveal();
            observer?.disconnect();
          }
        },
        { threshold: effectiveThreshold, rootMargin: effectiveRootMargin },
      );
      observer.observe(node);
    }

    const onScrollOrResize = () => {
      if (checkInViewport()) {
        observer?.disconnect();
        window.removeEventListener("scroll", onScrollOrResize);
        window.removeEventListener("resize", onScrollOrResize);
      }
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    // Safety fallback so no section can remain hidden if observer/scroll misses
    const fallbackTimer = window.setTimeout(reveal, 1800);

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.clearTimeout(fallbackTimer);
    };
  }, [isVisible, threshold, rootMargin]);

  const animateClass = `animate-section${isVisible ? " in-view" : ""}`;

  return { ref, isVisible, animateClass };
}
