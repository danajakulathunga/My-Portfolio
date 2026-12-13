import { useImageViewer } from "../context/ImageViewerContext";
import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { resolveRouteTarget } from "../utils/routeUtils";
import "../styles/image-fullpage-viewer.css";

const MAX_ZOOM = 10;
const DOUBLE_TAP_ZOOM = 2;

function ViewerContent({ image, zoom, updateZoom, handleClose }) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const hintTimerRef = useRef(null);
  const animTimerRef = useRef(null);
  const lastTapRef = useRef({ time: 0, x: 0, y: 0 });
  const lastTouchEndTimeRef = useRef(0);
  const suppressNextBackdropClickRef = useRef(false);
  const gestureRef = useRef(null);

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
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [isGesturing, setIsGesturing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const [showMobileHint, setShowMobileHint] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.innerWidth <= 960 ||
      window.matchMedia("(hover: none), (pointer: coarse)").matches
    );
  });

  // Synchronous refs so rapid wheel / drag / pinch events never read stale values
  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const galleryIndexRef = useRef(galleryIndex);

  const setZoomSync = useCallback(
    (nextZoom) => {
      const clamped = Math.max(1, Math.min(nextZoom, MAX_ZOOM));
      zoomRef.current = clamped;
      updateZoom(clamped);
      return clamped;
    },
    [updateZoom],
  );

  const setPanSync = useCallback((nextPan) => {
    panRef.current = nextPan;
    setPan(nextPan);
  }, []);

  useEffect(() => {
    galleryIndexRef.current = galleryIndex;
  }, [galleryIndex]);

  const hasProjectGallery = Boolean(gallery && gallery.length > 1);
  const activeItem = gallery ? gallery[galleryIndex] || gallery[0] : image;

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

  const clampPan = useCallback((nextPan, targetZoom) => {
    if (targetZoom <= 1.02) return { x: 0, y: 0 };
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img) return nextPan;

    const cw = container.clientWidth || window.innerWidth;
    const ch = container.clientHeight || window.innerHeight;
    const baseW = img.offsetWidth || img.clientWidth || cw;
    const baseH = img.offsetHeight || img.clientHeight || ch;

    const maxX = Math.max(0, (baseW * targetZoom - cw) / 2);
    const maxY = Math.max(0, (baseH * targetZoom - ch) / 2);

    return {
      x: Math.max(-maxX, Math.min(maxX, nextPan.x)),
      y: Math.max(-maxY, Math.min(maxY, nextPan.y)),
    };
  }, []);

  const resetZoomCentered = useCallback(
    (animate = true) => {
      if (animate) triggerZoomAnimation();
      setZoomSync(1);
      setPanSync({ x: 0, y: 0 });
    },
    [setPanSync, setZoomSync, triggerZoomAnimation],
  );

  const applyZoomAtPoint = useCallback(
    (targetZoom, clientX, clientY, animate = false) => {
      const clampedZoom = Math.max(1, Math.min(targetZoom, MAX_ZOOM));
      if (animate) triggerZoomAnimation();

      if (clampedZoom <= 1.02) {
        setZoomSync(1);
        setPanSync({ x: 0, y: 0 });
        return;
      }

      dismissMobileHint();

      const container = containerRef.current;
      if (!container) {
        setZoomSync(clampedZoom);
        return;
      }

      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const prevZoom = Math.max(1, zoomRef.current);
      const scaleRatio = clampedZoom / prevZoom;

      const nextPan = clampPan(
        {
          x: dx - (dx - panRef.current.x) * scaleRatio,
          y: dy - (dy - panRef.current.y) * scaleRatio,
        },
        clampedZoom,
      );

      setZoomSync(clampedZoom);
      setPanSync(nextPan);
    },
    [
      clampPan,
      dismissMobileHint,
      setPanSync,
      setZoomSync,
      triggerZoomAnimation,
    ],
  );

  const goToGalleryIndex = useCallback(
    (nextIdx) => {
      if (!gallery || gallery.length <= 1) return;
      const wrapped = (nextIdx + gallery.length) % gallery.length;
      dismissMobileHint();
      setSwipeOffsetX(0);
      setZoomSync(1);
      setPanSync({ x: 0, y: 0 });
      setGalleryIndex(wrapped);
      image?.meta?.onIndexChange?.(wrapped);
    },
    [dismissMobileHint, gallery, image?.meta, setPanSync, setZoomSync],
  );

  // Desktop mouse wheel zoom in/out
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const handleWheel = (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.85 : 1.18;
      const nextZoom = zoomRef.current * factor;
      applyZoomAtPoint(nextZoom, e.clientX, e.clientY, false);
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [applyZoomAtPoint]);

  // Keep pan centered/clamped on window resize
  useEffect(() => {
    const handleResize = () => {
      if (zoomRef.current <= 1.02) {
        setPanSync({ x: 0, y: 0 });
      } else {
        setPanSync(clampPan(panRef.current, zoomRef.current));
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clampPan, setPanSync]);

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

  // Desktop left-button drag ONLY moves image when zoomed (> 1x), staying put on release
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (zoomRef.current <= 1.02) return;
    if (e.target !== imgRef.current) return;

    e.preventDefault();
    setIsGesturing(true);
    gestureRef.current = {
      type: "mouse-pan",
      startX: e.clientX,
      startY: e.clientY,
      startPanX: panRef.current.x,
      startPanY: panRef.current.y,
      moved: false,
      startedOnImage: true,
    };
  };

  useEffect(() => {
    const onMouseMove = (e) => {
      const g = gestureRef.current;
      if (!g || g.type !== "mouse-pan") return;
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (Math.hypot(dx, dy) > 3) g.moved = true;
      setPanSync(
        clampPan(
          { x: g.startPanX + dx, y: g.startPanY + dy },
          zoomRef.current,
        ),
      );
    };

    const onMouseUp = () => {
      const g = gestureRef.current;
      if (g?.type !== "mouse-pan") return;
      if (g.moved || g.startedOnImage) {
        suppressNextBackdropClickRef.current = true;
        window.setTimeout(() => {
          suppressNextBackdropClickRef.current = false;
        }, 0);
      }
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
  }, [clampPan, setPanSync]);

  // Desktop double-click recycle: zoom in slightly (2x) <-> zoom out centered (1x)
  const handleImageDoubleClick = (e) => {
    e.stopPropagation();
    // Ignore synthetic dblclick fired by mobile browsers right after touch
    if (Date.now() - lastTouchEndTimeRef.current < 650) return;

    if (zoomRef.current > 1.02) {
      resetZoomCentered(true);
    } else {
      applyZoomAtPoint(DOUBLE_TAP_ZOOM, e.clientX, e.clientY, true);
    }
  };

  // Mobile Touch Gestures: Pinch Zoom, Double-Tap Zoom, 1-Finger Pan when zoomed, Swipe when unzoomed
  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      dismissMobileHint();
      setIsGesturing(true);
      setSwipeOffsetX(0);

      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const midX = (t0.clientX + t1.clientX) / 2;
      const midY = (t0.clientY + t1.clientY) / 2;

      gestureRef.current = {
        type: "pinch",
        startDist: Math.max(1, dist),
        startZoom: zoomRef.current,
        prevMidX: midX,
        prevMidY: midY,
      };
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      const isOnImage = e.target === imgRef.current;
      gestureRef.current = {
        type: zoomRef.current > 1.02 ? "pan" : "single",
        startX: t.clientX,
        startY: t.clientY,
        startPanX: panRef.current.x,
        startPanY: panRef.current.y,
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
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const midX = (t0.clientX + t1.clientX) / 2;
      const midY = (t0.clientY + t1.clientY) / 2;

      const rawZoom = g.startZoom * (dist / g.startDist);
      const nextZoom = Math.max(1, Math.min(rawZoom, MAX_ZOOM));

      const container = containerRef.current;
      if (container && nextZoom > 1.02) {
        const rect = container.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = midX - cx;
        const dy = midY - cy;
        const prevZoom = Math.max(1, zoomRef.current);
        const scaleRatio = nextZoom / prevZoom;

        const panX =
          dx - (dx - panRef.current.x) * scaleRatio + (midX - g.prevMidX);
        const panY =
          dy - (dy - panRef.current.y) * scaleRatio + (midY - g.prevMidY);

        setPanSync(clampPan({ x: panX, y: panY }, nextZoom));
      } else {
        setPanSync({ x: 0, y: 0 });
      }

      setZoomSync(nextZoom);
      g.prevMidX = midX;
      g.prevMidY = midY;
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      const dx = t.clientX - g.startX;
      const dy = t.clientY - g.startY;
      if (Math.hypot(dx, dy) > 8) {
        g.moved = true;
      }

      if (g.type === "pan" && zoomRef.current > 1.02) {
        e.preventDefault();
        setIsGesturing(true);
        setPanSync(
          clampPan(
            { x: g.startPanX + dx, y: g.startPanY + dy },
            zoomRef.current,
          ),
        );
        return;
      }

      if (
        g.type === "single" &&
        zoomRef.current <= 1.02 &&
        hasProjectGallery &&
        Math.abs(dx) > 10 &&
        Math.abs(dx) > Math.abs(dy) * 1.1
      ) {
        e.preventDefault();
        setIsGesturing(true);
        setSwipeOffsetX(dx * 0.45);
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
        type: zoomRef.current > 1.02 ? "pan" : "single",
        startX: t.clientX,
        startY: t.clientY,
        startPanX: panRef.current.x,
        startPanY: panRef.current.y,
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
      suppressNextBackdropClickRef.current = true;
      window.setTimeout(() => {
        suppressNextBackdropClickRef.current = false;
      }, 0);
      if (zoomRef.current <= 1.06) {
        resetZoomCentered(true);
      }
      gestureRef.current = null;
      return;
    }

    const changed = e.changedTouches[0];
    const endX = changed ? changed.clientX : g.startX;
    const endY = changed ? changed.clientY : g.startY;
    const dx = endX - g.startX;
    const dy = endY - g.startY;

    if (g.moved || g.isOnImage) {
      suppressNextBackdropClickRef.current = true;
      window.setTimeout(() => {
        suppressNextBackdropClickRef.current = false;
      }, 0);
    }

    // Horizontal swipe between project card images when unzoomed
    if (
      g.type === "single" &&
      zoomRef.current <= 1.02 &&
      hasProjectGallery &&
      Math.abs(dx) > 48 &&
      Math.abs(dx) > Math.abs(dy) * 1.15
    ) {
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
        if (zoomRef.current > 1.02) {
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

  const handleBackdropClick = (e) => {
    if (suppressNextBackdropClickRef.current) {
      suppressNextBackdropClickRef.current = false;
      return;
    }
    if (gestureRef.current?.moved) return;
    if (
      e.target === e.currentTarget ||
      e.target.classList.contains("fullpage-viewer-container")
    ) {
      handleClose();
    }
  };

  const imageStyle = {
    transform: `translate3d(${pan.x + swipeOffsetX}px, ${pan.y}px, 0) scale(${zoom})`,
    transformOrigin: "center center",
    transition: isGesturing
      ? "none"
      : isAnimating
        ? "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)"
        : "transform 0.12s ease-out",
  };

  return createPortal(
    <div
      className="fullpage-viewer-backdrop"
      ref={containerRef}
      onClick={handleBackdropClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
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
          className={`fullpage-viewer-image${zoom > 1.02 ? " is-zoomed" : ""}`}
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

      {showMobileHint && zoom <= 1.02 && (
        <div
          className="fullpage-viewer-mobile-toast-stack"
          onClick={(e) => {
            e.stopPropagation();
            dismissMobileHint();
          }}
        >
          {hasProjectGallery && (
            <div
              className="fullpage-viewer-mobile-toast fullpage-viewer-mobile-toast--swipe"
              role="status"
              aria-live="polite"
            >
              <span
                className="fullpage-viewer-toast-dot fullpage-viewer-toast-dot--blue"
                aria-hidden="true"
              />
              <span className="fullpage-viewer-toast-text">
                Swipe left or right to switch between project images
              </span>
              <span className="fullpage-viewer-toast-progress" aria-hidden="true" />
            </div>
          )}

          <div
            className="fullpage-viewer-mobile-toast"
            role="status"
            aria-live="polite"
          >
            <span className="fullpage-viewer-toast-dot" aria-hidden="true" />
            <span className="fullpage-viewer-toast-text">
              Double-tap or pinch to zoom · Drag to move · Double-tap or pinch in to reset
            </span>
            <span className="fullpage-viewer-toast-progress" aria-hidden="true" />
          </div>
        </div>
      )}

      {!showMobileHint && zoom > 1.02 && (
        <div className="fullpage-viewer-hint">
          {Math.round(zoom * 100)}% · Drag to move · Double-click or double-tap to reset
        </div>
      )}
    </div>,
    document.body,
  );
}

function ImageFullpageViewer() {
  const { image, closeImage, zoom, updateZoom } = useImageViewer();
  const location = useLocation();
  const navigate = useNavigate();

  const handleClose = useCallback(() => {
    closeImage();
    const resolved = resolveRouteTarget(location.pathname, location.hash);
    if (resolved.modalCert) {
      const basePath = location.pathname.startsWith("/achievements")
        ? "/achievements"
        : "/qualifications";
      navigate(basePath, { replace: true, state: { skipScroll: true } });
    }
  }, [closeImage, location.hash, location.pathname, navigate]);

  if (!image) return null;

  const viewerKey = `${image.src}::${image.meta?.initialIndex ?? 0}::${image.meta?.certSlug ?? ""}`;

  return (
    <ViewerContent
      key={viewerKey}
      image={image}
      zoom={zoom}
      updateZoom={updateZoom}
      handleClose={handleClose}
    />
  );
}

export default ImageFullpageViewer;
