import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import "../styles/christmas-overlay.css";

const HOLIDAY_GREETINGS = [
  {
    title: "Season's Greetings!",
    message: "Wishing you warmth, joy & bright innovations this Christmas.",
  },
  {
    title: "Happy Holidays!",
    message: "May this festive season sparkle with creativity and success.",
  },
  {
    title: "Merry Christmas!",
    message: "Tip: Hold left-click on Santa's sleigh to steer it anywhere!",
  },
  {
    title: "Warm Holiday Wishes!",
    message: "Peace, happiness, and inspired building ahead.",
  },
];

const GIFT_PALETTES = [
  { box: "#dc2626", ribbon: "#fbbf24" },
  { box: "#2563eb", ribbon: "#fbbf24" },
  { box: "#f97316", ribbon: "#ffffff" },
  { box: "#0f766e", ribbon: "#fde68a" },
];

const FLIGHT_PATTERNS = [
  { dir: 1, startY: 0.12, endY: 0.28, arcAmp: 26, waves: 1.5 },
  { dir: -1, startY: 0.28, endY: 0.16, arcAmp: -32, waves: 1.25 },
  { dir: 1, startY: 0.44, endY: 0.19, arcAmp: 26, waves: 1.45 },
  { dir: -1, startY: 0.17, endY: 0.45, arcAmp: 30, waves: 1.6 },
  { dir: 1, startY: 0.55, endY: 0.44, arcAmp: -24, waves: 1.8 },
  { dir: -1, startY: 0.36, endY: 0.29, arcAmp: 30, waves: 1.7 },
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function buildSnowGlowSprite(targetCanvas, isLight) {
  const size = 48;
  const half = size / 2;
  targetCanvas.width = size;
  targetCanvas.height = size;
  const sCtx = targetCanvas.getContext("2d");
  if (!sCtx) return;

  const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
  if (isLight) {
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(224, 242, 254, 0.95)");
    grad.addColorStop(0.54, "rgba(147, 197, 253, 0.48)");
    grad.addColorStop(0.8, "rgba(59, 130, 246, 0.14)");
    grad.addColorStop(1, "rgba(59, 130, 246, 0)");
  } else {
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.32, "rgba(241, 245, 249, 0.85)");
    grad.addColorStop(0.62, "rgba(191, 219, 254, 0.34)");
    grad.addColorStop(1, "rgba(191, 219, 254, 0)");
  }
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, size, size);
}

function buildCrystalSprite(targetCanvas, isLight) {
  const size = 40;
  const half = size / 2;
  targetCanvas.width = size;
  targetCanvas.height = size;
  const cCtx = targetCanvas.getContext("2d");
  if (!cCtx) return;

  cCtx.translate(half, half);
  cCtx.lineCap = "round";
  cCtx.lineJoin = "round";

  if (isLight) {
    cCtx.shadowColor = "rgba(37, 99, 235, 0.38)";
    cCtx.shadowBlur = 4;
    cCtx.strokeStyle = "rgba(219, 234, 254, 0.98)";
  } else {
    cCtx.shadowColor = "rgba(191, 219, 254, 0.7)";
    cCtx.shadowBlur = 5;
    cCtx.strokeStyle = "rgba(248, 250, 252, 0.95)";
  }

  const armLen = 13.5;
  for (let i = 0; i < 6; i += 1) {
    cCtx.save();
    cCtx.rotate((i * Math.PI) / 3);

    cCtx.lineWidth = 1.6;
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(0, -armLen);
    cCtx.stroke();

    cCtx.lineWidth = 1.2;
    cCtx.beginPath();
    cCtx.moveTo(0, -armLen * 0.45);
    cCtx.lineTo(-3.4, -armLen * 0.65);
    cCtx.moveTo(0, -armLen * 0.45);
    cCtx.lineTo(3.4, -armLen * 0.65);

    cCtx.moveTo(0, -armLen * 0.74);
    cCtx.lineTo(-2.5, -armLen * 0.9);
    cCtx.moveTo(0, -armLen * 0.74);
    cCtx.lineTo(2.5, -armLen * 0.9);
    cCtx.stroke();
    cCtx.restore();
  }

  cCtx.beginPath();
  cCtx.arc(0, 0, 2, 0, Math.PI * 2);
  cCtx.fillStyle = isLight ? "#93c5fd" : "#ffffff";
  cCtx.fill();
}

