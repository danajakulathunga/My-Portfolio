import { useEffect, useRef } from "react";

function FlowBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isLight = document.documentElement.dataset.theme === "light";
    let isChristmasActive =
      document.documentElement.dataset.christmas === "active";
    let christmasDim = isChristmasActive ? 1 : 0;
    let animationId = null;

    const lines = [
      { ratioY: 0.22, amp: 34, freq: 0.0022, speed: 0.00028, phase: 0.2, width: 1.2 },
      { ratioY: 0.38, amp: 42, freq: 0.0018, speed: -0.00022, phase: 1.7, width: 1.4 },
      { ratioY: 0.54, amp: 30, freq: 0.0026, speed: 0.00032, phase: 3.1, width: 1.1 },
      { ratioY: 0.72, amp: 46, freq: 0.0016, speed: -0.00025, phase: 4.5, width: 1.3 },
      { ratioY: 0.86, amp: 28, freq: 0.0024, speed: 0.0002, phase: 5.4, width: 1.0 },
    ];

    const particles = Array.from({ length: 24 }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.85 + (idx % 4) * 0.55,
      vx: (Math.random() - 0.5) * 0.00009,
      vy: -(0.00008 + Math.random() * 0.00014),
      alpha: 0.28 + (idx % 4) * 0.06,
      warm: idx % 2 === 0,
    }));

    // Cached offscreen textures (rebuilt only on resize or theme change)
    let orbRadius = 300;
    const orb1Canvas = document.createElement("canvas");
    const orb2Canvas = document.createElement("canvas");
    const warmSprite = document.createElement("canvas");
    const coolSprite = document.createElement("canvas");
    let cachedLineGrad = null;

    const buildOrbSprite = (targetCanvas, radius, innerColor, outerColor) => {
      const size = Math.max(2, Math.ceil(radius * 2));
      targetCanvas.width = size;
      targetCanvas.height = size;
      const oCtx = targetCanvas.getContext("2d");
      if (!oCtx) return;
      const grad = oCtx.createRadialGradient(
        radius,
        radius,
        0,
        radius,
        radius,
        radius,
      );
      grad.addColorStop(0, innerColor);
      grad.addColorStop(1, outerColor);
      oCtx.fillStyle = grad;
      oCtx.fillRect(0, 0, size, size);
    };

    const buildParticleSprite = (targetCanvas, rgb) => {
      const size = 64;
      const half = size / 2;
      targetCanvas.width = size;
      targetCanvas.height = size;
      const pCtx = targetCanvas.getContext("2d");
      if (!pCtx) return;
      const grad = pCtx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${rgb}, 1)`);
      grad.addColorStop(0.22, `rgba(${rgb}, 0.72)`);
      grad.addColorStop(0.46, `rgba(${rgb}, 0.34)`);
      grad.addColorStop(0.72, `rgba(${rgb}, 0.1)`);
      grad.addColorStop(0.9, `rgba(${rgb}, 0.02)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      pCtx.fillStyle = grad;
      pCtx.fillRect(0, 0, size, size);
    };

    const rebuildCaches = () => {
      orbRadius = Math.max(width, height) * 0.42;
      buildOrbSprite(
        orb1Canvas,
        orbRadius,
        isLight ? "rgba(249, 115, 22, 0.075)" : "rgba(249, 115, 22, 0.11)",
        "rgba(249, 115, 22, 0)",
      );
      buildOrbSprite(
        orb2Canvas,
        orbRadius * 1.05,
        isLight ? "rgba(37, 99, 235, 0.07)" : "rgba(37, 99, 235, 0.12)",
        "rgba(37, 99, 235, 0)",
      );

      buildParticleSprite(warmSprite, isLight ? "234, 88, 12" : "251, 191, 36");
      buildParticleSprite(coolSprite, isLight ? "29, 78, 216" : "96, 165, 250");

      const lineGrad = ctx.createLinearGradient(0, 0, width, 0);
      if (isLight) {
        lineGrad.addColorStop(0, "rgba(234, 88, 12, 0)");
        lineGrad.addColorStop(0.28, "rgba(234, 88, 12, 0.1)");
        lineGrad.addColorStop(0.55, "rgba(217, 119, 6, 0.09)");
        lineGrad.addColorStop(0.78, "rgba(29, 78, 216, 0.1)");
        lineGrad.addColorStop(1, "rgba(29, 78, 216, 0)");
      } else {
        lineGrad.addColorStop(0, "rgba(249, 115, 22, 0)");
        lineGrad.addColorStop(0.26, "rgba(249, 115, 22, 0.11)");
        lineGrad.addColorStop(0.52, "rgba(251, 191, 36, 0.08)");
        lineGrad.addColorStop(0.76, "rgba(59, 130, 246, 0.12)");
        lineGrad.addColorStop(1, "rgba(37, 99, 235, 0)");
      }
      cachedLineGrad = lineGrad;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildCaches();
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);

      const targetDim = isChristmasActive ? 1 : 0;
      if (reduceMotion) {
        christmasDim = targetDim;
      } else {
        christmasDim += (targetDim - christmasDim) * 0.08;
        if (Math.abs(targetDim - christmasDim) < 0.002) {
          christmasDim = targetDim;
        }
      }
      const circularShapeOpacityScale = 1 - 0.9 * christmasDim;

      // 1. Slow-drifting ambient theme glows (pre-rendered offscreen sprites)
      const orb1X = width * (0.76 + Math.sin(time * 0.00018) * 0.08);
      const orb1Y = height * (0.26 + Math.cos(time * 0.00015) * 0.08);
      const orb2X = width * (0.22 + Math.cos(time * 0.00016) * 0.09);
      const orb2Y = height * (0.74 + Math.sin(time * 0.00014) * 0.08);

      ctx.globalAlpha = circularShapeOpacityScale;
      ctx.drawImage(
        orb1Canvas,
        orb1X - orbRadius,
        orb1Y - orbRadius,
        orbRadius * 2,
        orbRadius * 2,
      );
      const orb2R = orbRadius * 1.05;
      ctx.drawImage(
        orb2Canvas,
        orb2X - orb2R,
        orb2Y - orb2R,
        orb2R * 2,
        orb2R * 2,
      );
      ctx.globalAlpha = 1;

      // 2. Calm silk wave lines in Orange -> Gold -> Royal Blue
      const segments = 18;
      const stepX = width / segments;
      ctx.strokeStyle = cachedLineGrad;
      ctx.lineCap = "round";

      for (let idx = 0; idx < lines.length; idx += 1) {
        const line = lines[idx];
        const baseY = height * line.ratioY;
        const shift = time * line.speed + line.phase;

        ctx.beginPath();
        let prevX = 0;
        let prevY =
          baseY +
          Math.sin(shift) * line.amp +
          Math.cos(-shift * 0.7) * (line.amp * 0.35);
        ctx.moveTo(prevX, prevY);

        for (let i = 1; i <= segments; i += 1) {
          const x = stepX * i;
          const y =
            baseY +
            Math.sin(x * line.freq + shift) * line.amp +
            Math.cos(x * line.freq * 0.55 - shift * 0.7) * (line.amp * 0.35);
          ctx.quadraticCurveTo(prevX, prevY, (prevX + x) * 0.5, (prevY + y) * 0.5);
          prevX = x;
          prevY = y;
        }

        ctx.lineWidth = line.width + (idx % 2) * 0.25;
        ctx.stroke();
      }

      // 3. Soft-blurred Gaussian bokeh micro-particles (cached sprites, zero shadowBlur per frame)
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.02) p.y = 1.02;
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
        }

        const px = p.x * width;
        const py = p.y * height;
        const glowRadius = p.r * 4.4;
        const coreAlpha =
          (isLight
            ? Math.min(0.75, p.alpha * 1.48)
            : Math.min(0.72, p.alpha * 1.35)) * circularShapeOpacityScale;

        ctx.globalAlpha = coreAlpha;
        ctx.drawImage(
          p.warm ? warmSprite : coolSprite,
          px - glowRadius,
          py - glowRadius,
          glowRadius * 2,
          glowRadius * 2,
        );
      }
      ctx.globalAlpha = 1;

      if (!reduceMotion && !document.hidden) {
        animationId = requestAnimationFrame(draw);
      } else {
        animationId = null;
      }
    };

    const observer = new MutationObserver(() => {
      const nextIsLight = document.documentElement.dataset.theme === "light";
      isChristmasActive =
        document.documentElement.dataset.christmas === "active";
      if (nextIsLight !== isLight) {
        isLight = nextIsLight;
        rebuildCaches();
      }
      if (reduceMotion) draw(0);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-christmas"],
    });

    const handleVisibilityChange = () => {
      if (reduceMotion) return;
      if (document.hidden) {
        if (animationId) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      } else if (!animationId) {
        animationId = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (reduceMotion) {
      draw(0);
    } else if (!document.hidden) {
      animationId = requestAnimationFrame(draw);
    }

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="flow-background-canvas"
      aria-hidden="true"
    />
  );
}

export default FlowBackground;
