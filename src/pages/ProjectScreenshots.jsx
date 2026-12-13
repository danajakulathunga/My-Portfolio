import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { createPortal } from "react-dom";
import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import PropTypes from "prop-types";
import { FaGithub, FaPlay } from "react-icons/fa";
import { MdPhotoLibrary } from "react-icons/md";
import { findProjectBySlugOrId, projectsData } from "../data/projectsData";
import { useImageViewer } from "../context/ImageViewerContext";
import { preloadImage, preloadVideoStart } from "../utils/preloadUtils";
import "../styles/project-screenshots.css";

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const QUALITY_PRESETS = [
  { id: "1080p", label: "1080p", height: 1080, isHd: true },
  { id: "720p", label: "720p", height: 720, isHd: true },
  { id: "480p", label: "480p", height: 480, isHd: false },
  { id: "360p", label: "360p", height: 360, isHd: false },
  { id: "240p", label: "240p", height: 240, isHd: false },
  { id: "144p", label: "144p", height: 144, isHd: false },
];

function getAutoQualityId(presets) {
  const fallback = presets[0]?.id || "720p";
  if (typeof navigator === "undefined") return fallback;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return fallback;
  if (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g") {
    return presets.find((p) => p.id === "240p")?.id || fallback;
  }
  if (conn.effectiveType === "3g") {
    return presets.find((p) => p.id === "480p")?.id || fallback;
  }
  return fallback;
}

