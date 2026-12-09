import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const EDGE_THRESHOLD_PX = 4;

function CustomScrollbar() {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const thumbRef = useRef(null);
  const dragStateRef = useRef(null);
  const metricsRef = useRef({
    visible: false,
    thumbHeightPct: 16,
  });
  const [isDragging, setIsDragging] = useState(false);

  const computeMetrics = useCallback((draggingOverride = false) => {
    const html = document.documentElement;
    const isLocked =
      html.style.overflow === "hidden" ||
      document.body.style.overflow === "hidden";

    const scrollTop = window.scrollY || html.scrollTop || 0;
    const clientHeight = window.innerHeight || html.clientHeight || 1;
    const scrollHeight = html.scrollHeight || clientHeight;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);

    const isAtTop = scrollTop <= EDGE_THRESHOLD_PX;
    const isAtBottom =
      maxScroll <= EDGE_THRESHOLD_PX * 2 ||
      scrollTop >= maxScroll - EDGE_THRESHOLD_PX;
    const scrollable = maxScroll > 24;

    const thumbHeightPct =
      scrollHeight > 0
        ? Math.max(10, Math.min(44, (clientHeight / scrollHeight) * 100))
        : 16;
    const scrollRatio =
      maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

    const visible =
      !isLocked &&
      scrollable &&
      (draggingOverride || (!isAtTop && !isAtBottom));

    metricsRef.current.visible = visible;
    metricsRef.current.thumbHeightPct = thumbHeightPct;

    const wrap = wrapRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;

    if (wrap) {
      wrap.classList.toggle("is-visible", visible);
      wrap.setAttribute("aria-hidden", String(!visible));
    }

    if (thumb && track) {
      const trackHeight = track.clientHeight || 1;
      const thumbPx = Math.max(44, (thumbHeightPct / 100) * trackHeight);
      const usableTrack = Math.max(0, trackHeight - thumbPx);
      const thumbTopPx = scrollRatio * usableTrack;
      thumb.style.height = `${thumbHeightPct}%`;
      thumb.style.transform = `translate3d(0, ${thumbTopPx}px, 0)`;
    }
  }, []);

  useEffect(() => {
    let rafId = null;

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        computeMetrics(Boolean(dragStateRef.current));
      });
    };

    scheduleUpdate();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    const observer = new MutationObserver(scheduleUpdate);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style"],
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [computeMetrics]);

  // Global mouse/touch drag listeners without pointer capture so CustomCursor keeps moving smoothly
  useEffect(() => {
    const handleMove = (clientY) => {
      const drag = dragStateRef.current;
      if (!drag) return;

      const html = document.documentElement;
      const maxScroll = Math.max(0, html.scrollHeight - window.innerHeight);
      const thumbPx = Math.max(44, (drag.thumbHeightPct / 100) * drag.trackHeight);
      const usableTrack = Math.max(1, drag.trackHeight - thumbPx);
      const deltaY = clientY - drag.startY;
      const nextScrollTop = Math.min(
        maxScroll,
        Math.max(0, drag.startScrollTop + (deltaY / usableTrack) * maxScroll),
      );

      window.scrollTo({ top: nextScrollTop, behavior: "instant" });
    };

    const onMouseMove = (e) => {
      if (!dragStateRef.current) return;
      handleMove(e.clientY);
    };

    const onTouchMove = (e) => {
      if (!dragStateRef.current || !e.touches[0]) return;
      e.preventDefault();
      handleMove(e.touches[0].clientY);
    };

    const stopDrag = () => {
      const drag = dragStateRef.current;
      if (!drag) return;
      document.documentElement.style.scrollBehavior = drag.prevScrollBehavior;
      dragStateRef.current = null;
      setIsDragging(false);
      computeMetrics(false);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("blur", stopDrag);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", stopDrag);
    window.addEventListener("touchcancel", stopDrag);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("blur", stopDrag);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", stopDrag);
      window.removeEventListener("touchcancel", stopDrag);
    };
  }, [computeMetrics]);

  const startDrag = (clientY) => {
    const track = trackRef.current;
    if (!track) return;

    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";

    dragStateRef.current = {
      startY: clientY,
      startScrollTop: window.scrollY || html.scrollTop || 0,
      trackHeight: track.getBoundingClientRect().height,
      thumbHeightPct: metricsRef.current.thumbHeightPct,
      prevScrollBehavior,
    };

    setIsDragging(true);
  };

  const handleThumbMouseDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    startDrag(e.clientY);
  };

  const handleThumbTouchStart = (e) => {
    if (!e.touches[0]) return;
    e.stopPropagation();
    startDrag(e.touches[0].clientY);
  };

  const handleTrackClick = (e) => {
    if (e.target !== trackRef.current) return;
    const track = trackRef.current;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    const clickRatio = Math.min(
      1,
      Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)),
    );
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({
      top: clickRatio * maxScroll,
      behavior: "smooth",
    });
  };

  return createPortal(
    <div
      ref={wrapRef}
      className={`custom-scrollbar-wrap${isDragging ? " is-dragging" : ""}`}
      aria-hidden="true"
    >
      <div
        ref={trackRef}
        className="custom-scrollbar-track"
        onClick={handleTrackClick}
      >
        <div
          ref={thumbRef}
          className="custom-scrollbar-thumb"
          role="button"
          tabIndex={-1}
          aria-label="Scroll page"
          style={{
            height: "16%",
            transform: "translate3d(0, 0, 0)",
          }}
          onMouseDown={handleThumbMouseDown}
          onTouchStart={handleThumbTouchStart}
        />
      </div>
    </div>,
    document.body,
  );
}

export default CustomScrollbar;
