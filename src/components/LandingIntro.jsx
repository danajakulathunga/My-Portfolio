import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useTheme } from "../context/ThemeContext";
import { IS_CHRISTMAS_SEASON_ENABLED } from "../config/christmasFeature";
import homeImgSrc from "../assets/home_img.webp?inline";

const sharedPortraitImg =
  typeof Image !== "undefined" ? new Image() : null;
if (sharedPortraitImg) {
  sharedPortraitImg.decoding = "async";
  sharedPortraitImg.src = homeImgSrc;
  if (typeof sharedPortraitImg.decode === "function") {
    sharedPortraitImg.decode().catch(() => {});
  }
}

const FIRST_NAME = "Dhanaja";
const SECOND_NAME = " V. Kulathunga";
const FULL_NAME = `${FIRST_NAME}${SECOND_NAME}`;

const ASSEMBLY_END_SEC = 2.9;
const TYPE_START_SEC = ASSEMBLY_END_SEC + 0.14;
const CHAR_INTERVAL_SEC = 0.058;
const TYPE_END_SEC = TYPE_START_SEC + FULL_NAME.length * CHAR_INTERVAL_SEC;
const HAT_DROP_START_SEC = TYPE_END_SEC + 0.06;
const HAT_DROP_DURATION_SEC = 0.52;
const HOLD_END_SEC = TYPE_END_SEC + (IS_CHRISTMAS_SEASON_ENABLED ? 0.98 : 0.62);
const SLASH_END_SEC = HOLD_END_SEC + 0.34;
const SHATTER_START_SEC = HOLD_END_SEC + 0.3;
const MAX_DURATION_SEC = SHATTER_START_SEC + 1.55;

const FONT_FAMILY =
  'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", sans-serif';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutQuart = (t) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