function ThemedScrollArea({
  orientation = "vertical",
  shellClassName = "",
  scrollerClassName = "",
  trackClassName = "",
  thumbClassName = "",
  enableHorizontalWheel = false,
  children,
}) {
  const scrollRef = useRef(null);
  const trackRef = useRef(null);
  const thumbRef = useRef(null);
  const dragRef = useRef(null);
  const axisRef = useRef(null);
  const [axis, setAxis] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const syncThumb = useCallback(() => {
    const el = scrollRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!el) return;

    const maxScrollX = Math.max(0, el.scrollWidth - el.clientWidth);
    const maxScrollY = Math.max(0, el.scrollHeight - el.clientHeight);

    let nextAxis = null;
    if (orientation === "horizontal") {
      if (maxScrollX > 2) nextAxis = "x";
    } else if (orientation === "vertical") {
      if (maxScrollY > 2) nextAxis = "y";
    } else if (maxScrollX > 2) {
      nextAxis = "x";
    } else if (maxScrollY > 2) {
      nextAxis = "y";
    }

    if (axisRef.current !== nextAxis) {
      axisRef.current = nextAxis;
      setAxis(nextAxis);
    }

    if (!nextAxis || !track || !thumb) return;

    if (nextAxis === "x") {
      const trackW = track.clientWidth || 1;
      const thumbRatio = Math.max(
        0.16,
        Math.min(0.75, el.clientWidth / Math.max(1, el.scrollWidth)),
      );
      const thumbW = Math.max(32, thumbRatio * trackW);
      const usable = Math.max(1, trackW - thumbW);
      const left = (el.scrollLeft / maxScrollX) * usable;

      thumb.style.height = "";
      thumb.style.width = `${thumbW}px`;
      thumb.style.transform = `translate3d(${left}px, 0, 0)`;
    } else {
      const trackH = track.clientHeight || 1;
      const thumbRatio = Math.max(
        0.18,
        Math.min(0.75, el.clientHeight / Math.max(1, el.scrollHeight)),
      );
      const thumbH = Math.max(28, thumbRatio * trackH);
      const usable = Math.max(1, trackH - thumbH);
      const top = (el.scrollTop / maxScrollY) * usable;

      thumb.style.width = "";
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${top}px, 0)`;
    }
  }, [orientation]);

  useEffect(() => {
    const rafId = requestAnimationFrame(syncThumb);
    const el = scrollRef.current;
    if (!el) return () => cancelAnimationFrame(rafId);

    const ro = new ResizeObserver(syncThumb);
    ro.observe(el);
    window.addEventListener("resize", syncThumb, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", syncThumb);
    };
  }, [syncThumb, children]);

  useEffect(() => {
    if (!enableHorizontalWheel) return undefined;
    const el = scrollRef.current;
    if (!el) return undefined;

    const handleWheel = (e) => {
      if (axisRef.current !== "x") return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [enableHorizontalWheel]);

  useEffect(() => {
    const handleMove = (clientX, clientY) => {
      const drag = dragRef.current;
      const el = scrollRef.current;
      if (!drag || !el) return;

      if (drag.axis === "x") {
        const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
        const usable = Math.max(1, drag.trackSize - drag.thumbSize);
        const delta = clientX - drag.startCoord;
        el.scrollLeft = Math.min(
          maxScroll,
          Math.max(0, drag.startScroll + (delta / usable) * maxScroll),
        );
      } else {
        const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
        const usable = Math.max(1, drag.trackSize - drag.thumbSize);
        const delta = clientY - drag.startCoord;
        el.scrollTop = Math.min(
          maxScroll,
          Math.max(0, drag.startScroll + (delta / usable) * maxScroll),
        );
      }
    };

    const onMouseMove = (e) => {
      if (dragRef.current) handleMove(e.clientX, e.clientY);
    };
    const onTouchMove = (e) => {
      if (dragRef.current && e.touches[0]) {
        e.preventDefault();
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const stopDrag = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", stopDrag);
    window.addEventListener("touchcancel", stopDrag);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", stopDrag);
      window.removeEventListener("touchcancel", stopDrag);
    };
  }, []);

  const startDrag = (clientX, clientY) => {
    const el = scrollRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    const currentAxis = axisRef.current;
    if (!el || !track || !thumb || !currentAxis) return;

    const trackRect = track.getBoundingClientRect();
    const thumbRect = thumb.getBoundingClientRect();
    dragRef.current =
      currentAxis === "x"
        ? {
            axis: "x",
            startCoord: clientX,
            startScroll: el.scrollLeft,
            trackSize: trackRect.width,
            thumbSize: thumbRect.width,
          }
        : {
            axis: "y",
            startCoord: clientY,
            startScroll: el.scrollTop,
            trackSize: trackRect.height,
            thumbSize: thumbRect.height,
          };
    setIsDragging(true);
  };

  const handleTrackClick = (e) => {
    if (e.target !== trackRef.current) return;
    const el = scrollRef.current;
    const track = trackRef.current;
    const currentAxis = axisRef.current;
    if (!el || !track || !currentAxis) return;

    const rect = track.getBoundingClientRect();
    if (currentAxis === "x") {
      const ratio = Math.min(
        1,
        Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)),
      );
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      el.scrollTo({ left: ratio * maxScroll, behavior: "smooth" });
    } else {
      const ratio = Math.min(
        1,
        Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)),
      );
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      el.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
    }
  };

  const isScrollable = Boolean(axis);

  return (
    <div
      className={`${shellClassName}${isScrollable ? " is-scrollable" : ""}${axis === "x" ? " is-axis-x" : axis === "y" ? " is-axis-y" : ""}${isDragging ? " is-dragging" : ""}`.trim()}
    >
      <div
        ref={scrollRef}
        className={scrollerClassName}
        onScroll={syncThumb}
      >
        {children}
      </div>
      <div
        ref={trackRef}
        className={`${trackClassName}${isScrollable ? " is-visible" : ""}${axis === "x" ? " is-axis-x" : axis === "y" ? " is-axis-y" : ""}${isDragging ? " is-dragging" : ""}`.trim()}
        onClick={handleTrackClick}
        onTouchStart={(e) => {
          if (e.target === trackRef.current && e.touches[0]) {
            const rect = trackRef.current.getBoundingClientRect();
            const el = scrollRef.current;
            const currentAxis = axisRef.current;
            if (!el || !currentAxis) return;
            if (currentAxis === "x") {
              const ratio = Math.min(
                1,
                Math.max(0, (e.touches[0].clientX - rect.left) / Math.max(1, rect.width)),
              );
              const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
              el.scrollTo({ left: ratio * maxScroll, behavior: "smooth" });
            }
          }
        }}
        aria-hidden="true"
      >
        <div
          ref={thumbRef}
          className={thumbClassName}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            startDrag(e.clientX, e.clientY);
          }}
          onTouchStart={(e) => {
            if (!e.touches[0]) return;
            e.stopPropagation();
            startDrag(e.touches[0].clientX, e.touches[0].clientY);
          }}
        />
      </div>
    </div>
  );
}

ThemedScrollArea.propTypes = {
  orientation: PropTypes.oneOf(["vertical", "horizontal", "auto"]),
  shellClassName: PropTypes.string,
  scrollerClassName: PropTypes.string,
  trackClassName: PropTypes.string,
  thumbClassName: PropTypes.string,
  enableHorizontalWheel: PropTypes.bool,
  children: PropTypes.node.isRequired,
};

function ProjectScreenshots({
  projectId: propProjectId,
  initialMode = "screenshots",
  onClose,
}) {
  const { id, slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { openImage } = useImageViewer();
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const touchEndX = useRef(0);
  const touchEndY = useRef(0);
  const touchMovedRef = useRef(false);
  const videoRef = useRef(null);
  const qualityCanvasRef = useRef(null);
  const videoFrameRef = useRef(null);
  const controlsRef = useRef(null);
  const noAudioTimerRef = useRef(null);

  const project = useMemo(() => {
    if (propProjectId !== undefined && propProjectId !== null) {
      return projectsData.find((p) => p.id === Number(propProjectId));
    }
    return findProjectBySlugOrId(slug ?? id);
  }, [propProjectId, slug, id]);

  const queryMode = searchParams.get("mode");
  const resolvedInitialMode = queryMode || initialMode;

  const images = useMemo(() => {
    if (!project) return [];
    return project.screenshots?.length ? project.screenshots : [project.image];
  }, [project]);

  const [mode, setMode] = useState(() =>
    resolvedInitialMode === "video" && project?.video ? "video" : "screenshots",
  );
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    setMode(
      resolvedInitialMode === "video" && project?.video
        ? "video"
        : "screenshots",
    );
  }, [project?.id, project?.video, resolvedInitialMode]);

  // Preload adjacent slides for zero-latency next/prev switching
  useEffect(() => {
    if (mode !== "screenshots" || images.length <= 1) return;
    const nextIdx = (index + 1) % images.length;
    const prevIdx = (index - 1 + images.length) % images.length;
    const next2Idx = (index + 2) % images.length;
    preloadImage(images[nextIdx], { priority: "high" });
    preloadImage(images[prevIdx], { priority: "high" });
    if (images.length > 2) {
      preloadImage(images[next2Idx], { priority: "low" });
    }
  }, [index, images, mode]);

  // Video player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [detectedHasAudio, setDetectedHasAudio] = useState(true);
  const [showNoAudioNotice, setShowNoAudioNotice] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [selectedQuality, setSelectedQuality] = useState("auto");
  const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 });
  const [activeMenu, setActiveMenu] = useState(null);

  const playbackRateRef = useRef(playbackRate);
  useEffect(() => {
    playbackRateRef.current = playbackRate;
  }, [playbackRate]);

  const hasAudio = project?.hasAudio !== false && detectedHasAudio;
  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  const availableQualityPresets = useMemo(() => {
    if (!videoDimensions.height) return QUALITY_PRESETS;
    const maxAllowed = Math.max(720, Math.round(videoDimensions.height / 10) * 10 + 30);
    const filtered = QUALITY_PRESETS.filter((p) => p.height <= maxAllowed);
    return filtered.length ? filtered : [QUALITY_PRESETS[QUALITY_PRESETS.length - 1]];
  }, [videoDimensions.height]);

  const autoQualityId = useMemo(
    () => getAutoQualityId(availableQualityPresets),
    [availableQualityPresets],
  );

  const resolvedQualityId =
    selectedQuality === "auto" ? autoQualityId : selectedQuality;

  const resolvedQualityPreset = useMemo(
    () =>
      availableQualityPresets.find((p) => p.id === resolvedQualityId) ||
      availableQualityPresets[0],
    [availableQualityPresets, resolvedQualityId],
  );

  const isScaledQuality = Boolean(
    videoDimensions.width > 0 &&
      videoDimensions.height > 0 &&
      resolvedQualityPreset &&
      resolvedQualityPreset.height < videoDimensions.height - 20,
  );

  const clearNoAudioTimer = useCallback(() => {
    if (noAudioTimerRef.current) {
      window.clearTimeout(noAudioTimerRef.current);
      noAudioTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearNoAudioTimer(), [clearNoAudioTimer]);

  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  const next = useCallback(() => {
    if (!images.length) return;
    setIndex((i) => (i + 1) % images.length);
  }, [images.length]);

  const prev = useCallback(() => {
    if (!images.length) return;
    setIndex((i) => (i - 1 + images.length) % images.length);
  }, [images.length]);

  const exitFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
    setIsPseudoFullscreen(false);
  }, []);

  const handleClose = useCallback(() => {
    clearNoAudioTimer();
    setShowNoAudioNotice(false);
    setActiveMenu(null);
    exitFullscreen();
    if (videoRef.current) {
      videoRef.current.pause();
    }
    if (onClose) {
      onClose();
      return;
    }
    const targetId = project ? `project-card-${project.id}` : "projects";
    navigate("/projects", {
      state: { scrollTo: targetId, instant: true },
      replace: true,
    });
  }, [clearNoAudioTimer, exitFullscreen, navigate, onClose, project]);

  const switchToVideo = useCallback(() => {
    if (!project?.video) return;
    clearNoAudioTimer();
    setShowNoAudioNotice(false);
    setActiveMenu(null);
    setVideoError(false);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsBuffering(true);
    setDetectedHasAudio(true);
    setVideoDimensions({ width: 0, height: 0 });
    setPlaybackRate(1);
    setSelectedQuality("auto");
    setMode("video");
    if (!onClose) {
      setSearchParams({ mode: "video" }, { replace: true });
    }
  }, [clearNoAudioTimer, onClose, project, setSearchParams]);

  const switchToScreenshots = useCallback(() => {
    clearNoAudioTimer();
    setShowNoAudioNotice(false);
    setActiveMenu(null);
    exitFullscreen();
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setIsPlaying(false);
    setIsBuffering(false);
    setVideoError(false);
    setMode("screenshots");
    if (!onClose) {
      setSearchParams({}, { replace: true });
    }
  }, [clearNoAudioTimer, exitFullscreen, onClose, setSearchParams]);

  const handleSpeedChange = useCallback((speed) => {
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setActiveMenu(null);
  }, []);

  const handleQualityChange = useCallback((qualityId) => {
    setSelectedQuality(qualityId);
    setActiveMenu(null);
  }, []);

  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      setVideoError(false);
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleNoAudioClick = useCallback(() => {
    clearNoAudioTimer();
    setShowNoAudioNotice(true);
    noAudioTimerRef.current = window.setTimeout(() => {
      setShowNoAudioNotice(false);
      noAudioTimerRef.current = null;
    }, 3400);
  }, [clearNoAudioTimer]);

  const dismissNoAudioNotice = useCallback(() => {
    clearNoAudioTimer();
    setShowNoAudioNotice(false);
  }, [clearNoAudioTimer]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.muted || video.volume === 0) {
      video.muted = false;
      const nextVol = volume > 0 ? volume : 0.6;
      video.volume = nextVol;
      setVolume(nextVol);
      setIsMuted(false);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
  }, [volume]);

  const handleFullscreen = useCallback(() => {
    const frame = videoFrameRef.current;
    if (!frame) return;

    if (
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      isPseudoFullscreen
    ) {
      exitFullscreen();
      return;
    }

    if (typeof frame.requestFullscreen === "function") {
      frame.requestFullscreen().catch(() => {
        setIsPseudoFullscreen(true);
      });
    } else if (typeof frame.webkitRequestFullscreen === "function") {
      try {
        frame.webkitRequestFullscreen();
      } catch {
        setIsPseudoFullscreen(true);
      }
    } else {
      setIsPseudoFullscreen(true);
    }
  }, [exitFullscreen, isPseudoFullscreen]);

  useEffect(() => {
    const syncFullscreen = () => {
      const active = Boolean(
        document.fullscreenElement || document.webkitFullscreenElement,
      );
      setIsNativeFullscreen(active);
    };

    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
    };
  }, []);

  // Video listeners & autoplay whenever active mode is "video"
  useEffect(() => {
    if (mode !== "video" || !project?.video) return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    video.volume = volume;
    video.muted = !hasAudio || isMuted;
    video.playbackRate = playbackRateRef.current;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleLoadedMetadata = () => {
      setDuration(video.duration || 0);
      video.playbackRate = playbackRateRef.current;
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        setVideoDimensions({
          width: video.videoWidth,
          height: video.videoHeight,
        });
      }
      if (
        video.mozHasAudio === false ||
        (video.audioTracks && video.audioTracks.length === 0)
      ) {
        setDetectedHasAudio(false);
      }
    };
    const handleCanPlay = () => {
      setIsBuffering(false);
      setVideoError(false);
    };
    const handleWaiting = () => setIsBuffering(true);
    const handlePlay = () => {
      setIsPlaying(true);
      setVideoError(false);
      if (video.readyState >= 3) setIsBuffering(false);
    };
    const handlePause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };
    const handleVideoError = () => {
      setIsBuffering(false);
      setIsPlaying(false);
      setVideoError(true);
    };
    const handleOnlineRetry = () => {
      if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        setVideoError(false);
        setIsBuffering(true);
        video.load();
        video.play().catch(() => {
          setIsBuffering(false);
        });
      }
    };

    if (video.readyState < 3) {
      setIsBuffering(true);
    }

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("playing", handleCanPlay);
    video.addEventListener("waiting", handleWaiting);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("error", handleVideoError);
    window.addEventListener("online", handleOnlineRetry);

    video
      .play()
      .then(() => {
        setIsPlaying(true);
        if (video.readyState >= 3) setIsBuffering(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsBuffering(false);
      });

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("playing", handleCanPlay);
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("error", handleVideoError);
      window.removeEventListener("online", handleOnlineRetry);
      video.pause();
    };
    // Only re-run when switching into/out of video mode or changing project
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, project?.id, project?.video]);

  // Real-time canvas downsampling pipeline when a lower video quality is selected
  useEffect(() => {
    if (mode !== "video" || !isScaledQuality) return undefined;
    const video = videoRef.current;
    const canvas = qualityCanvasRef.current;
    if (!video || !canvas) return undefined;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return undefined;

    const targetH = resolvedQualityPreset.height;
    const aspect = videoDimensions.width / Math.max(1, videoDimensions.height);
    const targetW = Math.max(2, Math.round(targetH * aspect));
    canvas.width = targetW;
    canvas.height = targetH;

    let cancelled = false;
    let rafId = null;
    let vfcId = null;

    const drawFrame = () => {
      if (cancelled || video.readyState < 2) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = targetH >= 480 ? "medium" : "low";
      ctx.drawImage(video, 0, 0, targetW, targetH);
    };

    const scheduleLoop = () => {
      if (cancelled) return;
      drawFrame();
      if (video.paused || video.ended) return;

      if (typeof video.requestVideoFrameCallback === "function") {
        vfcId = video.requestVideoFrameCallback(scheduleLoop);
      } else {
        rafId = requestAnimationFrame(scheduleLoop);
      }
    };

    const handleStart = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (vfcId && typeof video.cancelVideoFrameCallback === "function") {
        video.cancelVideoFrameCallback(vfcId);
      }
      scheduleLoop();
    };

    drawFrame();
    if (!video.paused && !video.ended) {
      scheduleLoop();
    }

    video.addEventListener("play", handleStart);
    video.addEventListener("seeked", drawFrame);
    video.addEventListener("loadeddata", drawFrame);
    video.addEventListener("pause", drawFrame);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (vfcId && typeof video.cancelVideoFrameCallback === "function") {
        video.cancelVideoFrameCallback(vfcId);
      }
      video.removeEventListener("play", handleStart);
      video.removeEventListener("seeked", drawFrame);
      video.removeEventListener("loadeddata", drawFrame);
      video.removeEventListener("pause", drawFrame);
    };
  }, [
    mode,
    isScaledQuality,
    resolvedQualityPreset,
    videoDimensions.width,
    videoDimensions.height,
  ]);

  // Close Speed / Quality popover when clicking or tapping outside controls
  useEffect(() => {
    if (!activeMenu) return undefined;
    const handleOutside = (e) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [activeMenu]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (activeMenu) {
          setActiveMenu(null);
          return;
        }
        if (isFullscreen) {
          exitFullscreen();
          return;
        }
        handleClose();
        return;
      }

      if (mode === "video") {
        const video = videoRef.current;
        if (e.code === "Space") {
          e.preventDefault();
          togglePlayPause();
        } else if (e.key === "ArrowRight" && video) {
          e.preventDefault();
          video.currentTime = Math.min(
            video.currentTime + 5,
            video.duration || video.currentTime,
          );
        } else if (e.key === "ArrowLeft" && video) {
          e.preventDefault();
          video.currentTime = Math.max(video.currentTime - 5, 0);
        }
        return;
      }

      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, next, prev, handleClose, togglePlayPause, isFullscreen, exitFullscreen, activeMenu]);

  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
    touchEndX.current = touch.clientX;
    touchEndY.current = touch.clientY;
    touchMovedRef.current = false;
  };

  const handleTouchMove = (e) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchEndX.current = touch.clientX;
    touchEndY.current = touch.clientY;
    if (
      Math.abs(touchEndX.current - touchStartX.current) > 10 ||
      Math.abs(touchEndY.current - touchStartY.current) > 10
    ) {
      touchMovedRef.current = true;
    }
  };

  const handleTouchEnd = () => {
    if (mode !== "screenshots" || !touchMovedRef.current) return;
    touchMovedRef.current = false;
    const diffX = touchStartX.current - touchEndX.current;
    const diffY = touchStartY.current - touchEndY.current;
    if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY) * 1.15) {
      if (diffX > 0) next();
      else prev();
    }
  };

  const handleSeek = (e) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    video.currentTime = pos * duration;
  };

  const handleVolumeChange = (e) => {
    const video = videoRef.current;
    if (!video) return;
    const newVolume = Number.parseFloat(e.target.value);
    video.volume = newVolume;
    video.muted = newVolume === 0;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const formatTime = (seconds) => {
    if (!seconds || Number.isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!project) {
    return createPortal(
      <div className="viewer-backdrop" role="dialog" aria-label="Not found">
        <button
          type="button"
          className="viewer-close"
          onClick={handleClose}
          aria-label="Close viewer"
          title="Close (Esc)"
        >
          ✕
        </button>
        <div className="viewer-box viewer-box--empty">
          <div className="viewer-sidebar-top">
            <h2 className="viewer-title">Project not found</h2>
          </div>
          <p className="viewer-message">
            We couldn&apos;t locate that project. Return to projects.
          </p>
          <div className="viewer-actions">
            <button
              type="button"
              className="viewer-primary"
              onClick={handleClose}
            >
              Back to Projects
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  const isVideoMode = mode === "video" && Boolean(project.video);
  const progressPercent = isVideoMode
    ? duration > 0
      ? (currentTime / duration) * 100
      : 0
    : images.length > 0
      ? ((index + 1) / images.length) * 100
      : 100;
  const hasScreenshots = images.length > 0;

  return createPortal(
    <div
      className="viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={
        isVideoMode
          ? `${project.title} video demo`
          : `${project.title} screenshots`
      }
    >
      <button
        type="button"
        className="viewer-close"
        onClick={handleClose}
        aria-label={isVideoMode ? "Close video viewer" : "Close viewer"}
        title="Close (Esc)"
      >
        ✕
      </button>
      <div className="viewer-box">
        {/* Left Studio Stage — stays mounted across mode switches (zero fade) */}
        <div
          className={`viewer-stage${isVideoMode ? " viewer-stage--video" : ""}`}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="viewer-stage-glow" aria-hidden="true" />

          {isVideoMode ? (
            <div
              ref={videoFrameRef}
              className={`image-frame viewer-video-frame${isFullscreen ? " is-fullscreen" : ""}${isPseudoFullscreen ? " is-pseudo-fullscreen" : ""}`}
            >
              <div className="viewer-video-media-wrap">
                <video
                  ref={videoRef}
                  src={project.video}
                  poster={project.image}
                  className={`viewer-video-player${isScaledQuality ? " is-canvas-backed" : ""}`}
                  onClick={togglePlayPause}
                  muted={!hasAudio || isMuted}
                  preload="auto"
                  playsInline
                >
                  <track kind="captions" />
                </video>

                {isScaledQuality && (
                  <canvas
                    ref={qualityCanvasRef}
                    className="viewer-video-canvas"
                    onClick={togglePlayPause}
                    aria-label={`${project.title} video at ${resolvedQualityPreset.label}`}
                  />
                )}

                {isBuffering && !videoError && (
                  <div className="viewer-video-buffering" role="status" aria-label="Loading video">
                    <span className="viewer-video-spinner" aria-hidden="true" />
                  </div>
                )}

                {videoError && (
                  <div className="viewer-video-error-overlay" role="alert">
                    <p>Connection interrupted while loading video.</p>
                    <button
                      type="button"
                      className="viewer-video-retry-btn"
                      onClick={() => {
                        const video = videoRef.current;
                        if (!video) return;
                        setVideoError(false);
                        setIsBuffering(true);
                        video.load();
                        video.play().catch(() => setIsBuffering(false));
                      }}
                    >
                      Retry Video
                    </button>
                  </div>
                )}

                {!isPlaying && !isBuffering && !videoError && (
                  <button
                    type="button"
                    className="viewer-video-play-badge"
                    onClick={togglePlayPause}
                    aria-label="Play video"
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                )}

                {!hasAudio && showNoAudioNotice && (
                  <div
                    className="video-no-audio-toast"
                    role="status"
                    aria-live="polite"
                    onClick={dismissNoAudioNotice}
                  >
                    <span className="video-no-audio-toast-icon" aria-hidden="true">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                      </svg>
                    </span>
                    <span className="video-no-audio-toast-text">
                      No sound available — this demo video has no audio track.
                    </span>
                  </div>
                )}
              </div>

              <div
                ref={controlsRef}
                className="viewer-video-controls"
                role="toolbar"
                aria-label="Video controls"
              >
                <button
                  type="button"
                  className="video-progress-container"
                  onClick={handleSeek}
                  aria-label="Seek video"
                >
                  <div className="video-progress-bar">
                    <div
                      className="video-progress-filled"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </button>

                <div className="video-controls-bar">
                  <button
                    type="button"
                    className="video-control-btn"
                    onClick={togglePlayPause}
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="white"
                      >
                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                      </svg>
                    ) : (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="white"
                      >
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>

                  <span className="video-time">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>

                  <div style={{ flex: 1 }} />

                  {hasAudio ? (
                    <div className="video-volume-control">
                      <button
                        type="button"
                        className="video-control-btn"
                        onClick={toggleMute}
                        aria-label={isMuted ? "Unmute" : "Mute"}
                      >
                        {isMuted || volume === 0 ? (
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="white"
                          >
                            <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                          </svg>
                        ) : (
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="white"
                          >
                            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                          </svg>
                        )}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="video-volume-slider"
                        aria-label="Volume"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={`video-no-audio-badge${showNoAudioNotice ? " is-active" : ""}`}
                      onClick={handleNoAudioClick}
                      aria-label="No sound in this video. Tap for details."
                      aria-pressed={showNoAudioNotice}
                      title="No sound — tap for details"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                      </svg>
                      <span>No Sound</span>
                    </button>
                  )}

                  {/* Playback Speed Selector */}
                  <div className="video-menu-anchor">
                    {activeMenu === "speed" && (
                      <div
                        className="video-popover-menu"
                        role="menu"
                        aria-label="Playback speed"
                      >
                        <div className="video-popover-header">Speed</div>
                        <ThemedScrollArea
                          orientation="vertical"
                          shellClassName="video-popover-scroll-shell"
                          scrollerClassName="video-popover-scroll"
                          trackClassName="video-popover-scrollbar-track"
                          thumbClassName="video-popover-scrollbar-thumb"
                        >
                          {PLAYBACK_SPEEDS.map((speed) => {
                            const isSelected = playbackRate === speed;
                            return (
                              <button
                                key={speed}
                                type="button"
                                role="menuitemradio"
                                aria-checked={isSelected}
                                className={`video-popover-option${isSelected ? " is-selected" : ""}`}
                                onClick={() => handleSpeedChange(speed)}
                              >
                                <span>{speed === 1 ? "Normal" : `${speed}x`}</span>
                                {isSelected && (
                                  <span className="video-popover-check" aria-hidden="true">
                                    ✓
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </ThemedScrollArea>
                      </div>
                    )}
                    <button
                      type="button"
                      className={`video-control-btn video-control-pill${activeMenu === "speed" ? " is-open" : ""}`}
                      onClick={() =>
                        setActiveMenu((prev) => (prev === "speed" ? null : "speed"))
                      }
                      aria-haspopup="menu"
                      aria-expanded={activeMenu === "speed"}
                      aria-label={`Playback speed ${playbackRate}x`}
                      title="Playback Speed"
                    >
                      <span className="video-pill-label">{playbackRate}x</span>
                    </button>
                  </div>

                  {/* Video Quality Selector */}
                  <div className="video-menu-anchor">
                    {activeMenu === "quality" && (
                      <div
                        className="video-popover-menu video-popover-menu--quality"
                        role="menu"
                        aria-label="Video quality"
                      >
                        <div className="video-popover-header">Quality</div>
                        <ThemedScrollArea
                          orientation="vertical"
                          shellClassName="video-popover-scroll-shell"
                          scrollerClassName="video-popover-scroll"
                          trackClassName="video-popover-scrollbar-track"
                          thumbClassName="video-popover-scrollbar-thumb"
                        >
                          {availableQualityPresets.map((preset) => {
                            const isSelected = selectedQuality === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                role="menuitemradio"
                                aria-checked={isSelected}
                                className={`video-popover-option${isSelected ? " is-selected" : ""}`}
                                onClick={() => handleQualityChange(preset.id)}
                              >
                                <span className="video-quality-option-label">
                                  <span>{preset.label}</span>
                                  {preset.isHd && (
                                    <sup className="video-hd-tag">HD</sup>
                                  )}
                                </span>
                                {isSelected && (
                                  <span className="video-popover-check" aria-hidden="true">
                                    ✓
                                  </span>
                                )}
                              </button>
                            );
                          })}
                          <div className="video-popover-divider" aria-hidden="true" />
                          <button
                            type="button"
                            role="menuitemradio"
                            aria-checked={selectedQuality === "auto"}
                            className={`video-popover-option${selectedQuality === "auto" ? " is-selected" : ""}`}
                            onClick={() => handleQualityChange("auto")}
                          >
                            <span className="video-quality-option-label">
                              <span>Auto</span>
                              <span className="video-auto-sub">
                                ({resolvedQualityPreset?.label || "HD"})
                              </span>
                            </span>
                            {selectedQuality === "auto" && (
                              <span className="video-popover-check" aria-hidden="true">
                                ✓
                              </span>
                            )}
                          </button>
                        </ThemedScrollArea>
                      </div>
                    )}
                    <button
                      type="button"
                      className={`video-control-btn video-control-pill${activeMenu === "quality" ? " is-open" : ""}`}
                      onClick={() =>
                        setActiveMenu((prev) =>
                          prev === "quality" ? null : "quality",
                        )
                      }
                      aria-haspopup="menu"
                      aria-expanded={activeMenu === "quality"}
                      aria-label={`Video quality ${selectedQuality === "auto" ? `Auto (${resolvedQualityPreset?.label})` : resolvedQualityPreset?.label}`}
                      title="Video Quality"
                    >
                      <span className="video-pill-label">
                        {selectedQuality === "auto"
                          ? resolvedQualityPreset?.label || "Auto"
                          : resolvedQualityPreset?.label}
                      </span>
                      {resolvedQualityPreset?.isHd && (
                        <sup className="video-hd-tag video-hd-tag--btn">HD</sup>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    className="video-control-btn"
                    onClick={handleFullscreen}
                    aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen video"}
                    title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                        <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                        <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {images.length > 1 && (
                <button
                  type="button"
                  className="nav-btn nav-prev"
                  onClick={prev}
                  aria-label="Previous screenshot"
                >
                  ‹
                </button>
              )}

              <div className="image-frame">
                <img
                  src={images[index]}
                  alt={`${project.title} screenshot ${index + 1}`}
                  decoding="async"
                  onClick={(e) =>
                    openImage(
                      images[index],
                      `${project.title} screenshot ${index + 1}`,
                      e.currentTarget,
                      {
                        source: "project",
                        gallery: images.map((src, i) => ({
                          src,
                          alt: `${project.title} screenshot ${i + 1}`,
                        })),
                        initialIndex: index,
                        onIndexChange: setIndex,
                      },
                    )
                  }
                  title="Click to view full size"
                />
              </div>

              {images.length > 1 && (
                <button
                  type="button"
                  className="nav-btn nav-next"
                  onClick={next}
                  aria-label="Next screenshot"
                >
                  ›
                </button>
              )}
            </>
          )}
        </div>

        {/* Right Inspector Sidebar — stays mounted across mode switches */}
        <aside className="viewer-sidebar">
          <div className="viewer-sidebar-top">
            <span className="viewer-category-pill">{project.category}</span>
          </div>

          <h2 className="viewer-title">{project.title}</h2>
          <p className="viewer-desc">{project.description}</p>

          <div className="viewer-progress-block">
            <div className="viewer-progress-row">
              <span>{isVideoMode ? "Demo Video" : "Preview Gallery"}</span>
              <strong>
                {isVideoMode
                  ? `${formatTime(currentTime)} / ${formatTime(duration)}`
                  : `${index + 1} / ${images.length}`}
              </strong>
            </div>
            <div className="viewer-progress-track">
              <div
                className="viewer-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {isVideoMode ? (
            <>
              <ul className="project-tech">
                {project.tech.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div style={{ flex: 1 }} />
            </>
          ) : (
            images.length > 1 && (
              <ThemedScrollArea
                orientation="auto"
                shellClassName="thumbnail-scroll-shell"
                scrollerClassName="thumbnail-grid"
                trackClassName="thumbnail-scrollbar-track"
                thumbClassName="thumbnail-scrollbar-thumb"
                enableHorizontalWheel
              >
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`thumbnail ${i === index ? "active" : ""}`}
                    onClick={() => setIndex(i)}
                    aria-label={`View screenshot ${i + 1}`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${i + 1}`}
                      className="no-fullpage"
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="thumbnail-num">{i + 1}</span>
                  </button>
                ))}
              </ThemedScrollArea>
            )
          )}

          {(project.githubUrl ||
            (!isVideoMode && project.video) ||
            (isVideoMode && hasScreenshots)) && (
            <div className="viewer-sidebar-actions">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="viewer-action-btn viewer-action-btn--github"
                  title="View GitHub Repository"
                  aria-label={`Open ${project.title} GitHub repository`}
                >
                  <FaGithub className="viewer-action-icon" aria-hidden="true" />
                  <span>GitHub Repo</span>
                </a>
              )}

              {isVideoMode
                ? hasScreenshots && (
                    <button
                      type="button"
                      className="viewer-action-btn viewer-action-btn--switch"
                      onClick={switchToScreenshots}
                      title="View Project Screenshots"
                      aria-label={`View ${project.title} screenshots`}
                    >
                      <MdPhotoLibrary
                        className="viewer-action-icon"
                        aria-hidden="true"
                      />
                      <span>Screenshots</span>
                    </button>
                  )
                : project.video && (
                    <button
                      type="button"
                      className="viewer-action-btn viewer-action-btn--switch"
                      onClick={switchToVideo}
                      onMouseEnter={() => preloadVideoStart(project.video)}
                      onFocus={() => preloadVideoStart(project.video)}
                      title="Watch Video Demo"
                      aria-label={`Watch ${project.title} video demo`}
                    >
                      <FaPlay
                        className="viewer-action-icon"
                        aria-hidden="true"
                      />
                      <span>Video Demo</span>
                    </button>
                  )}
            </div>
          )}

          <div className="viewer-sidebar-footer">
            <span>
              {isVideoMode
                ? "Space to Play/Pause · ← / → Seek · Esc to close"
                : "Use ← / → arrows · Press Esc to close"}
            </span>
          </div>
        </aside>
      </div>
    </div>,
    document.body,
  );
}

ProjectScreenshots.propTypes = {
  projectId: PropTypes.number,
  initialMode: PropTypes.oneOf(["screenshots", "video"]),
  onClose: PropTypes.func,
};

export default ProjectScreenshots;