function drawReindeer(
  ctx,
  x,
  y,
  deerScale,
  gallopPhase,
  phaseOffset,
  isRudolph,
  isLight,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(deerScale, deerScale);

  const bob = Math.sin(gallopPhase * 2 + phaseOffset) * 1.4;
  ctx.translate(0, bob);

  const strideA = Math.sin(gallopPhase + phaseOffset);
  const strideB = Math.cos(gallopPhase + phaseOffset);

  const drawLeg = (hipX, hipY, angle, color, width) => {
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const kneeX = Math.sin(angle * 0.4) * 3;
    const kneeY = 8.5;
    const hoofX = kneeX - Math.max(0, angle) * 4.5 - 1.5;
    const hoofY = 17;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(hoofX, hoofY);
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(hoofX, hoofY, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Back legs (darker silhouette depth)
  drawLeg(-12, 2, -0.45 + strideB * 0.55, "#6b2f0b", 2.4);
  drawLeg(9, 1, 0.35 + strideA * 0.55, "#6b2f0b", 2.3);

  // Perky tail
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.ellipse(-18.5, -3.5, 3.2, 2, -0.45, 0, Math.PI * 2);
  ctx.fill();

  // Body
  const bodyGrad = ctx.createLinearGradient(-18, -8, 16, 6);
  bodyGrad.addColorStop(0, "#7c2d12");
  bodyGrad.addColorStop(0.55, "#9a3412");
  bodyGrad.addColorStop(1, "#b45309");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-17, -2);
  ctx.bezierCurveTo(-15, -9, 6, -9, 14, -4);
  ctx.bezierCurveTo(16, 1, 10, 6, -2, 5.5);
  ctx.bezierCurveTo(-12, 5.5, -18, 3, -17, -2);
  ctx.closePath();
  ctx.fill();

  // Warm cream underbelly highlight
  ctx.fillStyle = "rgba(254, 243, 199, 0.38)";
  ctx.beginPath();
  ctx.ellipse(-1, 3.6, 8.5, 1.8, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Front-facing foreground legs
  drawLeg(-10, 2, -0.2 + strideA * 0.62, "#9a3412", 2.6);
  drawLeg(11, 1, 0.55 + strideB * 0.62, "#b45309", 2.5);

  // Neck & Head
  const headTilt = Math.sin(gallopPhase * 2 + phaseOffset) * 0.05;
  ctx.save();
  ctx.translate(11, -3);
  ctx.rotate(headTilt);

  ctx.fillStyle = "#9a3412";
  ctx.beginPath();
  ctx.moveTo(-4, 2);
  ctx.quadraticCurveTo(3, -7, 8, -14);
  ctx.lineTo(13.5, -12);
  ctx.quadraticCurveTo(9, -3, 3, 4);
  ctx.closePath();
  ctx.fill();

  // Festive crimson collar + golden jingle bell
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(1.5, -5.5);
  ctx.lineTo(8.5, -2.5);
  ctx.stroke();

  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(8.8, -1.2, 2, 0, Math.PI * 2);
  ctx.fill();

  // Head & Snout
  ctx.fillStyle = "#b45309";
  ctx.beginPath();
  ctx.ellipse(12.5, -13.5, 6.2, 3.8, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Ear
  ctx.fillStyle = "#7c2d12";
  ctx.beginPath();
  ctx.ellipse(7.2, -16.2, 3.2, 1.4, -0.55, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(13.2, -14.3, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Branching Antlers
  ctx.strokeStyle = isLight ? "#92400e" : "#fde68a";
  ctx.lineWidth = 1.45;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8.5, -16.5);
  ctx.quadraticCurveTo(8, -24, 13.5, -29);
  ctx.moveTo(9.8, -22.2);
  ctx.lineTo(5.8, -25.8);
  ctx.moveTo(11.4, -25.2);
  ctx.lineTo(15.2, -26.5);
  ctx.moveTo(10.5, -16.2);
  ctx.quadraticCurveTo(12, -23, 17, -27.5);
  ctx.stroke();

  // Nose (Rudolph glowing orange-red or classic dark brown)
  if (isRudolph) {
    ctx.save();
    const pulse = 0.85 + Math.sin(gallopPhase * 3.5) * 0.15;
    const glow = ctx.createRadialGradient(18.5, -12.6, 0, 18.5, -12.6, 11 * pulse);
    glow.addColorStop(0, "rgba(239, 68, 68, 0.95)");
    glow.addColorStop(0.45, "rgba(249, 115, 22, 0.45)");
    glow.addColorStop(1, "rgba(249, 115, 22, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(18.5, -12.6, 11 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(18.5, -12.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fecaca";
    ctx.beginPath();
    ctx.arc(18.1, -13.1, 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = "#451a03";
    ctx.beginPath();
    ctx.arc(18.2, -12.6, 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

function drawGiftBox(ctx, gift) {
  ctx.save();
  ctx.globalAlpha = clamp(gift.life, 0, 1);
  ctx.translate(gift.x, gift.y);
  ctx.rotate(gift.rot);

  const half = gift.size * 0.5;
  ctx.fillStyle = "rgba(2, 6, 23, 0.22)";
  ctx.fillRect(-half + 1.5, -half + 2, gift.size, gift.size);

  ctx.fillStyle = gift.boxColor;
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(-half, -half, gift.size, gift.size, 2.5);
    ctx.fill();
  } else {
    ctx.fillRect(-half, -half, gift.size, gift.size);
  }

  const ribbonW = Math.max(2, gift.size * 0.2);
  ctx.fillStyle = gift.ribbonColor;
  ctx.fillRect(-ribbonW * 0.5, -half, ribbonW, gift.size);
  ctx.fillRect(-half, -ribbonW * 0.5, gift.size, ribbonW);

  // Cute ribbon bow on top
  ctx.strokeStyle = gift.ribbonColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-3, -half - 2, 3, 1.8, -0.45, 0, Math.PI * 2);
  ctx.ellipse(3, -half - 2, 3, 1.8, 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawSantaSleigh(
  ctx,
  scale,
  animPhase,
  isLight,
  isHovered = false,
  isDragging = false,
) {
  ctx.save();
  ctx.scale(scale, scale);

  // Original soft shadow/glow halo on hover/drag (and desktop idle), without solid shapes or mobile scroll overhead
  if (isDragging || isHovered) {
    ctx.shadowColor = isLight
      ? "rgba(234, 88, 12, 0.52)"
      : "rgba(251, 191, 36, 0.58)";
    ctx.shadowBlur = isDragging ? 22 : 16;
    ctx.shadowOffsetY = 2;
  } else if (typeof window !== "undefined" && window.innerWidth > 768) {
    ctx.shadowColor = isLight
      ? "rgba(15, 23, 42, 0.24)"
      : "rgba(251, 191, 36, 0.22)";
    ctx.shadowBlur = isLight ? 10 : 14;
    ctx.shadowOffsetY = isLight ? 4 : 2;
  }

  const sleighBob = Math.sin(animPhase * 1.8) * 1.8;

  // --- Reindeer Team (drawn back-to-front) ---
  const deerConfigs = [
    { x: 26, y: -11, scale: 0.86, offset: 2.1, rudolph: false },
    { x: 70, y: 6, scale: 0.93, offset: 1.05, rudolph: false },
    { x: 118, y: -3, scale: 1.0, offset: 0, rudolph: true },
  ];

  // Golden Reins connecting Santa's hand to each reindeer
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = isLight
    ? "rgba(217, 119, 6, 0.88)"
    : "rgba(251, 191, 36, 0.85)";
  ctx.lineWidth = 1.35;
  const handX = -56;
  const handY = -17 + sleighBob;

  deerConfigs.forEach((d, idx) => {
    const bridleX = d.x + 22 * d.scale;
    const bridleY = d.y - 13 * d.scale;
    const sag = 8 + idx * 2 + Math.sin(animPhase * 2 + idx) * 2;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.quadraticCurveTo((handX + bridleX) * 0.5, (handY + bridleY) * 0.5 + sag, bridleX, bridleY);
    ctx.stroke();
  });
  ctx.restore();

  deerConfigs.forEach((d) => {
    drawReindeer(ctx, d.x, d.y, d.scale, animPhase * 2.4, d.offset, d.rudolph, isLight);
  });

  // --- Sleigh & Santa ---
  ctx.save();
  ctx.translate(0, sleighBob);

  // Gift Sack & Wrapped Presents in back of sleigh
  ctx.fillStyle = "#b45309";
  ctx.beginPath();
  ctx.ellipse(-108, -14, 15, 13, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Blue present (matches portfolio royal blue)
  ctx.save();
  ctx.translate(-112, -23);
  ctx.rotate(-0.22);
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(-6, -6, 12, 11);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(-1.2, -6, 2.4, 11);
  ctx.fillRect(-6, -1.2, 12, 2.4);
  ctx.restore();

  // Orange-gold present (matches portfolio burnt orange)
  ctx.save();
  ctx.translate(-99, -24);
  ctx.rotate(0.18);
  ctx.fillStyle = "#f97316";
  ctx.fillRect(-5, -5, 10, 10);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-1, -5, 2, 10);
  ctx.fillRect(-5, -1, 10, 2);
  ctx.restore();

  // Santa Claus seated in sleigh
  ctx.save();
  // Coat / Torso
  const coatGrad = ctx.createLinearGradient(-92, -28, -68, -4);
  coatGrad.addColorStop(0, "#ef4444");
  coatGrad.addColorStop(1, "#b91c1c");
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.ellipse(-80, -14, 11.5, 13, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Black belt & Gold buckle
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-90, -13, 20, 3.2);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(-79, -13.5, 4.5, 4.2);

  // Extended arm holding reins
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 5.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-76, -19);
  ctx.quadraticCurveTo(-66, -20, -57, -17);
  ctx.stroke();

  // White cuff & dark glove
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-60, -18, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(-56, -17, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = "#fed7aa";
  ctx.beginPath();
  ctx.arc(-77, -30, 6.8, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheek & eye
  ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
  ctx.beginPath();
  ctx.arc(-74.2, -28.8, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(-73.6, -31.2, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy White Beard (flowing gently back)
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.moveTo(-71, -28);
  ctx.quadraticCurveTo(-69, -20, -78, -18);
  ctx.quadraticCurveTo(-86, -19, -86, -25);
  ctx.quadraticCurveTo(-83, -29, -76, -27);
  ctx.closePath();
  ctx.fill();

  // Santa Hat + Fur Trim + Bobbing Pom-pom
  const hatWave = Math.sin(animPhase * 2.5) * 1.8;
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(-84, -33);
  ctx.quadraticCurveTo(-82, -45, -94, -40 + hatWave);
  ctx.quadraticCurveTo(-87, -36, -72, -34);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-84, -33.5);
  ctx.lineTo(-71.5, -34.2);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-95, -39.5 + hatWave, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sleigh Body
  const sleighGrad = ctx.createLinearGradient(-130, -24, -40, 10);
  sleighGrad.addColorStop(0, "#991b1b");
  sleighGrad.addColorStop(0.5, "#dc2626");
  sleighGrad.addColorStop(1, "#ea580c");

  ctx.fillStyle = sleighGrad;
  ctx.beginPath();
  ctx.moveTo(-132, -23);
  ctx.quadraticCurveTo(-116, -22, -104, -10);
  ctx.quadraticCurveTo(-86, -5, -62, -10);
  ctx.quadraticCurveTo(-46, -15, -36, -17);
  ctx.quadraticCurveTo(-39, -3, -49, 6);
  ctx.lineTo(-120, 6);
  ctx.quadraticCurveTo(-133, 2, -132, -23);
  ctx.closePath();
  ctx.fill();

  // Golden Trim & Scroll Accent on Sleigh
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-132, -23);
  ctx.quadraticCurveTo(-116, -22, -104, -10);
  ctx.quadraticCurveTo(-86, -5, -62, -10);
  ctx.quadraticCurveTo(-46, -15, -36, -17);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-114, -2);
  ctx.bezierCurveTo(-96, 3, -72, 3, -55, -3);
  ctx.stroke();

  // Golden Sleigh Runners & Struts
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-135, 11);
  ctx.quadraticCurveTo(-132, 16, -122, 16);
  ctx.lineTo(-42, 16);
  ctx.quadraticCurveTo(-24, 15, -24, 3);
  ctx.quadraticCurveTo(-24, -2, -29, 0);
  // Struts
  ctx.moveTo(-110, 6);
  ctx.lineTo(-113, 16);
  ctx.moveTo(-60, 6);
  ctx.lineTo(-57, 16);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function ChristmasOverlay({ enabled = true }) {
  const canvasRef = useRef(null);
  const [toast, setToast] = useState(null);
  const greetingIndexRef = useRef(0);
  const toastTimerRef = useRef(null);

  const showFestiveToast = useCallback(() => {
    const greeting =
      HOLIDAY_GREETINGS[greetingIndexRef.current % HOLIDAY_GREETINGS.length];
    greetingIndexRef.current += 1;

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }

    setToast({
      id: Date.now(),
      title: greeting.title,
      message: greeting.message,
    });

    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!enabled) return undefined;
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

    const snowGlowSprite = document.createElement("canvas");
    const crystalSprite = document.createElement("canvas");

    const rebuildSprites = () => {
      buildSnowGlowSprite(snowGlowSprite, isLight);
      buildCrystalSprite(crystalSprite, isLight);
    };
    rebuildSprites();

    const createFlake = (initialStagger = true) => {
      const roll = Math.random();
      const layer = roll < 0.52 ? 0 : roll < 0.86 ? 1 : 2;
      let startY = -14 - Math.random() * 44;
      if (initialStagger) {
        const wave = Math.random();
        if (wave < 0.4) {
          // Lead wave right above the very top edge so flakes enter from top immediately
          startY = -2 - Math.random() * 24;
        } else if (wave < 0.76) {
          startY = -26 - Math.random() * 115;
        } else {
          startY = -140 - Math.random() * (reduceMotion ? 50 : 190);
        }
      }
      return {
        x: Math.random() * width,
        y: startY,
        layer,
        size:
          layer === 0
            ? 2.2 + Math.random() * 2.2
            : layer === 1
              ? 4.6 + Math.random() * 3.8
              : 10 + Math.random() * 7,
        speedY:
          layer === 0
            ? 22 + Math.random() * 20
            : layer === 1
              ? 40 + Math.random() * 26
              : 54 + Math.random() * 30,
        driftAmp:
          layer === 0
            ? 10 + Math.random() * 14
            : layer === 1
              ? 18 + Math.random() * 22
              : 24 + Math.random() * 26,
        driftFreq: 0.6 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.9,
        vx: 0,
        vy: 0,
        rotBoost: 0,
        alpha:
          layer === 0
            ? 0.34 + Math.random() * 0.25
            : layer === 1
              ? 0.52 + Math.random() * 0.32
              : 0.64 + Math.random() * 0.28,
      };
    };

    const flakes = [];
    const syncFlakeCount = () => {
      const targetCount =
        width <= 768
          ? clamp(Math.floor((width * height) / 17500), 34, 65)
          : clamp(Math.floor((width * height) / 16500), 42, 115);
      while (flakes.length < targetCount) {
        flakes.push(createFlake(true));
      }
      if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    let hasInitializedCanvas = false;
    const resize = () => {
      const nextW = canvas.clientWidth || window.innerWidth;
      const nextH = canvas.clientHeight || window.innerHeight;
      // Ignore small mobile URL-bar height changes during scroll so animation never stutters or resets
      if (
        hasInitializedCanvas &&
        nextW === width &&
        Math.abs(nextH - height) < 140
      ) {
        return;
      }
      hasInitializedCanvas = true;
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        nextW <= 768 ? 1.25 : 2,
      );
      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncFlakeCount();
    };

    // Santa & Reindeer Sleigh Flight State
    let patternIdx = 0;
    const sleigh = {
      active: false,
      cooldown: 0.25,
      progress: 0,
      duration: 9.5,
      pattern: FLIGHT_PATTERNS[0],
      resumeRoute: null,
      dir: 1,
      scale: clamp(width / 1380, 0.58, 1.02),
      x: -300,
      y: 160,
      tilt: 0,
      animPhase: 0,
      hopTimer: 0,
      hovered: false,
    };
    const sparkles = [];
    const gifts = [];

    const startNextFlight = () => {
      const nextPattern = FLIGHT_PATTERNS[patternIdx % FLIGHT_PATTERNS.length];
      patternIdx = (patternIdx + 1) % FLIGHT_PATTERNS.length;
      sleigh.pattern = nextPattern;
      sleigh.resumeRoute = null;
      sleigh.dir = nextPattern.dir;
      sleigh.active = true;
      sleigh.progress = 0;
      sleigh.duration = clamp(width / 145, 7.6, 12.2);
    };

    const evalSleighPosition = (t, pattern, sleighScale) => {
      if (sleigh.resumeRoute) {
        const { startX, startY, endX, endY, arcAmp } = sleigh.resumeRoute;
        const x = startX + (endX - startX) * t;
        const wave = Math.sin(t * Math.PI) * arcAmp;
        const minY = Math.max(96, height * 0.12);
        const maxY = Math.max(minY + 40, height * 0.68);
        const y = clamp(startY + (endY - startY) * t + wave, minY, maxY);
        return { x, y };
      }

      const margin = 240 * sleighScale;
      const startX = pattern.dir === 1 ? -margin : width + margin;
      const endX = pattern.dir === 1 ? width + margin : -margin;
      const x = startX + (endX - startX) * t;

      const minY = Math.max(96, height * 0.12);
      const maxY = Math.max(minY + 40, height * 0.68);
      const yA = clamp(height * pattern.startY, minY, maxY);
      const yB = clamp(height * pattern.endY, minY, maxY);
      const waveOffset = Math.sin(t * Math.PI * pattern.waves) * pattern.arcAmp;
      const y = clamp(yA + (yB - yA) * t + waveOffset, minY, maxY);
      return { x, y };
    };

    const spawnStardust = (originX, originY, dir, sleighScale, count = 2) => {
      const tailX = originX - dir * 105 * sleighScale;
      const tailY = originY + 12 * sleighScale;
      const colors = ["#fbbf24", "#f97316", "#93c5fd", "#ffffff"];
      for (let i = 0; i < count; i += 1) {
        sparkles.push({
          x: tailX + (Math.random() - 0.5) * 26 * sleighScale,
          y: tailY + (Math.random() - 0.5) * 16 * sleighScale,
          vx: -dir * (18 + Math.random() * 34),
          vy: 10 + Math.random() * 24,
          size: 1.4 + Math.random() * 2.1,
          life: 1,
          decay: 0.75 + Math.random() * 0.65,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const triggerSantaSingleClick = () => {
      if (!sleigh.active) return;
      sleigh.hopTimer = 0.55;
      const scale = sleigh.scale || 1;
      const sackX = sleigh.x - sleigh.dir * 96 * scale;
      const sackY = sleigh.y - 16 * scale;

      // Drop 4 festive wrapped gift boxes
      for (let i = 0; i < 4; i += 1) {
        const palette = GIFT_PALETTES[i % GIFT_PALETTES.length];
        gifts.push({
          x: sackX + (Math.random() - 0.5) * 22,
          y: sackY + (Math.random() - 0.5) * 12,
          vx: (i - 1.5) * 58 + (Math.random() - 0.5) * 40,
          vy: -135 - Math.random() * 75,
          gravity: 245,
          rot: (Math.random() - 0.5) * 0.6,
          rotVel: (Math.random() - 0.5) * 4.5,
          size: (13 + Math.random() * 5) * clamp(scale + 0.15, 0.75, 1.1),
          boxColor: palette.box,
          ribbonColor: palette.ribbon,
          life: 1.5,
          decay: 0.58 + Math.random() * 0.18,
        });
      }

      // Festive burst of golden / orange / blue / white sparkles around sleigh
      const burstColors = ["#fbbf24", "#f97316", "#60a5fa", "#ffffff"];
      for (let i = 0; i < 26; i += 1) {
        const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 185;
        sparkles.push({
          x: sleigh.x + (Math.random() - 0.5) * 40 * scale,
          y: sleigh.y + (Math.random() - 0.5) * 20 * scale,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          size: 1.8 + Math.random() * 2.6,
          life: 1,
          decay: 0.85 + Math.random() * 0.55,
          color: burstColors[i % burstColors.length],
        });
      }

      // Gentle snow flurry puff outward around sleigh
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        const dx = f.x - sleigh.x;
        const dy = f.y - sleigh.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.1 && dist < 210) {
          const push = (1 - dist / 210) * 260;
          f.vx = clamp(f.vx + (dx / dist) * push, -520, 520);
          f.vy = clamp(f.vy + (dy / dist) * push, -460, 520);
        }
      }

      showFestiveToast();
    };

    let lastTime = performance.now();
    let elapsedTotal = 0;

    // Pointer wind / scatter & Santa sleigh interaction state
    const pointer = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      speed: 0,
      lastX: 0,
      lastY: 0,
      lastTime: 0,
    };

    const drag = {
      active: false,
      moved: false,
      startX: 0,
      startY: 0,
      offsetX: 0,
      offsetY: 0,
      lastX: 0,
      lastY: 0,
      targetTilt: 0,
    };

    let suppressNextClick = false;

    const hasBlockingOverlayOrUi = (target) => {
      if (
        document.querySelector(
          ".viewer-backdrop, .fullpage-viewer-backdrop, .lightbox-backdrop, .screenshots-modal-backdrop",
        )
      ) {
        return true;
      }
      if (target instanceof Element) {
        return Boolean(
          target.closest(
            ".navbar, .scroll-to-top, .custom-scrollbar-wrap, .christmas-toast",
          ),
        );
      }
      return false;
    };

    const isPointOnSleigh = (clientX, clientY, isTouch = false) => {
      if (!sleigh.active || reduceMotion) return false;
      const scale = sleigh.scale || 1;
      let dx = clientX - sleigh.x;
      let dy = clientY - sleigh.y;
      if (sleigh.dir === -1) {
        dx = -dx;
      }
      const cosT = Math.cos(-sleigh.tilt);
      const sinT = Math.sin(-sleigh.tilt);
      const rx = (dx * cosT - dy * sinT) / scale;
      const ry = (dx * sinT + dy * cosT) / scale;
      const pad = isTouch ? 18 : 0;
      return (
        rx >= -150 - pad &&
        rx <= 156 + pad &&
        ry >= -54 - pad &&
        ry <= 34 + pad
      );
    };

    const handleTouchMove = (e) => {
      if (drag.active && e.cancelable) {
        e.preventDefault();
      }
    };

    let activeTouchLock = false;
    const attachTouchDragLock = () => {
      if (activeTouchLock) return;
      activeTouchLock = true;
      window.addEventListener("touchmove", handleTouchMove, {
        passive: false,
        capture: true,
      });
    };
    const detachTouchDragLock = () => {
      if (!activeTouchLock) return;
      activeTouchLock = false;
      window.removeEventListener("touchmove", handleTouchMove, {
        capture: true,
      });
    };

    const handlePointerDown = (e) => {
      const isTouch = e.pointerType === "touch";
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (hasBlockingOverlayOrUi(e.target)) return;
      if (!isPointOnSleigh(e.clientX, e.clientY, isTouch)) return;

      if (!isTouch) {
        e.preventDefault();
      } else {
        attachTouchDragLock();
      }
      drag.active = true;
      drag.moved = false;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      drag.offsetX = sleigh.x - e.clientX;
      drag.offsetY = sleigh.y - e.clientY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.targetTilt = sleigh.tilt;
      suppressNextClick = true;
    };

    const handlePointerMove = (e) => {
      const now = performance.now();
      const nx = e.clientX;
      const ny = e.clientY;

      if (drag.active && sleigh.active) {
        const distFromStart = Math.hypot(nx - drag.startX, ny - drag.startY);
        if (distFromStart > 3) {
          if (!drag.moved) {
            drag.moved = true;
            document.documentElement.setAttribute(
              "data-santa-dragging",
              "true",
            );
          }
        }

        const dragDx = nx - drag.lastX;
        const dragDy = ny - drag.lastY;
        drag.lastX = nx;
        drag.lastY = ny;

        const minY = 86;
        const maxY = Math.max(minY + 40, height - 34);
        sleigh.x = clamp(nx + drag.offsetX, 42, Math.max(42, width - 42));
        sleigh.y = clamp(ny + drag.offsetY, minY, maxY);

        if (Math.abs(dragDx) > 1.5) {
          sleigh.dir = dragDx > 0 ? 1 : -1;
        }
        if (Math.abs(dragDx) > 0.4 || Math.abs(dragDy) > 0.4) {
          drag.targetTilt = clamp(
            Math.atan2(dragDy, Math.abs(dragDx) || 14),
            -0.36,
            0.36,
          );
          sleigh.animPhase += Math.hypot(dragDx, dragDy) * 0.025;
        }
      } else {
        sleigh.hovered =
          !hasBlockingOverlayOrUi(e.target) && isPointOnSleigh(nx, ny);
      }

      if (!pointer.active) {
        pointer.active = true;
        pointer.x = nx;
        pointer.y = ny;
        pointer.lastX = nx;
        pointer.lastY = ny;
        pointer.lastTime = now;
        return;
      }

      const rawDt = clamp((now - pointer.lastTime) / 1000, 0.004, 0.08);
      const instVx = clamp((nx - pointer.lastX) / rawDt, -1800, 1800);
      const instVy = clamp((ny - pointer.lastY) / rawDt, -1800, 1800);

      pointer.vx = pointer.vx * 0.42 + instVx * 0.58;
      pointer.vy = pointer.vy * 0.42 + instVy * 0.58;
      pointer.speed = Math.hypot(pointer.vx, pointer.vy);
      pointer.x = nx;
      pointer.y = ny;
      pointer.lastX = nx;
      pointer.lastY = ny;
      pointer.lastTime = now;
    };

    const finishDrag = (e) => {
      detachTouchDragLock();
      if (e?.pointerType === "touch") {
        pointer.active = false;
        pointer.vx = 0;
        pointer.vy = 0;
        pointer.speed = 0;
        sleigh.hovered = false;
      }
      if (!drag.active) return;
      const wasDragged = drag.moved;
      drag.active = false;
      document.documentElement.removeAttribute("data-santa-dragging");

      if (!wasDragged) {
        triggerSantaSingleClick();
      } else if (sleigh.active) {
        const scale = sleigh.scale || 1;
        const margin = 240 * scale;
        const endX = sleigh.dir === 1 ? width + margin : -margin;
        const minY = Math.max(96, height * 0.12);
        const maxY = Math.max(minY + 40, height * 0.68);
        const endY = clamp(sleigh.y + (Math.random() - 0.5) * 70, minY, maxY);
        const remainingDist = Math.abs(endX - sleigh.x);

        sleigh.resumeRoute = {
          startX: sleigh.x,
          startY: sleigh.y,
          endX,
          endY,
          arcAmp: (Math.random() - 0.5) * 36,
        };
        sleigh.progress = 0;
        sleigh.duration = clamp(remainingDist / 155, 1.8, 10.5);
      }

      window.setTimeout(() => {
        suppressNextClick = false;
      }, 80);
    };

    const handleClickCapture = (e) => {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      e.preventDefault();
      e.stopPropagation();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.speed = 0;
      sleigh.hovered = false;
      if (drag.active) {
        finishDrag();
      }
    };

    const drawFrame = (now) => {
      const dt = Math.min(Math.max(0, (now - lastTime) / 1000), 0.25);
      lastTime = now;
      elapsedTotal += dt;

      ctx.clearRect(0, 0, width, height);

      const pointerDecay = Math.exp(-dt * 9);
      pointer.vx *= pointerDecay;
      pointer.vy *= pointerDecay;
      pointer.speed = Math.hypot(pointer.vx, pointer.vy);

      const motionScale = reduceMotion ? 0.25 : 1;
      const wind = Math.sin(elapsedTotal * 0.24) * 14 * motionScale;
      const pointerMoving = !reduceMotion && pointer.active && pointer.speed > 12;
      const scatterRadius = pointerMoving
        ? clamp(88 + pointer.speed * 0.085, 88, 195)
        : 0;
      const scatterRadiusSq = scatterRadius * scatterRadius;
      const airDrag = Math.exp(-dt * 2.55);
      const spinDrag = Math.exp(-dt * 2.2);
      const impulseScale = Math.min(1, dt * 14);

      // 1. Falling Snowflakes (far -> mid -> near) with realistic pointer scatter
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];

        if (pointerMoving) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < scatterRadiusSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const nx = dx / dist;
            const ny = dy / dist;
            const falloff = Math.pow(1 - dist / scatterRadius, 1.5);
            const depthWeight =
              f.layer === 2 ? 1.25 : f.layer === 1 ? 0.95 : 0.55;

            const radialPush =
              clamp(pointer.speed * 0.68, 42, 740) * falloff * depthWeight;
            const wakeFactor = 0.36 * falloff * depthWeight;
            const cross =
              (dx * pointer.vy - dy * pointer.vx) / (dist * pointer.speed);
            const swirlSign = cross >= 0 ? 1 : -1;
            const perpX = -ny * swirlSign;
            const perpY = nx * swirlSign;
            const swirlPush =
              clamp(pointer.speed * 0.28, 14, 270) * falloff * depthWeight;

            f.vx = clamp(
              f.vx +
                (nx * radialPush +
                  pointer.vx * wakeFactor +
                  perpX * swirlPush) *
                  impulseScale,
              -520,
              520,
            );
            f.vy = clamp(
              f.vy +
                (ny * radialPush +
                  pointer.vy * wakeFactor +
                  perpY * swirlPush) *
                  impulseScale,
              -460,
              520,
            );
            f.rotBoost = clamp(
              f.rotBoost + swirlSign * falloff * (pointer.speed * 0.0045),
              -7,
              7,
            );
          }
        }

        f.vx *= airDrag;
        f.vy *= airDrag;
        f.rotBoost *= spinDrag;

        f.y += (f.speedY * motionScale + f.vy) * dt;
        f.x +=
          (Math.sin(elapsedTotal * f.driftFreq + f.phase) * f.driftAmp + wind) *
            dt +
          f.vx * dt;
        f.rot += (f.rotSpeed * motionScale + f.rotBoost) * dt;

        if (f.y < -60 && f.vy < 0) {
          f.vy = 0;
        }
        if (f.y > height + 24) {
          f.y = -20;
          f.x = Math.random() * width;
          f.vx = 0;
          f.vy = 0;
          f.rotBoost = 0;
        }
        if (f.x > width + 24) f.x = -20;
        if (f.x < -24) f.x = width + 20;

        ctx.globalAlpha = f.alpha;

        if (f.layer === 2) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(crystalSprite, -f.size, -f.size, f.size * 2, f.size * 2);
          ctx.restore();
        } else {
          ctx.drawImage(
            snowGlowSprite,
            f.x - f.size,
            f.y - f.size,
            f.size * 2,
            f.size * 2,
          );
        }
      }
      ctx.globalAlpha = 1;

      // 2. Dropped Gift Boxes from Santa click
      for (let i = gifts.length - 1; i >= 0; i -= 1) {
        const g = gifts[i];
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.vy += g.gravity * dt;
        g.vx *= Math.exp(-dt * 1.1);
        g.rot += g.rotVel * dt;
        g.life -= g.decay * dt;

        if (g.life <= 0 || g.y > height + 40) {
          gifts.splice(i, 1);
          continue;
        }
        drawGiftBox(ctx, g);
      }

      // 3. Magic Stardust Trail behind Santa's sleigh (zero shadowBlur for smooth mobile FPS)
      for (let i = sparkles.length - 1; i >= 0; i -= 1) {
        const sp = sparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= sp.decay * dt;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        const alpha = clamp(sp.life, 0, 1) * (isLight ? 0.72 : 0.85);
        const r = sp.size * (0.4 + sp.life * 0.6);
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = alpha * 0.3;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4. Santa Claus & Reindeer Sleigh flying across or dragged across the screen
      if (!reduceMotion) {
        const sleighScale = clamp(width / 1380, 0.58, 1.02);
        sleigh.scale = sleighScale;

        if (sleigh.hopTimer > 0) {
          sleigh.hopTimer = Math.max(0, sleigh.hopTimer - dt);
        }
        const hopOffsetY =
          sleigh.hopTimer > 0
            ? -Math.sin((sleigh.hopTimer / 0.55) * Math.PI) * 18 * sleighScale
            : 0;

        if (!sleigh.active) {
          sleigh.cooldown -= dt;
          if (sleigh.cooldown <= 0) {
            startNextFlight();
          }
        } else if (drag.active) {
          sleigh.animPhase += dt * 4.5;
          drag.targetTilt *= Math.exp(-dt * 4);
          sleigh.tilt += (drag.targetTilt - sleigh.tilt) * Math.min(1, dt * 12);

          if (Math.random() < 0.85) {
            spawnStardust(sleigh.x, sleigh.y, sleigh.dir, sleighScale, 2);
          }

          ctx.save();
          ctx.translate(sleigh.x, sleigh.y + hopOffsetY);
          if (sleigh.dir === -1) {
            ctx.scale(-1, 1);
          }
          ctx.rotate(sleigh.tilt);
          drawSantaSleigh(
            ctx,
            sleighScale,
            sleigh.animPhase,
            isLight,
            sleigh.hovered,
            true,
          );
          ctx.restore();
        } else {
          sleigh.progress += dt / sleigh.duration;
          sleigh.animPhase += dt * 3.8;

          if (sleigh.progress >= 1) {
            sleigh.active = false;
            sleigh.resumeRoute = null;
            sleigh.hovered = false;
            sleigh.cooldown = 1.8 + Math.random() * 1.4;
          } else {
            const cur = evalSleighPosition(
              sleigh.progress,
              sleigh.pattern,
              sleighScale,
            );
            const ahead = evalSleighPosition(
              Math.min(1, sleigh.progress + 0.012),
              sleigh.pattern,
              sleighScale,
            );
            const dx = ahead.x - cur.x;
            const dy = ahead.y - cur.y;
            const targetTilt = clamp(
              Math.atan2(dy, Math.abs(dx) || 1),
              -0.32,
              0.32,
            );

            sleigh.x = cur.x;
            sleigh.y = cur.y;
            sleigh.tilt += (targetTilt - sleigh.tilt) * Math.min(1, dt * 10);

            if (Math.random() < 0.72) {
              spawnStardust(cur.x, cur.y, sleigh.dir, sleighScale, 2);
            }

            ctx.save();
            ctx.translate(cur.x, cur.y + hopOffsetY);
            if (sleigh.dir === -1) {
              ctx.scale(-1, 1);
            }
            ctx.rotate(sleigh.tilt);
            drawSantaSleigh(
              ctx,
              sleighScale,
              sleigh.animPhase,
              isLight,
              sleigh.hovered,
              false,
            );
            ctx.restore();
          }
        }
      }

      if (!document.hidden) {
        animationId = requestAnimationFrame(drawFrame);
      } else {
        animationId = null;
      }
    };

    const observer = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
      rebuildSprites();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animationId) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      } else if (!animationId) {
        lastTime = performance.now();
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    const handleScrollTick = () => {
      if (document.hidden) return;
      const now = performance.now();
      if (now - lastTime >= 24) {
        if (animationId) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
        drawFrame(now);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", handleScrollTick, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", finishDrag, {
      capture: true,
      passive: true,
    });
    window.addEventListener("pointercancel", finishDrag, {
      capture: true,
      passive: true,
    });
    window.addEventListener("click", handleClickCapture, true);
    window.addEventListener("blur", handlePointerLeave);
    document.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (!document.hidden) {
      animationId = requestAnimationFrame(drawFrame);
    }

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      detachTouchDragLock();
      document.documentElement.removeAttribute("data-santa-dragging");
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScrollTick);
      window.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishDrag, true);
      window.removeEventListener("pointercancel", finishDrag, true);
      window.removeEventListener("click", handleClickCapture, true);
      window.removeEventListener("blur", handlePointerLeave);
      document.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, [enabled, showFestiveToast]);

  const overlayContent = (
    <>
      <canvas
        ref={canvasRef}
        className={`christmas-overlay-canvas ${
          enabled ? "is-active" : "is-disabled"
        }`}
        aria-hidden="true"
      />

      {enabled && toast && (
        <div
          key={toast.id}
          className="christmas-toast"
          role="status"
          aria-live="polite"
        >
          <div className="christmas-toast-stack">
            <span className="christmas-toast-backcard" aria-hidden="true" />
            <div className="christmas-toast-card">
              <span className="christmas-toast-emblem" aria-hidden="true">
                <svg
                  viewBox="-8 0 82 88"
                  overflow="visible"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <pattern
                      id="candyStripeA"
                      width="10"
                      height="10"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(35)"
                    >
                      <rect width="10" height="10" fill="#ffffff" />
                      <rect width="5" height="10" fill="#dc2626" />
                    </pattern>
                    <pattern
                      id="candyStripeB"
                      width="10"
                      height="10"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(-35)"
                    >
                      <rect width="10" height="10" fill="#ffffff" />
                      <rect width="5" height="10" fill="#ef4444" />
                    </pattern>
                    <linearGradient
                      id="festiveBowGrad"
                      x1="12"
                      y1="32"
                      x2="54"
                      y2="66"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="52%" stopColor="#dc2626" />
                      <stop offset="100%" stopColor="#991b1b" />
                    </linearGradient>
                  </defs>

                  {/* Left tilted candy cane */}
                  <g transform="rotate(-16 32 45)">
                    <path
                      d="M27 77V24C27 15 21 10 15 10C9.5 10 6 14 6 20"
                      stroke="url(#candyStripeA)"
                      strokeWidth="7.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M25.5 76V24C25.5 16.2 20.5 11.8 15.2 11.8"
                      stroke="rgba(255,255,255,0.42)"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Right candy cane */}
                  <g transform="rotate(8 36 45)">
                    <path
                      d="M35 79V21C35 12.5 41.5 7 48.5 7C55 7 59.5 11.5 59.5 18.5"
                      stroke="url(#candyStripeB)"
                      strokeWidth="7.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M33.6 78V21C33.6 14 39.2 9 47.2 9"
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Evergreen pine sprigs */}
                  <g strokeLinecap="round">
                    <path
                      d="M33 47L11 38M33 47L14 32M33 47L9 46M33 47L13 54"
                      stroke="#15803d"
                      strokeWidth="2.8"
                    />
                    <path
                      d="M33 47L55 31M33 47L50 25M33 47L58 39M33 47L53 48"
                      stroke="#16a34a"
                      strokeWidth="2.8"
                    />
                    <path
                      d="M33 47L23 26M33 47L39 24"
                      stroke="#22c55e"
                      strokeWidth="2.4"
                    />
                    <path
                      d="M33 47L13 40M33 47L52 33M33 47L24 29M33 47L39 27"
                      stroke="#4ade80"
                      strokeWidth="1.1"
                    />
                  </g>

                  {/* Festive crimson bow */}
                  <path
                    d="M33 48L22 65L28 63L32 67L33 48Z"
                    fill="#991b1b"
                  />
                  <path
                    d="M33 48L44 65L38 63L34 67L33 48Z"
                    fill="#b91c1c"
                  />
                  <path
                    d="M33 46C25 36 14 37 15 47C16 56 26 55 33 48Z"
                    fill="url(#festiveBowGrad)"
                    stroke="#fca5a5"
                    strokeWidth="0.6"
                  />
                  <path
                    d="M33 46C41 36 52 37 51 47C50 56 40 55 33 48Z"
                    fill="url(#festiveBowGrad)"
                    stroke="#fca5a5"
                    strokeWidth="0.6"
                  />
                  <circle
                    cx="33"
                    cy="47"
                    r="4.5"
                    fill="#dc2626"
                    stroke="#fbbf24"
                    strokeWidth="1.2"
                  />
                </svg>
              </span>

              <div className="christmas-toast-body">
                <p className="christmas-toast-title">{toast.title}</p>
                <p className="christmas-toast-message">{toast.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (typeof document === "undefined") {
    return overlayContent;
  }

  return createPortal(overlayContent, document.body);
}

ChristmasOverlay.propTypes = {
  enabled: PropTypes.bool,
};

export default ChristmasOverlay;
