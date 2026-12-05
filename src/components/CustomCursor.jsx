import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "textarea",
  "select",
  '[role="button"]',
  '[role="tab"]',
  ".btn",
  ".action-button",
  ".project-card",
  ".project-video-trigger",
  ".skill-showcase-card",
  ".certification-card",
  ".about-cv-float-btn",
  ".about-tab-btn",
  ".skills-set-tab",
  ".skills-indicator-dash",
  ".hero-stat-card",
  ".hero-social-btn",
  ".filter-toggle",
  ".filter-option",
  ".thumbnail",
].join(", ");

function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) {
      return undefined;
    }

    const ring = ringRef.current;
    const dot = dotRef.current;
    const glow = glowRef.current;

    if (!ring || !dot || !glow) return undefined;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let dotX = -100;
    let dotY = -100;
    let glowX = -100;
    let glowY = -100;
    let isVisible = false;
    let rafId = null;

    const setVisible = (visible) => {
      if (isVisible === visible) return;
      isVisible = visible;
      const opacity = visible ? "1" : "0";
      ring.style.opacity = opacity;
      dot.style.opacity = opacity;
      glow.style.opacity = opacity;
    };

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        ringX = mouseX;
        ringY = mouseY;
        dotX = mouseX;
        dotY = mouseY;
        glowX = mouseX;
        glowY = mouseY;
        setVisible(true);
      }
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const interactive = target.closest(INTERACTIVE_SELECTOR);
      const isMediaZoom = target.closest("img:not(.no-fullpage)");

      if (interactive || isMediaZoom) {
        ring.classList.add("hover");
        dot.classList.add("hover");
        glow.classList.add("hover");
      } else {
        ring.classList.remove("hover");
        dot.classList.remove("hover");
        glow.classList.remove("hover");
      }
    };

    const handleMouseDown = () => {
      ring.classList.add("active");
      dot.classList.add("active");
    };

    const handleMouseUp = () => {
      ring.classList.remove("active");
      dot.classList.remove("active");
    };

    const handleMouseLeave = () => {
      setVisible(false);
      ring.classList.remove("hover", "active");
      dot.classList.remove("hover", "active");
      glow.classList.remove("hover");
    };

    const animate = () => {
      dotX += (mouseX - dotX) * 0.48;
      dotY += (mouseY - dotY) * 0.48;

      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      glowX += (mouseX - glowX) * 0.1;
      glowY += (mouseY - glowY) * 0.1;

      dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;

      rafId = requestAnimationFrame(animate);
    };

    document.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave,
      );
    };
  }, []);

  return (
    <>
      <div ref={glowRef} className="custom-cursor-glow" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor" aria-hidden="true" />
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
    </>
  );
}

export default CustomCursor;