function paintThemeBackground(ctx, width, height, dpr, isLight, portraitImg) {
  // Base backdrop matching global.css & Home.jsx
  ctx.fillStyle = isLight ? "#f8fafc" : "#060913";
  ctx.fillRect(0, 0, width, height);

  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    0,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78,
  );
  if (isLight) {
    bgGrad.addColorStop(0, "#fff7ed");
    bgGrad.addColorStop(0.55, "#f8fafc");
    bgGrad.addColorStop(1, "#eff6ff");
  } else {
    bgGrad.addColorStop(0, "#0e172d");
    bgGrad.addColorStop(0.55, "#080d1a");
    bgGrad.addColorStop(1, "#050811");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Ambient burnt-orange glow orb (top-right)
  const orangeRadius = Math.max(width, height) * 0.5;
  const orangeGrad = ctx.createRadialGradient(
    width * 0.78,
    height * 0.24,
    0,
    width * 0.78,
    height * 0.24,
    orangeRadius,
  );
  orangeGrad.addColorStop(
    0,
    isLight ? "rgba(249, 115, 22, 0.16)" : "rgba(249, 115, 22, 0.22)",
  );
  orangeGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
  ctx.fillStyle = orangeGrad;
  ctx.fillRect(0, 0, width, height);

  // Ambient royal-blue glow orb (bottom-left)
  const blueRadius = Math.max(width, height) * 0.54;
  const blueGrad = ctx.createRadialGradient(
    width * 0.22,
    height * 0.76,
    0,
    width * 0.22,
    height * 0.76,
    blueRadius,
  );
  blueGrad.addColorStop(
    0,
    isLight ? "rgba(29, 78, 216, 0.14)" : "rgba(37, 99, 235, 0.24)",
  );
  blueGrad.addColorStop(1, "rgba(37, 99, 235, 0)");
  ctx.fillStyle = blueGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle low-opacity home_img portrait centered behind the name (mobile, tablet & desktop)
  if (
    portraitImg &&
    portraitImg.complete &&
    portraitImg.naturalWidth > 0 &&
    portraitImg.naturalHeight > 0
  ) {
    const isMobile = width < 768;
    const aspect = portraitImg.naturalWidth / portraitImg.naturalHeight;
    const targetH = isMobile
      ? Math.min(height * 0.78, Math.max(width * 1.18, 420))
      : Math.min(height * 0.9, Math.max(width * 0.72, 460));
    const targetW = targetH * aspect;
    const drawX = (width - targetW) * 0.5;
    const drawY = isMobile
      ? Math.max(height * 0.05, height * 0.48 - targetH * 0.46)
      : Math.max(height * 0.04, height * 0.5 - targetH * 0.44);

    // Soft-feathered portrait mask so edges dissolve seamlessly into the backdrop
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = Math.max(1, Math.floor(width * dpr));
    maskCanvas.height = Math.max(1, Math.floor(height * dpr));
    const mCtx = maskCanvas.getContext("2d");

    if (mCtx) {
      mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mCtx.drawImage(portraitImg, drawX, drawY, targetW, targetH);
      mCtx.globalCompositeOperation = "destination-in";

      const vMask = mCtx.createLinearGradient(0, drawY, 0, drawY + targetH);
      vMask.addColorStop(0, "rgba(0, 0, 0, 0.55)");
      vMask.addColorStop(0.14, "rgba(0, 0, 0, 1)");
      vMask.addColorStop(0.64, "rgba(0, 0, 0, 0.85)");
      vMask.addColorStop(0.9, "rgba(0, 0, 0, 0.16)");
      vMask.addColorStop(1, "rgba(0, 0, 0, 0)");
      mCtx.fillStyle = vMask;
      mCtx.fillRect(0, 0, width, height);

      const hMask = mCtx.createLinearGradient(drawX, 0, drawX + targetW, 0);
      hMask.addColorStop(0, "rgba(0, 0, 0, 0)");
      hMask.addColorStop(0.14, "rgba(0, 0, 0, 1)");
      hMask.addColorStop(0.86, "rgba(0, 0, 0, 1)");
      hMask.addColorStop(1, "rgba(0, 0, 0, 0)");
      mCtx.fillStyle = hMask;
      mCtx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalAlpha = isMobile
        ? isLight
          ? 0.2
          : 0.28
        : isLight
          ? 0.16
          : 0.22;
      ctx.drawImage(maskCanvas, 0, 0, width, height);
      ctx.restore();
    }
  }

  // Subtle horizontal scrim behind the center text band for maximum legibility
  const scrimH = Math.min(height * 0.44, 340);
  const scrimGrad = ctx.createLinearGradient(
    0,
    height * 0.5 - scrimH * 0.5,
    0,
    height * 0.5 + scrimH * 0.5,
  );
  if (isLight) {
    scrimGrad.addColorStop(0, "rgba(248, 250, 252, 0)");
    scrimGrad.addColorStop(0.5, "rgba(248, 250, 252, 0.52)");
    scrimGrad.addColorStop(1, "rgba(248, 250, 252, 0)");
  } else {
    scrimGrad.addColorStop(0, "rgba(6, 9, 19, 0)");
    scrimGrad.addColorStop(0.5, "rgba(6, 9, 19, 0.48)");
    scrimGrad.addColorStop(1, "rgba(6, 9, 19, 0)");
  }
  ctx.fillStyle = scrimGrad;
  ctx.fillRect(0, height * 0.5 - scrimH * 0.5, width, scrimH);

  // Subtle 28px dot grid matching .hero-grid-overlay
  const spacing = 28;
  const cx = width * 0.5;
  const cy = height * 0.48;
  const maxDist = Math.max(width, height) * 0.56;
  ctx.fillStyle = isLight
    ? "rgba(15, 23, 42, 0.075)"
    : "rgba(255, 255, 255, 0.05)";

  for (let gx = (width % spacing) * 0.5; gx < width; gx += spacing) {
    for (let gy = (height % spacing) * 0.5; gy < height; gy += spacing) {
      const dist = Math.hypot(gx - cx, gy - cy);
      if (dist > maxDist) continue;
      const fade = 1 - dist / maxDist;
      ctx.globalAlpha = fade * fade;
      ctx.beginPath();
      ctx.arc(gx, gy, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Delicate architectural framing hairlines
  const frameInset = Math.min(width, height) * 0.05;
  const bracketLen = Math.min(36, Math.min(width, height) * 0.085);
  ctx.strokeStyle = isLight
    ? "rgba(234, 88, 12, 0.24)"
    : "rgba(249, 115, 22, 0.26)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(frameInset, frameInset + bracketLen);
  ctx.lineTo(frameInset, frameInset);
  ctx.lineTo(frameInset + bracketLen, frameInset);
  ctx.moveTo(width - frameInset, height - frameInset - bracketLen);
  ctx.lineTo(width - frameInset, height - frameInset);
  ctx.lineTo(width - frameInset - bracketLen, height - frameInset);
  ctx.stroke();

  ctx.strokeStyle = isLight
    ? "rgba(29, 78, 216, 0.24)"
    : "rgba(59, 130, 246, 0.28)";
  ctx.beginPath();
  ctx.moveTo(width - frameInset - bracketLen, frameInset);
  ctx.lineTo(width - frameInset, frameInset);
  ctx.lineTo(width - frameInset, frameInset + bracketLen);
  ctx.moveTo(frameInset + bracketLen, height - frameInset);
  ctx.lineTo(frameInset, height - frameInset);
  ctx.lineTo(frameInset, height - frameInset - bracketLen);
  ctx.stroke();
}

function getNameLayout(ctx, width, height) {
  const maxTextWidth = width * 0.9;
  let fontSize = Math.min(Math.max(width * 0.072, 34), 114);
  ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
  const singleLineWidth = ctx.measureText(FULL_NAME).width;

  // Use a bold stacked 2-line layout on very narrow mobile screens so text stays large
  const useStacked = width < 560 && singleLineWidth > maxTextWidth * 1.15;

  if (useStacked) {
    const secondTrimmed = "V. Kulathunga";
    fontSize = Math.min(Math.max(width * 0.115, 34), 56);
    ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
    const widest = Math.max(
      ctx.measureText(FIRST_NAME).width,
      ctx.measureText(secondTrimmed).width,
    );
    if (widest > maxTextWidth && widest > 0) {
      fontSize = Math.max(28, fontSize * (maxTextWidth / widest));
      ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
    }

    const line1W = ctx.measureText(FIRST_NAME).width;
    const line2W = ctx.measureText(secondTrimmed).width;
    const finalAWidth = ctx.measureText("a").width;
    const gap = fontSize * 1.14;

    return {
      stacked: true,
      fontSize,
      line1Text: FIRST_NAME,
      line2Text: secondTrimmed,
      line1X: (width - line1W) * 0.5,
      line1Y: height * 0.5 - gap * 0.5,
      line2X: (width - line2W) * 0.5,
      line2Y: height * 0.5 + gap * 0.5,
      finalAX: (width - line2W) * 0.5 + line2W - finalAWidth * 0.5,
      finalATopY: height * 0.5 + gap * 0.5 - fontSize * 0.27,
      finalAWidth,
      underlineY: height * 0.5 + gap * 0.5 + fontSize * 0.74,
      underlineMaxW: Math.min(280, Math.max(line1W, line2W) * 0.65),
    };
  }

  if (singleLineWidth > maxTextWidth && singleLineWidth > 0) {
    fontSize = Math.max(28, fontSize * (maxTextWidth / singleLineWidth));
    ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
  }

  const firstW = ctx.measureText(FIRST_NAME).width;
  const secondW = ctx.measureText(SECOND_NAME).width;
  const totalW = firstW + secondW;
  const finalAWidth = ctx.measureText("a").width;

  return {
    stacked: false,
    fontSize,
    firstW,
    totalW,
    startX: (width - totalW) * 0.5,
    centerY: height * 0.5,
    finalAX: (width - totalW) * 0.5 + totalW - finalAWidth * 0.5,
    finalATopY: height * 0.5 - fontSize * 0.27,
    finalAWidth,
    underlineY: height * 0.5 + fontSize * 0.72,
    underlineMaxW: Math.min(380, totalW * 0.46),
  };
}

function drawLandingSantaHat(ctx, anchorX, anchorY, hatSize, progress, isLight) {
  if (progress <= 0.01) return;

  const t = clamp01(progress);
  const dropDist = hatSize * 1.45;
  let offsetY = 0;
  let squashX = 1;
  let squashY = 1;
  let tilt = 0.24;

  if (t < 0.65) {
    const u = t / 0.65;
    offsetY = -dropDist * (1 - u * u);
    tilt = 0.14 + 0.14 * u;
  } else if (t < 0.86) {
    const u = (t - 0.65) / 0.21;
    offsetY = -Math.sin(u * Math.PI) * hatSize * 0.16;
    const impact = Math.sin(u * Math.PI);
    squashX = 1 + impact * 0.08;
    squashY = 1 - impact * 0.1;
    tilt = 0.28 - u * 0.04;
  }

  const alpha = clamp01(t / 0.18);
  const s = hatSize / 34;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(anchorX, anchorY + offsetY);
  ctx.rotate(tilt);
  ctx.scale(s * squashX, s * squashY);

  ctx.shadowColor = isLight
    ? "rgba(15, 23, 42, 0.26)"
    : "rgba(2, 6, 23, 0.6)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;

  // Red plush Santa hat cap centered at brim (0, 0)
  const capGrad = ctx.createLinearGradient(-12, -24, 15, 0);
  capGrad.addColorStop(0, "#ef4444");
  capGrad.addColorStop(0.55, "#dc2626");
  capGrad.addColorStop(1, "#991b1b");
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.moveTo(-13.5, -2);
  ctx.bezierCurveTo(-12.5, -13, -5.5, -22.5, 4.5, -22.5);
  ctx.bezierCurveTo(11.5, -22.5, 16.5, -17.5, 19.5, -10.5);
  ctx.bezierCurveTo(15, -12, 11.5, -10, 9.8, -6);
  ctx.lineTo(9.2, -2);
  ctx.closePath();
  ctx.fill();

  // Warm soft highlight along cap curve
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8.5, -5.5);
  ctx.quadraticCurveTo(-5, -15.5, 4, -18.5);
  ctx.stroke();

  // Fluffy scalloped white fur brim sitting cleanly on "a"
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = isLight ? "#cbd5e1" : "rgba(203, 213, 225, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-14.5, -2.5);
  ctx.bezierCurveTo(-16.5, -2.5, -17.2, 2.5, -14.2, 3);
  ctx.lineTo(9.8, 3);
  ctx.bezierCurveTo(12.8, 2.5, 12.2, -2.5, 9.8, -2.5);
  ctx.quadraticCurveTo(6, -4.2, 2.8, -2.4);
  ctx.quadraticCurveTo(-2, -4.4, -6.2, -2.4);
  ctx.quadraticCurveTo(-10.5, -4.2, -14.5, -2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fluffy pom-pom on drooping tip
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(20.2, -9.2, 4.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function paintCenteredName(
  ctx,
  width,
  height,
  isLight,
  {
    charCount = FULL_NAME.length,
    cursorAlpha = 0,
    sheenProgress = -1,
    hatProgress = 0,
  } = {},
) {
  const layout = getNameLayout(ctx, width, height);
  const visibleCount = Math.max(0, Math.min(FULL_NAME.length, charCount));

  ctx.save();
  ctx.font = `800 ${layout.fontSize}px ${FONT_FAMILY}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const drawWarmText = (text, x, y, fullWidth) => {
    if (!text) return;
    ctx.save();
    ctx.shadowColor = isLight
      ? "rgba(255, 255, 255, 0.9)"
      : "rgba(4, 7, 17, 0.92)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 4;

    const warmGrad = ctx.createLinearGradient(
      x,
      y - layout.fontSize * 0.45,
      x + Math.max(fullWidth, 1),
      y + layout.fontSize * 0.45,
    );
    warmGrad.addColorStop(0, isLight ? "#ea580c" : "#ff7e29");
    warmGrad.addColorStop(0.58, "#f59e0b");
    warmGrad.addColorStop(1, isLight ? "#d97706" : "#fbbf24");
    ctx.fillStyle = warmGrad;
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  const drawMainText = (text, x, y) => {
    if (!text) return;
    ctx.save();
    ctx.shadowColor = isLight
      ? "rgba(255, 255, 255, 0.92)"
      : "rgba(4, 7, 17, 0.94)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = isLight ? "#0f172a" : "#f8fafc";
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  let cursorX = width * 0.5;
  let cursorY = height * 0.5;

  if (layout.stacked) {
    const firstTyped = FIRST_NAME.slice(
      0,
      Math.min(visibleCount, FIRST_NAME.length),
    );
    const secondStartIdx = FIRST_NAME.length + 1; // skip leading space in stacked mode
    const secondTypedCount = Math.max(0, visibleCount - secondStartIdx);
    const secondTyped = layout.line2Text.slice(0, secondTypedCount);

    drawWarmText(
      firstTyped,
      layout.line1X,
      layout.line1Y,
      ctx.measureText(layout.line1Text).width,
    );
    drawMainText(secondTyped, layout.line2X, layout.line2Y);

    if (visibleCount <= FIRST_NAME.length) {
      cursorX = layout.line1X + ctx.measureText(firstTyped).width + 4;
      cursorY = layout.line1Y;
    } else {
      cursorX = layout.line2X + ctx.measureText(secondTyped).width + 4;
      cursorY = layout.line2Y;
    }
  } else {
    const firstTyped = FIRST_NAME.slice(
      0,
      Math.min(visibleCount, FIRST_NAME.length),
    );
    const secondTyped =
      visibleCount > FIRST_NAME.length
        ? SECOND_NAME.slice(0, visibleCount - FIRST_NAME.length)
        : "";

    drawWarmText(firstTyped, layout.startX, layout.centerY, layout.firstW);
    drawMainText(secondTyped, layout.startX + layout.firstW, layout.centerY);

    const typedTotalWidth =
      ctx.measureText(firstTyped).width + ctx.measureText(secondTyped).width;
    cursorX =
      layout.startX + typedTotalWidth + Math.max(4, layout.fontSize * 0.06);
    cursorY = layout.centerY;
  }

  // Optional metallic light sweep once full name is typed
  if (
    sheenProgress >= 0 &&
    sheenProgress <= 1 &&
    visibleCount === FULL_NAME.length
  ) {
    ctx.save();
    if (layout.stacked) {
      const bandCenter = width * 0.1 + width * 0.8 * sheenProgress;
      const sheenGrad = ctx.createLinearGradient(
        bandCenter - 80,
        layout.line1Y,
        bandCenter + 80,
        layout.line2Y,
      );
      sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      sheenGrad.addColorStop(
        0.5,
        isLight ? "rgba(255, 255, 255, 0.7)" : "rgba(255, 255, 255, 0.45)",
      );
      sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillText(layout.line1Text, layout.line1X, layout.line1Y);
      ctx.fillText(layout.line2Text, layout.line2X, layout.line2Y);
    } else {
      const bandCenter =
        layout.startX - 70 + (layout.totalW + 140) * sheenProgress;
      const sheenGrad = ctx.createLinearGradient(
        bandCenter - 85,
        layout.centerY - 30,
        bandCenter + 85,
        layout.centerY + 30,
      );
      sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      sheenGrad.addColorStop(
        0.5,
        isLight ? "rgba(255, 255, 255, 0.7)" : "rgba(255, 255, 255, 0.45)",
      );
      sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillText(FULL_NAME, layout.startX, layout.centerY);
    }
    ctx.restore();
  }

  // Glowing typing caret during & briefly after typing
  if (cursorAlpha > 0.02) {
    const caretH = layout.fontSize * 0.96;
    const caretW = Math.max(2.5, layout.fontSize * 0.055);
    ctx.save();
    ctx.globalAlpha *= cursorAlpha;
    ctx.shadowColor = "rgba(249, 115, 22, 0.85)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = isLight ? "#ea580c" : "#fbbf24";
    ctx.fillRect(cursorX, cursorY - caretH * 0.5, caretW, caretH);
    ctx.restore();
  }

  // Refined accent underline growing progressively with typed text
  const typeRatio = clamp01(visibleCount / FULL_NAME.length);
  if (typeRatio > 0.02) {
    const lineWidth = layout.underlineMaxW * easeOutCubic(typeRatio);
    const lineY = layout.underlineY;
    const lineGrad = ctx.createLinearGradient(
      width * 0.5 - lineWidth * 0.5,
      lineY,
      width * 0.5 + lineWidth * 0.5,
      lineY,
    );
    lineGrad.addColorStop(0, "rgba(249, 115, 22, 0)");
    lineGrad.addColorStop(0.28, isLight ? "#ea580c" : "#f97316");
    lineGrad.addColorStop(0.52, isLight ? "#d97706" : "#fbbf24");
    lineGrad.addColorStop(0.76, isLight ? "#1d4ed8" : "#3b82f6");
    lineGrad.addColorStop(1, "rgba(37, 99, 235, 0)");

    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(width * 0.5 - lineWidth * 0.5, lineY);
    ctx.lineTo(width * 0.5 + lineWidth * 0.5, lineY);
    ctx.stroke();
  }

  // Santa hat landing onto the final "a" of "Kulathunga" after name finishes typing
  if (hatProgress > 0 && visibleCount === FULL_NAME.length) {
    const hatSize = Math.max(26, layout.finalAWidth * 1.5);
    drawLandingSantaHat(
      ctx,
      layout.finalAX,
      layout.finalATopY,
      hatSize,
      hatProgress,
      isLight,
    );
  }

  ctx.restore();
}

function buildAssemblyTiles(width, height) {
  const cols = width < 640 ? 6 : 9;
  const rows = width < 640 ? 7 : 6;
  const cellW = width / cols;
  const cellH = height / rows;
  const grid = [];

  for (let r = 0; r <= rows; r += 1) {
    const row = [];
    for (let c = 0; c <= cols; c += 1) {
      const edgeX = c === 0 || c === cols;
      const edgeY = r === 0 || r === rows;
      row.push({
        x: c * cellW + (edgeX ? 0 : (Math.random() - 0.5) * cellW * 0.16),
        y: r * cellH + (edgeY ? 0 : (Math.random() - 0.5) * cellH * 0.18),
      });
    }
    grid.push(row);
  }

  const tiles = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const pts = [
        grid[r][c],
        grid[r][c + 1],
        grid[r + 1][c + 1],
        grid[r + 1][c],
      ];
      const xs = pts.map((point) => point.x);
      const ys = pts.map((point) => point.y);
      const minX = Math.max(0, Math.min(...xs));
      const minY = Math.max(0, Math.min(...ys));
      const maxX = Math.min(width, Math.max(...xs));
      const maxY = Math.min(height, Math.max(...ys));
      const cx = (minX + maxX) * 0.5;
      const cy = (minY + maxY) * 0.5;
      const edge = (r + c) % 4;
      let startX = cx;
      let startY = cy;

      if (edge === 0) startX = -cellW * (0.65 + Math.random() * 0.9);
      if (edge === 1) startX = width + cellW * (0.65 + Math.random() * 0.9);
      if (edge === 2) startY = -cellH * (0.65 + Math.random() * 0.9);
      if (edge === 3) startY = height + cellH * (0.65 + Math.random() * 0.9);

      const ringDelay =
        Math.max(
          Math.abs((cx - width * 0.5) / Math.max(width * 0.5, 1)),
          Math.abs((cy - height * 0.5) / Math.max(height * 0.5, 1)),
        ) * 0.12;

      tiles.push({
        pts,
        cx,
        cy,
        startX,
        startY,
        minX,
        minY,
        maxX,
        maxY,
        delay: ringDelay * 1.6 + Math.random() * 0.25,
        duration: 2.2 + Math.random() * 0.5,
        rotation: (Math.random() - 0.5) * 0.18,
      });
    }
  }
  return tiles;
}

function buildShardMesh(width, height) {
  const cols = width < 640 ? 6 : 9;
  const rows = height < 640 ? 5 : 6;
  const cellW = width / cols;
  const cellH = height / rows;
  const diagLen = Math.hypot(width, height) || 1;
  const centerX = width * 0.5;
  const centerY = height * 0.5;

  const signedDistToCut = (x, y) =>
    ((x - centerX) * height + (y - centerY) * width) / diagLen;

  const grid = [];
  for (let r = 0; r <= rows; r += 1) {
    const row = [];
    for (let c = 0; c <= cols; c += 1) {
      let x = c * cellW;
      let y = r * cellH;

      const isEdgeX = c === 0 || c === cols;
      const isEdgeY = r === 0 || r === rows;

      if (!isEdgeX) {
        x += (Math.random() - 0.5) * cellW * 0.58;
      }
      if (!isEdgeY) {
        y += (Math.random() - 0.5) * cellH * 0.58;
      }

      if (!isEdgeX && !isEdgeY) {
        const sd = signedDistToCut(x, y);
        const snapBand = Math.min(cellW, cellH) * 0.34;
        if (Math.abs(sd) < snapBand) {
          const nx = height / diagLen;
          const ny = width / diagLen;
          const jagged = (Math.random() - 0.5) * 4;
          x -= nx * (sd - jagged);
          y -= ny * (sd - jagged);
        }
      }

      row.push({
        x: Math.max(0, Math.min(width, x)),
        y: Math.max(0, Math.min(height, y)),
      });
    }
    grid.push(row);
  }

  const triangles = [];
  const pushTriangle = (p1, p2, p3) => {
    const cx = (p1.x + p2.x + p3.x) / 3;
    const cy = (p1.y + p2.y + p3.y) / 3;
    const minX = Math.max(0, Math.floor(Math.min(p1.x, p2.x, p3.x)));
    const minY = Math.max(0, Math.floor(Math.min(p1.y, p2.y, p3.y)));
    const maxX = Math.min(width, Math.ceil(Math.max(p1.x, p2.x, p3.x)));
    const maxY = Math.min(height, Math.ceil(Math.max(p1.y, p2.y, p3.y)));
    const boxW = maxX - minX;
    const boxH = maxY - minY;
    if (boxW <= 0 || boxH <= 0) return;

    const sd = signedDistToCut(cx, cy);
    const side = sd >= 0 ? 1 : -1;
    const distCut = Math.abs(sd);
    const dxCenter = cx - centerX;
    const dyCenter = cy - centerY;
    const distCenter = Math.hypot(dxCenter, dyCenter) || 1;

    const nx = height / diagLen;
    const ny = width / diagLen;

    const cleaveImpulse = 190 + Math.random() * 210;
    const radialImpulse = 160 + Math.random() * 260;

    const vx =
      side * nx * cleaveImpulse +
      (dxCenter / distCenter) * radialImpulse +
      (Math.random() - 0.5) * 90;
    const vy =
      side * ny * cleaveImpulse +
      (dyCenter / distCenter) * radialImpulse -
      45 +
      (Math.random() - 0.5) * 90;

    const nearCut = distCut < Math.min(width, height) * 0.24;

    triangles.push({
      pts: [p1, p2, p3],
      cx,
      cy,
      x: cx,
      y: cy,
      minX,
      minY,
      boxW,
      boxH,
      vx,
      vy,
      gravity: 460 + Math.random() * 260,
      rot: 0,
      rotVel: (Math.random() - 0.5) * (nearCut ? 5.6 : 3.6),
      tilt: 0,
      tiltVel: (Math.random() - 0.5) * 4.8,
      delay: clamp01(distCut / (diagLen * 0.55)) * 0.14,
      alpha: 1,
      fadeRate: 0.78 + Math.random() * 0.42,
      warmEdge: (cx + cy) % 2 > 1 || nearCut,
    });
  };

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const tl = grid[r][c];
      const tr = grid[r][c + 1];
      const bl = grid[r + 1][c];
      const br = grid[r + 1][c + 1];

      const cellCenterX = (tl.x + br.x) * 0.5;
      const cellCenterY = (tl.y + br.y) * 0.5;
      const distCenter = Math.hypot(
        cellCenterX - centerX,
        cellCenterY - centerY,
      );

      if (distCenter < Math.min(width, height) * 0.34) {
        const mid = {
          x: cellCenterX + (Math.random() - 0.5) * cellW * 0.16,
          y: cellCenterY + (Math.random() - 0.5) * cellH * 0.16,
        };
        pushTriangle(tl, tr, mid);
        pushTriangle(tr, br, mid);
        pushTriangle(br, bl, mid);
        pushTriangle(bl, tl, mid);
      } else if ((r + c) % 2 === 0) {
        pushTriangle(tl, tr, br);
        pushTriangle(tl, br, bl);
      } else {
        pushTriangle(tl, tr, bl);
        pushTriangle(tr, br, bl);
      }
    }
  }

  return triangles;
}

function buildCrackLines(width, height) {
  const lines = [];
  const p0x = width * 0.94;
  const p0y = height * 0.06;
  const p1x = width * 0.06;
  const p1y = height * 0.94;

  const mainSegments = 14;
  const mainPoints = [];
  for (let i = 0; i <= mainSegments; i += 1) {
    const t = i / mainSegments;
    const jitter =
      i === 0 || i === mainSegments ? 0 : (Math.random() - 0.5) * 14;
    mainPoints.push({
      x: p0x + (p1x - p0x) * t + jitter,
      y: p0y + (p1y - p0y) * t + jitter,
    });
  }
  lines.push({ points: mainPoints, primary: true });

  const branchCount = 14;
  for (let b = 0; b < branchCount; b += 1) {
    const t = 0.22 + (b / (branchCount - 1)) * 0.56;
    const originX = p0x + (p1x - p0x) * t;
    const originY = p0y + (p1y - p0y) * t;

    const baseAngle =
      Math.atan2(p1y - p0y, p1x - p0x) +
      (b % 2 === 0 ? 1 : -1) * (0.55 + Math.random() * 0.85);
    const totalLen = Math.min(width, height) * (0.14 + Math.random() * 0.24);
    const steps = 4;
    const pts = [{ x: originX, y: originY }];
    let curX = originX;
    let curY = originY;

    for (let s = 1; s <= steps; s += 1) {
      const stepAngle = baseAngle + (Math.random() - 0.5) * 0.45;
      const stepLen = totalLen / steps;
      curX += Math.cos(stepAngle) * stepLen;
      curY += Math.sin(stepAngle) * stepLen;
      pts.push({ x: curX, y: curY });
    }
    lines.push({ points: pts, primary: false });
  }

  return lines;
}

function drawHeroSword(ctx, tipX, tipY, angle, length, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(tipX, tipY);
  ctx.rotate(angle);

  const bladeLen = length * 0.72;
  const bladeHalfW = length * 0.048;
  const guardPos = -bladeLen;
  const hiltEnd = -length;

  ctx.shadowColor = "rgba(249, 115, 22, 0.75)";
  ctx.shadowBlur = 22;

  const upperGrad = ctx.createLinearGradient(0, 0, guardPos, -bladeHalfW);
  upperGrad.addColorStop(0, "#ffffff");
  upperGrad.addColorStop(0.35, "#dbeafe");
  upperGrad.addColorStop(0.8, "#60a5fa");
  upperGrad.addColorStop(1, "#2563eb");

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-bladeLen * 0.14, -bladeHalfW * 0.88);
  ctx.lineTo(guardPos, -bladeHalfW);
  ctx.lineTo(guardPos, 0);
  ctx.closePath();
  ctx.fillStyle = upperGrad;
  ctx.fill();

  const lowerGrad = ctx.createLinearGradient(0, 0, guardPos, bladeHalfW);
  lowerGrad.addColorStop(0, "#f8fafc");
  lowerGrad.addColorStop(0.4, "#93c5fd");
  lowerGrad.addColorStop(0.85, "#2563eb");
  lowerGrad.addColorStop(1, "#1e3a8a");

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-bladeLen * 0.14, bladeHalfW * 0.88);
  ctx.lineTo(guardPos, bladeHalfW);
  ctx.lineTo(guardPos, 0);
  ctx.closePath();
  ctx.fillStyle = lowerGrad;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-bladeLen * 0.14, -bladeHalfW * 0.88);
  ctx.lineTo(guardPos, -bladeHalfW);
  ctx.moveTo(0, 0);
  ctx.lineTo(-bladeLen * 0.14, bladeHalfW * 0.88);
  ctx.lineTo(guardPos, bladeHalfW);
  ctx.stroke();

  const veinGrad = ctx.createLinearGradient(-bladeLen * 0.08, 0, guardPos, 0);
  veinGrad.addColorStop(0, "#fef3c7");
  veinGrad.addColorStop(0.35, "#fbbf24");
  veinGrad.addColorStop(0.75, "#f97316");
  veinGrad.addColorStop(1, "#ea580c");

  ctx.strokeStyle = veinGrad;
  ctx.lineWidth = Math.max(2, length * 0.015);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-bladeLen * 0.07, 0);
  ctx.lineTo(guardPos + 2, 0);
  ctx.stroke();

  const guardWing = bladeHalfW * 2.55;
  const guardThick = length * 0.032;
  const guardGrad = ctx.createLinearGradient(
    guardPos,
    -guardWing,
    guardPos,
    guardWing,
  );
  guardGrad.addColorStop(0, "#ea580c");
  guardGrad.addColorStop(0.3, "#fbbf24");
  guardGrad.addColorStop(0.5, "#fef3c7");
  guardGrad.addColorStop(0.7, "#f97316");
  guardGrad.addColorStop(1, "#ea580c");

  ctx.beginPath();
  ctx.moveTo(guardPos + guardThick * 0.55, -guardWing);
  ctx.lineTo(guardPos - guardThick * 0.65, -guardWing * 0.55);
  ctx.lineTo(guardPos - guardThick * 0.9, 0);
  ctx.lineTo(guardPos - guardThick * 0.65, guardWing * 0.55);
  ctx.lineTo(guardPos + guardThick * 0.55, guardWing);
  ctx.lineTo(guardPos + guardThick * 0.2, guardWing * 0.45);
  ctx.lineTo(guardPos + guardThick * 0.45, 0);
  ctx.lineTo(guardPos + guardThick * 0.2, -guardWing * 0.45);
  ctx.closePath();
  ctx.fillStyle = guardGrad;
  ctx.strokeStyle = "#fff7ed";
  ctx.lineWidth = 0.9;
  ctx.fill();
  ctx.stroke();

  const gripHalfW = bladeHalfW * 0.62;
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#3b82f6";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  const gripX = hiltEnd + length * 0.045;
  const gripY = -gripHalfW;
  const gripW = guardPos - hiltEnd - length * 0.055;
  const gripH = gripHalfW * 2;
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(gripX, gripY, gripW, gripH, 3);
  } else {
    ctx.rect(gripX, gripY, gripW, gripH);
  }
  ctx.fill();
  ctx.stroke();

  const pommelRadius = bladeHalfW * 1.05;
  ctx.beginPath();
  ctx.arc(hiltEnd + pommelRadius, 0, pommelRadius, 0, Math.PI * 2);
  ctx.fillStyle = "#fbbf24";
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 1.4;
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function LandingIntro({ onComplete, onRevealStart }) {
  const { isDark } = useTheme();
  const isLight = !isDark;
  const overlayRef = useRef(null);
  const canvasRef = useRef(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onRevealStartRef = useRef(onRevealStart);
  const [phaseClass, setPhaseClass] = useState("");

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
  }, [onRevealStart]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current?.();
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const preventScroll = (e) => {
      e.preventDefault();
    };

    const preventScrollKeys = (e) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
          "Spacebar",
        ].includes(e.key)
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    window.addEventListener("keydown", preventScrollKeys);

    return () => {
      html.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      window.removeEventListener("keydown", preventScrollKeys);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      finishIntro();
      return undefined;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      finishIntro();
      return undefined;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const getViewportSize = () => {
      const overlay = overlayRef.current;
      const w = Math.max(
        1,
        Math.round(overlay?.clientWidth || window.innerWidth),
      );
      const h = Math.max(
        1,
        Math.round(
          overlay?.clientHeight ||
            window.visualViewport?.height ||
            window.innerHeight,
        ),
      );
      return { w, h };
    };

    const initialSize = getViewportSize();
    let width = initialSize.w;
    let height = initialSize.h;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const portraitImg = sharedPortraitImg || new Image();
    let isDisposed = false;

    const bgCanvas = document.createElement("canvas");
    const bgCtx = bgCanvas.getContext("2d");
    const sceneCanvas = document.createElement("canvas");
    const sceneCtx = sceneCanvas.getContext("2d");

    let assemblyTiles = [];
    let shards = [];
    let crackLines = [];
    const sparks = [];
    const trailPoints = [];

    const setupBuffers = (rebuildMesh = true) => {
      const size = getViewportSize();
      width = size.w;
      height = size.h;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bgCanvas.width = Math.floor(width * dpr);
      bgCanvas.height = Math.floor(height * dpr);
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintThemeBackground(bgCtx, width, height, dpr, isLight, portraitImg);

      sceneCanvas.width = Math.floor(width * dpr);
      sceneCanvas.height = Math.floor(height * dpr);
      sceneCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sceneCtx.drawImage(bgCanvas, 0, 0, width, height);
      paintCenteredName(sceneCtx, width, height, isLight, {
        charCount: FULL_NAME.length,
        cursorAlpha: 0,
        sheenProgress: -1,
        hatProgress: IS_CHRISTMAS_SEASON_ENABLED ? 1 : 0,
      });

      if (rebuildMesh) {
        assemblyTiles = buildAssemblyTiles(width, height);
        shards = buildShardMesh(width, height);
        crackLines = buildCrackLines(width, height);
      }
    };

    let shatterTriggered = false;

    const refreshPortraitBuffers = () => {
      if (!isDisposed && !completedRef.current) {
        setupBuffers(false);
        if (prefersReducedMotion) {
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(sceneCanvas, 0, 0, width, height);
        }
      }
    };

    if (!portraitImg.src) {
      portraitImg.src = homeImgSrc;
    }

    if (portraitImg.complete && portraitImg.naturalWidth > 0) {
      if (typeof portraitImg.decode === "function") {
        portraitImg.decode().then(refreshPortraitBuffers).catch(() => {});
      }
    } else {
      portraitImg.addEventListener("load", refreshPortraitBuffers, { once: true });
      if (typeof portraitImg.decode === "function") {
        portraitImg.decode().then(refreshPortraitBuffers).catch(() => {});
      }
    }

    setupBuffers(true);

    if (prefersReducedMotion) {
      ctx.drawImage(sceneCanvas, 0, 0, width, height);
      const fadeTimer = window.setTimeout(() => {
        setPhaseClass("is-fading");
        onRevealStartRef.current?.();
      }, 950);
      const doneTimer = window.setTimeout(() => {
        finishIntro();
      }, 1300);
      return () => {
        isDisposed = true;
        portraitImg.removeEventListener("load", refreshPortraitBuffers);
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
      };
    }

    let sparksSpawned = false;
    let hatBurstSpawned = false;
    let lastTime = performance.now();
    const startTime = lastTime;
    let rafId = null;

    const handleResize = () => {
      if (!shatterTriggered) {
        setupBuffers(true);
      }
    };
    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);

    const spawnSlashSparks = (x, y, count, burst = false) => {
      for (let i = 0; i < count; i += 1) {
        const angle = burst
          ? Math.random() * Math.PI * 2
          : Math.PI * 0.75 + (Math.random() - 0.5) * 1.9;
        const speed = burst
          ? 120 + Math.random() * 420
          : 80 + Math.random() * 240;
        sparks.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.5 + Math.random() * 2.8,
          life: 1,
          decay: 1.1 + Math.random() * 0.9,
          warm: Math.random() > 0.35,
        });
      }
    };

    const drawCrackOverlay = (intensity) => {
      if (intensity <= 0.01) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      crackLines.forEach((line) => {
        if (line.points.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(line.points[0].x, line.points[0].y);
        for (let i = 1; i < line.points.length; i += 1) {
          ctx.lineTo(line.points[i].x, line.points[i].y);
        }

        ctx.strokeStyle = line.primary
          ? `rgba(249, 115, 22, ${intensity * 0.75})`
          : `rgba(59, 130, 246, ${intensity * 0.5})`;
        ctx.lineWidth = line.primary ? 6 : 3;
        ctx.stroke();

        ctx.strokeStyle = line.primary
          ? `rgba(255, 251, 235, ${intensity * 0.95})`
          : `rgba(254, 243, 199, ${intensity * 0.8})`;
        ctx.lineWidth = line.primary ? 2 : 1.1;
        ctx.stroke();
      });

      ctx.restore();
    };

    const drawSlashRibbon = (elapsed) => {
      if (trailPoints.length < 2) return;
      const fadeOut =
        elapsed > SLASH_END_SEC
          ? clamp01(1 - (elapsed - SLASH_END_SEC) / 0.35)
          : 1;
      if (fadeOut <= 0.01) return;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 1; i < trailPoints.length; i += 1) {
        const p0 = trailPoints[i - 1];
        const p1 = trailPoints[i];
        const ratio = i / (trailPoints.length - 1);
        const alpha = ratio * fadeOut;

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(59, 130, 246, ${alpha * 0.42})`;
        ctx.lineWidth = 4 + ratio * 22;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(249, 115, 22, ${alpha * 0.72})`;
        ctx.lineWidth = 2 + ratio * 10;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
        ctx.lineWidth = Math.max(1.2, ratio * 3.8);
        ctx.stroke();
      }
      ctx.restore();
    };

    const updateAndDrawSparks = (dt) => {
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.96;
        s.vy = s.vy * 0.96 + 220 * dt;
        s.life -= s.decay * dt;

        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = clamp01(s.life);
        ctx.fillStyle = s.warm ? "#fbbf24" : "#60a5fa";
        ctx.shadowColor = s.warm ? "#f97316" : "#3b82f6";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + s.life * 0.6), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawAssemblyTiles = (elapsed) => {
      ctx.save();
      ctx.fillStyle = isLight ? "#f8fafc" : "#060913";
      ctx.fillRect(0, 0, width, height);

      assemblyTiles.forEach((tile) => {
        const localTime = clamp01((elapsed - tile.delay) / tile.duration);
        if (localTime <= 0) return;

        const eased = easeInOutQuart(localTime);
        const dx = tile.startX + (tile.cx - tile.startX) * eased;
        const dy = tile.startY + (tile.cy - tile.startY) * eased;
        const scale = 0.86 + eased * 0.14;

        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(tile.rotation * (1 - eased));
        ctx.scale(scale, scale);

        ctx.beginPath();
        ctx.moveTo(tile.pts[0].x - tile.cx, tile.pts[0].y - tile.cy);
        ctx.lineTo(tile.pts[1].x - tile.cx, tile.pts[1].y - tile.cy);
        ctx.lineTo(tile.pts[2].x - tile.cx, tile.pts[2].y - tile.cy);
        ctx.lineTo(tile.pts[3].x - tile.cx, tile.pts[3].y - tile.cy);
        ctx.closePath();
        ctx.clip();

        ctx.globalAlpha = 0.72 + eased * 0.28;
        const sx = Math.max(0, Math.floor(tile.minX * dpr));
        const sy = Math.max(0, Math.floor(tile.minY * dpr));
        const sw = Math.min(
          bgCanvas.width - sx,
          Math.ceil((tile.maxX - tile.minX) * dpr),
        );
        const sh = Math.min(
          bgCanvas.height - sy,
          Math.ceil((tile.maxY - tile.minY) * dpr),
        );
        if (sw > 0 && sh > 0) {
          ctx.drawImage(
            bgCanvas,
            sx,
            sy,
            sw,
            sh,
            tile.minX - tile.cx,
            tile.minY - tile.cy,
            tile.maxX - tile.minX,
            tile.maxY - tile.minY,
          );
        }
        ctx.restore();
      });
      ctx.restore();

      if (elapsed >= ASSEMBLY_END_SEC - 0.24) {
        ctx.save();
        ctx.globalAlpha = clamp01((elapsed - (ASSEMBLY_END_SEC - 0.24)) / 0.24);
        ctx.drawImage(bgCanvas, 0, 0, width, height);
        ctx.restore();
      }
    };

    const animate = (now) => {
      if (completedRef.current) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      ctx.clearRect(0, 0, width, height);

      // Phase 1: Irregular square tiles assemble into the theme-matched background
      if (elapsed < ASSEMBLY_END_SEC) {
        drawAssemblyTiles(elapsed);
      } else if (elapsed < HOLD_END_SEC) {
        // Phase 2: Typing Effect & Full Name Hold
        ctx.drawImage(bgCanvas, 0, 0, width, height);

        const typingElapsed = Math.max(0, elapsed - TYPE_START_SEC);
        const typedChars = Math.min(
          FULL_NAME.length,
          Math.floor(typingElapsed / CHAR_INTERVAL_SEC),
        );

        let cursorAlpha = 1;
        if (elapsed < TYPE_START_SEC) {
          cursorAlpha = elapsed / TYPE_START_SEC;
        } else if (elapsed > TYPE_END_SEC) {
          const postT = elapsed - TYPE_END_SEC;
          const blink = Math.sin(postT * Math.PI * 4) > -0.2 ? 1 : 0.2;
          cursorAlpha = blink * clamp01(1 - (postT - 0.12) / 0.28);
        }

        const sheenT =
          elapsed > TYPE_END_SEC + 0.08
            ? clamp01((elapsed - (TYPE_END_SEC + 0.08)) / 0.45)
            : -1;

        const hatProgress =
          IS_CHRISTMAS_SEASON_ENABLED && elapsed >= HAT_DROP_START_SEC
            ? clamp01((elapsed - HAT_DROP_START_SEC) / HAT_DROP_DURATION_SEC)
            : 0;

        if (
          IS_CHRISTMAS_SEASON_ENABLED &&
          !hatBurstSpawned &&
          hatProgress >= 0.65
        ) {
          hatBurstSpawned = true;
          const tempLayout = getNameLayout(ctx, width, height);
          spawnSlashSparks(tempLayout.finalAX, tempLayout.finalATopY, 10, true);
        }

        paintCenteredName(ctx, width, height, isLight, {
          charCount: typedChars,
          cursorAlpha,
          sheenProgress: sheenT,
          hatProgress,
        });
      } else if (elapsed < SHATTER_START_SEC) {
        // Phase 2: Sword strike & glowing fracture cracks across full plate
        const strikeT = clamp01(
          (elapsed - HOLD_END_SEC) / (SHATTER_START_SEC - HOLD_END_SEC),
        );
        const shake = strikeT > 0.45 ? (1 - strikeT) * 5 : 0;
        const shakeX = (Math.random() - 0.5) * shake;
        const shakeY = (Math.random() - 0.5) * shake;

        ctx.save();
        ctx.translate(shakeX, shakeY);
        ctx.drawImage(sceneCanvas, 0, 0, width, height);
        if (strikeT > 0.42) {
          drawCrackOverlay(clamp01((strikeT - 0.42) / 0.35));
        }
        ctx.restore();
      } else {
        // Phase 3: Shatter into flying crystal shards revealing Home page underneath
        if (!shatterTriggered) {
          shatterTriggered = true;
          setPhaseClass("is-shattering");
          onRevealStartRef.current?.();
        }

        const shatterElapsed = elapsed - SHATTER_START_SEC;
        let visibleShards = 0;

        for (let i = 0; i < shards.length; i += 1) {
          const shard = shards[i];
          const localTime = Math.max(0, shatterElapsed - shard.delay);

          if (localTime > 0) {
            shard.x += shard.vx * dt;
            shard.y += shard.vy * dt;
            shard.vy += shard.gravity * dt;
            shard.vx *= 0.992;
            shard.rot += shard.rotVel * dt;
            shard.tilt += shard.tiltVel * dt;
            if (localTime > 0.16) {
              shard.alpha -= shard.fadeRate * dt;
            }
          }

          if (shard.alpha <= 0.01) continue;
          visibleShards += 1;

          const tiltScale = Math.cos(shard.tilt);
          const safeScaleY =
            Math.sign(tiltScale || 1) * Math.max(0.16, Math.abs(tiltScale));

          ctx.save();
          ctx.globalAlpha = clamp01(shard.alpha);
          ctx.translate(shard.x, shard.y);
          ctx.rotate(shard.rot);
          ctx.scale(1, safeScaleY);

          ctx.beginPath();
          ctx.moveTo(shard.pts[0].x - shard.cx, shard.pts[0].y - shard.cy);
          ctx.lineTo(shard.pts[1].x - shard.cx, shard.pts[1].y - shard.cy);
          ctx.lineTo(shard.pts[2].x - shard.cx, shard.pts[2].y - shard.cy);
          ctx.closePath();
          ctx.clip();

          const sx = Math.max(0, Math.floor(shard.minX * dpr));
          const sy = Math.max(0, Math.floor(shard.minY * dpr));
          const sw = Math.min(
            sceneCanvas.width - sx,
            Math.ceil(shard.boxW * dpr),
          );
          const sh = Math.min(
            sceneCanvas.height - sy,
            Math.ceil(shard.boxH * dpr),
          );
          if (sw > 0 && sh > 0) {
            ctx.drawImage(
              sceneCanvas,
              sx,
              sy,
              sw,
              sh,
              sx / dpr - shard.cx,
              sy / dpr - shard.cy,
              sw / dpr,
              sh / dpr,
            );
          }

          ctx.strokeStyle = shard.warmEdge
            ? `rgba(251, 191, 36, ${clamp01(shard.alpha) * 0.42})`
            : `rgba(147, 197, 253, ${clamp01(shard.alpha) * 0.36})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.restore();
        }

        if (shatterElapsed < 0.22) {
          drawCrackOverlay(1 - shatterElapsed / 0.22);
        }

        if (visibleShards === 0 && sparks.length === 0) {
          finishIntro();
          return;
        }
      }

      // Sword sweep across diagonal after full name is displayed
      if (elapsed >= HOLD_END_SEC && elapsed <= SLASH_END_SEC + 0.38) {
        const slashProgress = clamp01(
          (elapsed - HOLD_END_SEC) / (SLASH_END_SEC - HOLD_END_SEC),
        );
        const easedSlash = easeInOutQuart(slashProgress);

        const p0x = width * 0.94;
        const p0y = height * 0.06;
        const p1x = width * 0.06;
        const p1y = height * 0.94;

        const arcBow =
          Math.sin(easedSlash * Math.PI) * Math.min(width, height) * 0.035;
        const tipX = p0x + (p1x - p0x) * easedSlash - arcBow;
        const tipY = p0y + (p1y - p0y) * easedSlash - arcBow;

        if (elapsed <= SLASH_END_SEC) {
          trailPoints.push({ x: tipX, y: tipY });
          if (trailPoints.length > 18) trailPoints.shift();

          if (slashProgress > 0.15 && slashProgress < 0.92) {
            spawnSlashSparks(tipX, tipY, 3, false);
          }

          if (!sparksSpawned && slashProgress >= 0.48) {
            sparksSpawned = true;
            spawnSlashSparks(width * 0.5, height * 0.5, 42, true);
          }
        }

        drawSlashRibbon(elapsed);

        if (elapsed <= SLASH_END_SEC + 0.08) {
          const swordAlpha =
            elapsed > SLASH_END_SEC
              ? clamp01(1 - (elapsed - SLASH_END_SEC) / 0.08)
              : clamp01(slashProgress * 6);
          const slashAngle = Math.atan2(p1y - p0y, p1x - p0x) - 0.12;
          const swordLength = Math.min(Math.max(width * 0.2, 180), 310);
          drawHeroSword(ctx, tipX, tipY, slashAngle, swordLength, swordAlpha);
        }

        if (slashProgress > 0.45 && slashProgress < 0.85) {
          const flashLife = 1 - Math.abs(slashProgress - 0.55) / 0.3;
          if (flashLife > 0) {
            const flashGrad = ctx.createRadialGradient(
              width * 0.5,
              height * 0.5,
              0,
              width * 0.5,
              height * 0.5,
              Math.min(width, height) * 0.38,
            );
            flashGrad.addColorStop(
              0,
              `rgba(255, 251, 235, ${flashLife * 0.36})`,
            );
            flashGrad.addColorStop(
              0.45,
              `rgba(249, 115, 22, ${flashLife * 0.18})`,
            );
            flashGrad.addColorStop(1, "rgba(37, 99, 235, 0)");
            ctx.fillStyle = flashGrad;
            ctx.fillRect(0, 0, width, height);
          }
        }
      }

      updateAndDrawSparks(dt);

      if (elapsed >= MAX_DURATION_SEC) {
        finishIntro();
        return;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      portraitImg.removeEventListener("load", refreshPortraitBuffers);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [finishIntro, isLight]);

  return (
    <div
      ref={overlayRef}
      className={`landing-intro-overlay ${phaseClass}`.trim()}
      role="region"
      aria-label="Welcome — Dhanaja V. Kulathunga"
    >
      <canvas ref={canvasRef} className="landing-intro-canvas" />
    </div>
  );
}

LandingIntro.propTypes = {
  onComplete: PropTypes.func.isRequired,
  onRevealStart: PropTypes.func,
};

export default LandingIntro;
