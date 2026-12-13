import { useImageViewer } from "../context/ImageViewerContext";
import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { resolveRouteTarget } from "../utils/routeUtils";
import { preloadImage } from "../utils/preloadUtils";
import "../styles/image-fullpage-viewer.css";

const MAX_ZOOM = 10;
const DOUBLE_TAP_ZOOM = 2;

function ViewerContent({ image, updateZoom, closeImage }) {
  const location = useLocation();
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const hintTimerRef = useRef(null);
  const animTimerRef = useRef(null);
  const lastTapRef = useRef({ time: 0, x: 0, y: 0 });
  const lastTouchEndTimeRef = useRef(0);
  const gestureRef = useRef(null);
  const closingViaHistoryRef = useRef(false);

  const gallery = useMemo(() => {
    if (
      image?.meta?.source === "project" &&
      Array.isArray(image?.meta?.gallery) &&
      image.meta.gallery.length > 0
    ) {
      return image.meta.gallery;
    }
    return null;
  }, [image]);

  const initialIdx = useMemo(() => {
    if (!gallery) return 0;
    const raw = Number(image?.meta?.initialIndex ?? 0);
    if (Number.isNaN(raw)) return 0;
    return Math.max(0, Math.min(raw, gallery.length - 1));
  }, [gallery, image?.meta?.initialIndex]);

  const [galleryIndex, setGalleryIndex] = useState(initialIdx);
  // Single atomic transform state so zoom and pan always commit in the exact same render
  const [transform, setTransform] = useState({ zoom: 1, pan: { x: 0, y: 0 } });
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [isGesturing, setIsGesturing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Only show touch instruction messages on touch/mobile devices (never on desktop web)
  const [showMobileHint, setShowMobileHint] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(hover: none), (pointer: coarse)").matches;
  });

  const transformRef = useRef(transform);
  const galleryIndexRef = useRef(galleryIndex);

  const setTransformSync = useCallback(
    (nextZoom, nextPan) => {
      const clampedZoom = Math.max(1, Math.min(nextZoom, MAX_ZOOM));
      const resolved = {
        zoom: clampedZoom,
        pan: clampedZoom <= 1.02 ? { x: 0, y: 0 } : nextPan,
      };
      transformRef.current = resolved;
      setTransform(resolved);
      updateZoom(clampedZoom);
      return resolved;
    },
    [updateZoom],
  );

  useEffect(() => {
    galleryIndexRef.current = galleryIndex;
    if (gallery && gallery.length > 1) {
      const nextIdx = (galleryIndex + 1) % gallery.length;
      const prevIdx = (galleryIndex - 1 + gallery.length) % gallery.length;
      preloadImage(gallery[nextIdx].src, { priority: "high" });
      preloadImage(gallery[prevIdx].src, { priority: "high" });
    }
  }, [gallery, galleryIndex]);

  const hasProjectGallery = Boolean(gallery && gallery.length > 1);
  const activeItem = gallery ? gallery[galleryIndex] || gallery[0] : image;

  const performClose = useCallback(() => {
    closeImage();
    const resolved = resolveRouteTarget(location.pathname, location.hash);
    if (resolved.modalCert) {
      const basePath = location.pathname.startsWith("/achievements")
        ? "/achievements"
        : "/qualifications";
      navigate(basePath, { replace: true, state: { skipScroll: true } });
    }
  }, [closeImage, location.hash, location.pathname, navigate]);

  // Sync mobile/browser Back button so pressing Back closes fullscreen viewer and returns to preview box
  useEffect(() => {
    if (image?.meta?.certSlug) return undefined;

    const handlePopState = () => {
      closingViaHistoryRef.current = true;
      performClose();
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [image?.meta?.certSlug, performClose]);

  const handleClose = useCallback(() => {
    if (
      !image?.meta?.certSlug &&
      window.history.state?.fullpageImageViewer &&
      !closingViaHistoryRef.current
    ) {
      closingViaHistoryRef.current = true;
      window.history.back();
      return;
    }
    performClose();
  }, [image?.meta?.certSlug, performClose]);

  const dismissMobileHint = useCallback(() => {
    if (hintTimerRef.current) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    setShowMobileHint(false);
  }, []);

  // Auto-hide 5-second mobile instruction messages
  useEffect(() => {
    if (!showMobileHint) return undefined;
    hintTimerRef.current = window.setTimeout(() => {
      setShowMobileHint(false);
      hintTimerRef.current = null;
    }, 5000);
    return () => {
      if (hintTimerRef.current) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = null;
      }
    };
  }, [showMobileHint]);

  useEffect(
    () => () => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    },
    [],
  );

  const triggerZoomAnimation = useCallback(() => {
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    setIsAnimating(true);
    animTimerRef.current = window.setTimeout(() => {
      setIsAnimating(false);
      animTimerRef.current = null;
    }, 240);
  }, []);

  // Allow free panning anywhere in viewport while keeping at least 64px of image reachable
  const clampPan = useCallback((nextPan, targetZoom) => {
    if (targetZoom <= 1.02) return { x: 0, y: 0 };
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img) return nextPan;

    const cw = container.clientWidth || window.innerWidth;
    const ch = container.clientHeight || window.innerHeight;
    const baseW = img.offsetWidth || img.clientWidth || cw;
    const baseH = img.offsetHeight || img.clientHeight || ch;

    const maxX = Math.max(0, (cw + baseW * targetZoom) / 2 - 64);
    const maxY = Math.max(0, (ch + baseH * targetZoom) / 2 - 64);

    return {
      x: Math.max(-maxX, Math.min(maxX, nextPan.x)),
      y: Math.max(-maxY, Math.min(maxY, nextPan.y)),
    };
  }, []);

  const resetZoomCentered = useCallback(
    (animate = true) => {
      setIsGesturing(false);
      if (animate) {
        triggerZoomAnimation();
      } else {
        if (animTimerRef.current) {
          window.clearTimeout(animTimerRef.current);
          animTimerRef.current = null;
        }
        setIsAnimating(false);
      }
      setTransformSync(1, { x: 0, y: 0 });
    },
    [setTransformSync, triggerZoomAnimation],
  );

  const applyZoomAtPoint = useCallback(
    (targetZoom, clientX, clientY, animate = false) => {
      const clampedZoom = Math.max(1, Math.min(targetZoom, MAX_ZOOM));

      if (clampedZoom <= 1.02) {
        resetZoomCentered(animate);
        return;
      }

      if (animate) triggerZoomAnimation();
      dismissMobileHint();

      const container = containerRef.current;
      if (!container) {
        setTransformSync(clampedZoom, transformRef.current.pan);
        return;
      }

      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const prevZoom = Math.max(1, transformRef.current.zoom);
      const prevPan = transformRef.current.pan;
      const scaleRatio = clampedZoom / prevZoom;

      const nextPan = clampPan(
        {
          x: dx - (dx - prevPan.x) * scaleRatio,
          y: dy - (dy - prevPan.y) * scaleRatio,
        },
        clampedZoom,
      );

      setTransformSync(clampedZoom, nextPan);
    },
    [
      clampPan,
      dismissMobileHint,
      resetZoomCentered,
      setTransformSync,
      triggerZoomAnimation,
    ],
  );

  const goToGalleryIndex = useCallback(
    (nextIdx) => {
      if (!gallery || gallery.length <= 1) return;
      const wrapped = (nextIdx + gallery.length) % gallery.length;
      dismissMobileHint();
      setSwipeOffsetX(0);
      setIsGesturing(false);
      setIsAnimating(false);
      setTransformSync(1, { x: 0, y: 0 });
      setGalleryIndex(wrapped);
      image?.meta?.onIndexChange?.(wrapped);
    },
    [dismissMobileHint, gallery, image?.meta, setTransformSync],
  );

  // Desktop mouse wheel zoom in/out
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const handleWheel = (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.85 : 1.18;
      const nextZoom = transformRef.current.zoom * factor;
      applyZoomAtPoint(nextZoom, e.clientX, e.clientY, false);
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [applyZoomAtPoint]);

  // Keep pan centered/clamped on window resize
  useEffect(() => {
    const handleResize = () => {
      const current = transformRef.current;
      if (current.zoom <= 1.02) {
        setTransformSync(1, { x: 0, y: 0 });
      } else {
        setTransformSync(current.zoom, clampPan(current.pan, current.zoom));
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clampPan, setTransformSync]);

  // Keyboard navigation & background scroll lock
  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        handleClose();
      } else if (hasProjectGallery && e.key === "ArrowRight") {
        e.preventDefault();
        goToGalleryIndex(galleryIndexRef.current + 1);
      } else if (hasProjectGallery && e.key === "ArrowLeft") {
        e.preventDefault();
        goToGalleryIndex(galleryIndexRef.current - 1);
      } else if (
        ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Space", " "].includes(
          e.key,
        )
      ) {
        e.preventDefault();
      }
    };

    const preventBgScroll = (e) => {
      e.preventDefault();
    };

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("wheel", preventBgScroll, { passive: false });
    window.addEventListener("touchmove", preventBgScroll, { passive: false });

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("wheel", preventBgScroll);
      window.removeEventListener("touchmove", preventBgScroll);
    };
  }, [goToGalleryIndex, handleClose, hasProjectGallery]);

  // Desktop left-button drag ONLY moves image when zoomed (> 1x), staying exactly where released
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (transformRef.current.zoom <= 1.02) return;
    if (e.target !== imgRef.current) return;

    e.preventDefault();
    setIsGesturing(true);
    gestureRef.current = {
      type: "mouse-pan",
      startX: e.clientX,
      startY: e.clientY,
      startPanX: transformRef.current.pan.x,
      startPanY: transformRef.current.pan.y,
    };
  };

  useEffect(() => {
    const onMouseMove = (e) => {
      const g = gestureRef.current;
      if (!g || g.type !== "mouse-pan") return;
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const currentZoom = transformRef.current.zoom;
      setTransformSync(
        currentZoom,
        clampPan({ x: g.startPanX + dx, y: g.startPanY + dy }, currentZoom),
      );
    };

    const onMouseUp = () => {
      if (gestureRef.current?.type !== "mouse-pan") return;
      gestureRef.current = null;
      setIsGesturing(false);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("blur", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("blur", onMouseUp);
    };
  }, [clampPan, setTransformSync]);

  // Desktop double-click recycle: zoom in slightly (2x) <-> zoom out cleanly centered (1x)
  const handleImageDoubleClick = (e) => {
    e.stopPropagation();
    if (Date.now() - lastTouchEndTimeRef.current < 650) return;

    if (transformRef.current.zoom > 1.02) {
      resetZoomCentered(true);
    } else {
      applyZoomAtPoint(DOUBLE_TAP_ZOOM, e.clientX, e.clientY, true);
    }
  };

  // Native non-passive Mobile Touch Gestures on containerRef so e.preventDefault() always works
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const handleTouchStart = (e) => {
      // Allow UI buttons (Close, toast dismiss, etc.) to receive native taps
      if (
        e.target instanceof Element &&
        e.target.closest(
          ".fullpage-viewer-close, .fullpage-viewer-nav, .fullpage-viewer-mobile-toast",
        )
      ) {
        return;
      }

      if (e.touches.length === 2) {
        e.preventDefault();
        dismissMobileHint();
        setIsGesturing(true);
        setSwipeOffsetX(0);

        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(
          t1.clientX - t0.clientX,
          t1.clientY - t0.clientY,
        );
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;

        gestureRef.current = {
          type: "pinch",
          startDist: Math.max(1, dist),
          startZoom: transformRef.current.zoom,
          prevMidX: midX,
          prevMidY: midY,
        };
        return;
      }

      if (e.touches.length === 1) {
        const t = e.touches[0];
        const isOnImage = e.target === imgRef.current;
        gestureRef.current = {
          type: transformRef.current.zoom > 1.02 ? "pan" : "single",
          startX: t.clientX,
          startY: t.clientY,
          lastX: t.clientX,
          lastY: t.clientY,
          startPanX: transformRef.current.pan.x,
          startPanY: transformRef.current.pan.y,
          startTime: Date.now(),
          moved: false,
          isOnImage,
        };
      }
    };

    const handleTouchMove = (e) => {
      const g = gestureRef.current;
      if (!g) return;

      if (e.touches.length === 2 && g.type === "pinch") {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(
          t1.clientX - t0.clientX,
          t1.clientY - t0.clientY,
        );
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;

        const rawZoom = g.startZoom * (dist / g.startDist);
        const nextZoom = Math.max(1, Math.min(rawZoom, MAX_ZOOM));

        if (nextZoom > 1.02) {
          const rect = container.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = midX - cx;
          const dy = midY - cy;
          const prevZoom = Math.max(1, transformRef.current.zoom);
          const prevPan = transformRef.current.pan;
          const scaleRatio = nextZoom / prevZoom;

          const panX =
            dx - (dx - prevPan.x) * scaleRatio + (midX - g.prevMidX);
          const panY =
            dy - (dy - prevPan.y) * scaleRatio + (midY - g.prevMidY);

          setTransformSync(nextZoom, clampPan({ x: panX, y: panY }, nextZoom));
        } else {
          setTransformSync(1, { x: 0, y: 0 });
        }

        g.prevMidX = midX;
        g.prevMidY = midY;
        return;
      }

      if (e.touches.length === 1) {
        const t = e.touches[0];
        g.lastX = t.clientX;
        g.lastY = t.clientY;
        const dx = t.clientX - g.startX;
        const dy = t.clientY - g.startY;
        if (Math.hypot(dx, dy) > 8) {
          g.moved = true;
        }

        if (g.type === "pan" && transformRef.current.zoom > 1.02) {
          e.preventDefault();
          setIsGesturing(true);
          const currentZoom = transformRef.current.zoom;
          setTransformSync(
            currentZoom,
            clampPan({ x: g.startPanX + dx, y: g.startPanY + dy }, currentZoom),
          );
          return;
        }

        if (
          g.type === "single" &&
          transformRef.current.zoom <= 1.02 &&
          hasProjectGallery &&
          Math.abs(dx) > 10 &&
          Math.abs(dx) > Math.abs(dy) * 0.9
        ) {
          e.preventDefault();
          setIsGesturing(true);
          setSwipeOffsetX(dx * 0.48);
        }
      }
    };

    const handleTouchEnd = (e) => {
      lastTouchEndTimeRef.current = Date.now();
      const g = gestureRef.current;

      // Transitioning from 2-finger pinch to 1 finger remaining
      if (e.touches.length === 1 && g?.type === "pinch") {
        const t = e.touches[0];
        gestureRef.current = {
          type: transformRef.current.zoom > 1.02 ? "pan" : "single",
          startX: t.clientX,
          startY: t.clientY,
          startPanX: transformRef.current.pan.x,
          startPanY: transformRef.current.pan.y,
          startTime: Date.now(),
          moved: true,
          isOnImage: true,
        };
        return;
      }

      if (e.touches.length > 0) return;

      setIsGesturing(false);

      if (!g) return;

      if (g.type === "pinch") {
        if (transformRef.current.zoom <= 1.06) {
          resetZoomCentered(true);
        }
        gestureRef.current = null;
        return;
      }

      const changed = e.changedTouches[0];
      const endX = changed ? changed.clientX : (g.lastX ?? g.startX);
      const endY = changed ? changed.clientY : (g.lastY ?? g.startY);
      const dx = endX - g.startX;
      const dy = endY - g.startY;

      // Horizontal swipe between project card images when unzoomed
      if (
        g.type === "single" &&
        transformRef.current.zoom <= 1.02 &&
        hasProjectGallery &&
        Math.abs(dx) > 34 &&
        Math.abs(dx) > Math.abs(dy) * 0.9
      ) {
        e.preventDefault();
        if (dx < 0) {
          goToGalleryIndex(galleryIndexRef.current + 1);
        } else {
          goToGalleryIndex(galleryIndexRef.current - 1);
        }
        gestureRef.current = null;
        return;
      }

      setSwipeOffsetX(0);

      // Double-tap recycle on image: zoom in slightly (2x) <-> zoom out centered (1x)
      if (!g.moved && g.isOnImage && Date.now() - g.startTime < 280) {
        const now = Date.now();
        const prev = lastTapRef.current;
        if (
          now - prev.time < 320 &&
          Math.hypot(endX - prev.x, endY - prev.y) < 38
        ) {
          e.preventDefault();
          lastTapRef.current = { time: 0, x: 0, y: 0 };
          if (transformRef.current.zoom > 1.02) {
            resetZoomCentered(true);
          } else {
            applyZoomAtPoint(DOUBLE_TAP_ZOOM, endX, endY, true);
          }
          gestureRef.current = null;
          return;
        }
        lastTapRef.current = { time: now, x: endX, y: endY };
      }

      gestureRef.current = null;
    };

    container.addEventListener("touchstart", handleTouchStart, {
      passive: false,
    });
    container.addEventListener("touchmove", handleTouchMove, {
      passive: false,
    });
    container.addEventListener("touchend", handleTouchEnd, { passive: false });
    container.addEventListener("touchcancel", handleTouchEnd, {
      passive: false,
    });

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleTouchEnd);
      container.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [
    applyZoomAtPoint,
    clampPan,
    dismissMobileHint,
    goToGalleryIndex,
    hasProjectGallery,
    resetZoomCentered,
    setTransformSync,
  ]);

  const imageStyle = {
    transform: `translate3d(${transform.pan.x + swipeOffsetX}px, ${transform.pan.y}px, 0) scale(${transform.zoom})`,
    transformOrigin: "center center",
    transition: isGesturing
      ? "none"
      : isAnimating
        ? "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)"
        : "none",
  };

  return createPortal(
    <div
      className="fullpage-viewer-backdrop"
      ref={containerRef}
      role="dialog"
      aria-label="Full page image viewer"
    >
      <div
        className="fullpage-viewer-container"
        onMouseDown={handleMouseDown}
      >
        <img
          ref={imgRef}
          src={activeItem.src}
          alt={activeItem.alt}
          className={`fullpage-viewer-image${transform.zoom > 1.02 ? " is-zoomed" : ""}`}
          style={imageStyle}
          onDoubleClick={handleImageDoubleClick}
          draggable={false}
        />
      </div>

      {hasProjectGallery && (
        <div
          className="fullpage-viewer-counter"
          aria-live="polite"
        >
          <span>
            {galleryIndex + 1} / {gallery.length}
          </span>
        </div>
      )}

      {hasProjectGallery && (
        <>
          <button
            type="button"
            className="fullpage-viewer-nav fullpage-viewer-nav--prev"
            onClick={(e) => {
              e.stopPropagation();
              goToGalleryIndex(galleryIndex - 1);
            }}
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            type="button"
            className="fullpage-viewer-nav fullpage-viewer-nav--next"
            onClick={(e) => {
              e.stopPropagation();
              goToGalleryIndex(galleryIndex + 1);
            }}
            aria-label="Next image"
          >
            ›
          </button>
        </>
      )}

      <button
        type="button"
        className="fullpage-viewer-close"
        onClick={handleClose}
        aria-label="Close image viewer"
        title="Press Esc to close"
      >
        ✕
      </button>

      {showMobileHint && transform.zoom <= 1.02 && (
        <div
          className="fullpage-viewer-mobile-toast"
          role="status"
          aria-live="polite"
          onClick={(e) => {
            e.stopPropagation();
            dismissMobileHint();
          }}
        >
          <div className="fullpage-viewer-toast-row">
            <span className="fullpage-viewer-toast-dot" aria-hidden="true" />
            <span className="fullpage-viewer-toast-text">
              Double-tap or pinch to zoom · Drag to move · Double-tap or pinch in to reset
            </span>
          </div>
          {hasProjectGallery && (
            <div className="fullpage-viewer-toast-row fullpage-viewer-toast-row--swipe">
              <span
                className="fullpage-viewer-toast-dot fullpage-viewer-toast-dot--blue"
                aria-hidden="true"
              />
              <span className="fullpage-viewer-toast-text">
                Swipe left or right to switch between project images
              </span>
            </div>
          )}
          <span className="fullpage-viewer-toast-progress" aria-hidden="true" />
        </div>
      )}

      {!showMobileHint && transform.zoom > 1.02 && (
        <div className="fullpage-viewer-hint">
          {Math.round(transform.zoom * 100)}% · Drag to move · Double-click or double-tap to reset
        </div>
      )}
    </div>,
    document.body,
  );
}

function ImageFullpageViewer() {
  const { image, closeImage, updateZoom } = useImageViewer();

  if (!image) return null;

  const viewerKey = `${image.src}::${image.meta?.initialIndex ?? 0}::${image.meta?.certSlug ?? ""}`;

  return (
    <ViewerContent
      key={viewerKey}
      image={image}
      updateZoom={updateZoom}
      closeImage={closeImage}
    />
  );
}

export default ImageFullpageViewer;
