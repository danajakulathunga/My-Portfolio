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

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawAuroraOrb = (cx, cy, radius, innerColor, outerColor) => {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, innerColor);
      grad.addColorStop(1, outerColor);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Slow-drifting ambient theme glows (Burnt Orange & Royal Blue)
      const orb1X = width * (0.76 + Math.sin(time * 0.00018) * 0.08);
      const orb1Y = height * (0.26 + Math.cos(time * 0.00015) * 0.08);
      const orb2X = width * (0.22 + Math.cos(time * 0.00016) * 0.09);
      const orb2Y = height * (0.74 + Math.sin(time * 0.00014) * 0.08);
      const orbRadius = Math.max(width, height) * 0.42;

      drawAuroraOrb(
        orb1X,
        orb1Y,
        orbRadius,
        isLight ? "rgba(249, 115, 22, 0.075)" : "rgba(249, 115, 22, 0.11)",
        "rgba(249, 115, 22, 0)",
      );
      drawAuroraOrb(
        orb2X,
        orb2Y,
        orbRadius * 1.05,
        isLight ? "rgba(37, 99, 235, 0.07)" : "rgba(37, 99, 235, 0.12)",
        "rgba(37, 99, 235, 0)",
      );

      // 2. Calm silk wave lines in Orange -> Gold -> Royal Blue
      const segments = 18;
      lines.forEach((line, idx) => {
        const baseY = height * line.ratioY;
        const shift = time * line.speed + line.phase;

        ctx.beginPath();
        for (let i = 0; i <= segments; i += 1) {
          const x = (width / segments) * i;
          const y =
            baseY +
            Math.sin(x * line.freq + shift) * line.amp +
            Math.cos(x * line.freq * 0.55 - shift * 0.7) * (line.amp * 0.35);
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            const prevX = (width / segments) * (i - 1);
            const prevY =
              baseY +
              Math.sin(prevX * line.freq + shift) * line.amp +
              Math.cos(prevX * line.freq * 0.55 - shift * 0.7) *
                (line.amp * 0.35);
            ctx.quadraticCurveTo(
              prevX,
              prevY,
              (prevX + x) * 0.5,
              (prevY + y) * 0.5,
            );
          }
        }

        const lineGrad = ctx.createLinearGradient(0, baseY, width, baseY);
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

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = line.width + (idx % 2) * 0.25;
        ctx.lineCap = "round";
        ctx.stroke();
      });

      // 3. Soft-blurred Gaussian bokeh micro-particles (zero hard circular edge)
      ctx.save();
      particles.forEach((p) => {
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.02) p.y = 1.02;
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
        }

        const px = p.x * width;
        const py = p.y * height;
        const glowRadius = p.r * 3.6;
        const rgb = isLight
          ? p.warm
            ? "234, 88, 12"
            : "29, 78, 216"
          : p.warm
            ? "251, 191, 36"
            : "96, 165, 250";
        const coreAlpha = isLight
          ? Math.min(0.75, p.alpha * 1.48)
          : Math.min(0.72, p.alpha * 1.35);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, glowRadius);
        grad.addColorStop(0, `rgba(${rgb}, ${coreAlpha})`);
        grad.addColorStop(0.22, `rgba(${rgb}, ${coreAlpha * 0.72})`);
        grad.addColorStop(0.46, `rgba(${rgb}, ${coreAlpha * 0.34})`);
        grad.addColorStop(0.72, `rgba(${rgb}, ${coreAlpha * 0.1})`);
        grad.addColorStop(0.9, `rgba(${rgb}, ${coreAlpha * 0.02})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.shadowColor = `rgba(${rgb}, ${coreAlpha * 0.75})`;
        ctx.shadowBlur = p.r * 3.4;
        ctx.beginPath();
        ctx.arc(px, py, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });
      ctx.restore();

      if (!reduceMotion) {
        animationId = requestAnimationFrame(draw);
      }
    };

    const observer = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
      if (reduceMotion) draw(0);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    resize();
    window.addEventListener("resize", resize);

    if (reduceMotion) {
      draw(0);
    } else {
      animationId = requestAnimationFrame(draw);
    }

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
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
