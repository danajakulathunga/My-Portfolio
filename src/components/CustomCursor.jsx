import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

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
  ".viewer-video-player",
  ".viewer-video-play-badge",
  ".viewer-video-controls button",
  ".video-control-btn",
  ".video-progress-container",
  ".video-volume-slider",
  ".video-no-audio-badge",
  ".video-popover-option",
  ".video-popover-scrollbar-track",
  ".video-popover-scrollbar-thumb",
  ".thumbnail-scrollbar-track",
  ".thumbnail-scrollbar-thumb",
  ".viewer-video-retry-btn",
].join(", ");

function CustomCursor() {
  const swordRef = useRef(null);
  const glowRef = useRef(null);
  const canvasRef = useRef(null);
  const lastPointerRef = useRef({ x: -100, y: -100, visible: false });
  const [portalContainer, setPortalContainer] = useState(() =>
    typeof document !== "undefined" ? document.body : null,
  );

  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    let activeFsHost = null;
    const syncFullscreenHost = () => {
      const fsEl =
        document.fullscreenElement || document.webkitFullscreenElement || null;
      const canHostCursor =
        fsEl instanceof HTMLElement &&
        fsEl.tagName !== "VIDEO" &&
        fsEl.tagName !== "IFRAME";

      if (activeFsHost && activeFsHost !== fsEl) {
        delete activeFsHost.dataset.swordCursor;
        activeFsHost = null;
      }

      if (canHostCursor) {
        fsEl.dataset.swordCursor = "true";
        activeFsHost = fsEl;
        setPortalContainer(fsEl);
      } else {
        setPortalContainer(document.body);
      }
    };

    syncFullscreenHost();
    document.addEventListener("fullscreenchange", syncFullscreenHost);
    document.addEventListener("webkitfullscreenchange", syncFullscreenHost);

    return () => {
      if (activeFsHost) {
        delete activeFsHost.dataset.swordCursor;
      }
      document.removeEventListener("fullscreenchange", syncFullscreenHost);
      document.removeEventListener("webkitfullscreenchange", syncFullscreenHost);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) {
      return undefined;
    }

    const sword = swordRef.current;
    const glow = glowRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d") : null;

    if (!sword || !glow) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let mouseX = lastPointerRef.current.x;
    let mouseY = lastPointerRef.current.y;
    let swordX = mouseX;
    let swordY = mouseY;
    let glowX = mouseX;
    let glowY = mouseY;
    let prevX = mouseX;
    let prevY = mouseY;
    let isVisible = false;
    let rafId = null;
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let isLight = document.documentElement.dataset.theme === "light";

    const trailPoints = [];
    const airWisps = [];

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = viewW * dpr;
      canvas.height = viewH * dpr;
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const themeObserver = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("fullscreenchange", resizeCanvas);
    document.addEventListener("webkitfullscreenchange", resizeCanvas);

    const setVisible = (visible) => {
      lastPointerRef.current.visible = visible;
      if (isVisible === visible) return;
      isVisible = visible;
      const opacity = visible ? "1" : "0";
      sword.style.opacity = opacity;
      glow.style.opacity = opacity;
    };

    if (lastPointerRef.current.visible && mouseX >= 0 && mouseY >= 0) {
      sword.style.transform = `translate3d(${swordX}px, ${swordY}px, 0)`;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;
      setVisible(true);
    }

    const spawnWisps = (x, y, dx, dy, speed, count) => {
      if (prefersReducedMotion) return;
      const angle = Math.atan2(dy, dx);
      for (let i = 0; i < count; i += 1) {
        const spread = (Math.random() - 0.5) * 0.9;
        const wispAngle = angle + Math.PI + spread;
        const wispSpeed = 0.6 + Math.random() * Math.min(speed * 0.12, 2.8);
        airWisps.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(wispAngle) * wispSpeed,
          vy: Math.sin(wispAngle) * wispSpeed,
          len: 7 + Math.random() * 11,
          angle: wispAngle,
          life: 1,
          decay: 0.045 + Math.random() * 0.03,
          warm: Math.random() > 0.42,
        });
      }
      if (airWisps.length > 36) {
        airWisps.splice(0, airWisps.length - 36);
      }
    };

    const scheduleAnimate = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      lastPointerRef.current.x = mouseX;
      lastPointerRef.current.y = mouseY;
      if (!isVisible) {
        swordX = mouseX;
        swordY = mouseY;
        glowX = mouseX;
        glowY = mouseY;
        prevX = mouseX;
        prevY = mouseY;
        setVisible(true);
      }
      scheduleAnimate();
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const interactive = target.closest(INTERACTIVE_SELECTOR);
      const isMediaZoom = target.closest("img:not(.no-fullpage)");

      if (interactive || isMediaZoom) {
        sword.classList.add("hover");
        glow.classList.add("hover");
      } else {
        sword.classList.remove("hover");
        glow.classList.remove("hover");
      }
    };

    const handleMouseDown = () => {
      sword.classList.add("active");
      glow.classList.add("active");
      if (!prefersReducedMotion && isVisible) {
        for (let i = 0; i < 7; i += 1) {
          const angle = -Math.PI * 0.75 + (i - 3) * 0.35;
          airWisps.push({
            x: swordX + 4,
            y: swordY + 4,
            vx: Math.cos(angle) * (1.8 + Math.random() * 2.2),
            vy: Math.sin(angle) * (1.8 + Math.random() * 2.2),
            len: 10 + Math.random() * 10,
            angle,
            life: 1,
            decay: 0.055,
            warm: i % 2 === 0,
          });
        }
        scheduleAnimate();
      }
    };

    const handleMouseUp = () => {
      sword.classList.remove("active");
      glow.classList.remove("active");
    };

    const handleMouseLeave = () => {
      setVisible(false);
      sword.classList.remove("hover", "active");
      glow.classList.remove("hover", "active");
      trailPoints.length = 0;
      airWisps.length = 0;
      if (ctx) {
        ctx.clearRect(0, 0, viewW, viewH);
      }
    };

    const drawAirTrail = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, viewW, viewH);
      if (prefersReducedMotion) return;
      if (trailPoints.length <= 1 && airWisps.length === 0) return;

      // Draw tapered aerodynamic wind ribbon along sword blade path
      if (trailPoints.length > 1) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (let i = 1; i < trailPoints.length; i += 1) {
          const p0 = trailPoints[i - 1];
          const p1 = trailPoints[i];
          const ratio = i / (trailPoints.length - 1);
          const alpha = Math.min(p0.life, p1.life) * ratio;
          if (alpha <= 0.01) continue;

          const speedBoost = Math.min(p1.speed / 24, 1.35);

          // 1. Outer cool royal-blue air wake
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = isLight
            ? `rgba(37, 99, 235, ${alpha * 0.24})`
            : `rgba(59, 130, 246, ${alpha * 0.28})`;
          ctx.lineWidth = (2 + ratio * 10) * (0.75 + speedBoost * 0.45);
          ctx.stroke();

          // 2. Mid warm burnt-orange / gold wind stream
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = isLight
            ? `rgba(234, 88, 12, ${alpha * 0.42})`
            : `rgba(249, 115, 22, ${alpha * 0.48})`;
          ctx.lineWidth = (1.2 + ratio * 4.5) * (0.75 + speedBoost * 0.35);
          ctx.stroke();

          // 3. Crisp inner air-cut core
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = isLight
            ? `rgba(251, 191, 36, ${alpha * 0.65})`
            : `rgba(255, 247, 237, ${alpha * 0.72})`;
          ctx.lineWidth = Math.max(0.8, ratio * 2);
          ctx.stroke();
        }
      }

      // Draw aerodynamic wind-slip wisps peeling off the blade
      for (let i = airWisps.length - 1; i >= 0; i -= 1) {
        const w = airWisps[i];
        w.x += w.vx;
        w.y += w.vy;
        w.vx *= 0.94;
        w.vy *= 0.94;
        w.life -= w.decay;

        if (w.life <= 0) {
          airWisps.splice(i, 1);
          continue;
        }

        const endX = w.x + Math.cos(w.angle) * w.len * w.life;
        const endY = w.y + Math.sin(w.angle) * w.len * w.life;

        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(endX, endY);
        ctx.lineWidth = 1.6 * w.life;
        ctx.lineCap = "round";
        if (w.warm) {
          ctx.strokeStyle = isLight
            ? `rgba(234, 88, 12, ${w.life * 0.55})`
            : `rgba(251, 191, 36, ${w.life * 0.65})`;
        } else {
          ctx.strokeStyle = isLight
            ? `rgba(37, 99, 235, ${w.life * 0.45})`
            : `rgba(96, 165, 250, ${w.life * 0.55})`;
        }
        ctx.stroke();
      }
    };

    const animate = () => {
      rafId = null;

      // 1:1 instant sword hotspot tracking (zero input lag)
      swordX = mouseX;
      swordY = mouseY;

      glowX += (mouseX - glowX) * 0.24;
      glowY += (mouseY - glowY) * 0.24;

      sword.style.transform = `translate3d(${swordX}px, ${swordY}px, 0)`;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;

      if (isVisible && !prefersReducedMotion) {
        const dx = swordX - prevX;
        const dy = swordY - prevY;
        const speed = Math.hypot(dx, dy);

        if (speed > 1.2) {
          // Anchor trail slightly along the blade edge (7, 7) from tip
          trailPoints.push({
            x: swordX + 6,
            y: swordY + 6,
            speed,
            life: 1,
          });
          if (trailPoints.length > 20) {
            trailPoints.shift();
          }
          if (speed > 6) {
            spawnWisps(swordX + 7, swordY + 7, dx, dy, speed, speed > 18 ? 2 : 1);
          }
        }

        prevX = swordX;
        prevY = swordY;

        for (let i = trailPoints.length - 1; i >= 0; i -= 1) {
          trailPoints[i].life -= 0.065;
          if (trailPoints[i].life <= 0) {
            trailPoints.splice(i, 1);
          }
        }
      }

      drawAirTrail();

      const glowSettled =
        Math.abs(mouseX - glowX) < 0.25 && Math.abs(mouseY - glowY) < 0.25;
      const hasActiveTrails = trailPoints.length > 0 || airWisps.length > 0;

      if (!glowSettled || hasActiveTrails) {
        rafId = requestAnimationFrame(animate);
      }
    };

    document.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("fullscreenchange", resizeCanvas);
      document.removeEventListener("webkitfullscreenchange", resizeCanvas);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave,
      );
    };
  }, [portalContainer]);

  if (!portalContainer) return null;

  return createPortal(
    <>
      <canvas
        ref={canvasRef}
        className="custom-sword-air-canvas"
        aria-hidden="true"
      />
      <div ref={glowRef} className="custom-cursor-glow" aria-hidden="true" />
      <div ref={swordRef} className="custom-sword-cursor" aria-hidden="true">
        <svg
          className="custom-sword-svg"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="swordBladeGrad"
              x1="2"
              y1="2"
              x2="23"
              y2="23"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="42%" stopColor="#dbeafe" />
              <stop offset="78%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1e40af" />
            </linearGradient>
            <linearGradient
              id="swordCoreGrad"
              x1="4"
              y1="4"
              x2="20"
              y2="20"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
            <linearGradient
              id="swordGuardGrad"
              x1="13"
              y1="26"
              x2="26"
              y2="13"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>

          {/* Tapered Double-Edged Blade (tip anchored at 2,2) */}
          <path
            d="M2 2L10.8 6.4L21.5 17.1L17.1 21.5L6.4 10.8L2 2Z"
            fill="url(#swordBladeGrad)"
            stroke="#f8fafc"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />

          {/* Glowing Spine Energy Vein */}
          <path
            d="M4.2 4.2L19 19"
            stroke="url(#swordCoreGrad)"
            strokeWidth="1.55"
            strokeLinecap="round"
          />

          {/* Winged Crossguard */}
          <path
            d="M12.5 24.5L15.2 21.8L21.8 15.2L24.5 12.5L26.3 14.3L23.1 17.5L17.5 23.1L14.3 26.3L12.5 24.5Z"
            fill="url(#swordGuardGrad)"
            stroke="#fff7ed"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />

          {/* Midnight Navy Hilt Grip */}
          <path
            d="M21 23.2L23.2 21L30 27.8L27.8 30L21 23.2Z"
            fill="#0f172a"
            stroke="#3b82f6"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />

          {/* Gold Pommel Jewel */}
          <circle
            cx="30.2"
            cy="30.2"
            r="2.4"
            fill="#fbbf24"
            stroke="#f97316"
            strokeWidth="0.9"
          />
        </svg>
      </div>
    </>,
    portalContainer,
  );
}

export default CustomCursor;
