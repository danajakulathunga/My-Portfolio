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
  const touchEndX = useRef(0);
  const videoRef = useRef(null);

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
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [detectedHasAudio, setDetectedHasAudio] = useState(true);

  const hasAudio = project?.hasAudio !== false && detectedHasAudio;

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

  const handleClose = useCallback(() => {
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
  }, [navigate, onClose, project]);

  const switchToVideo = useCallback(() => {
    if (!project?.video) return;
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsBuffering(true);
    setDetectedHasAudio(true);
    setMode("video");
    if (!onClose) {
      setSearchParams({ mode: "video" }, { replace: true });
    }
  }, [onClose, project, setSearchParams]);

  const switchToScreenshots = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setIsPlaying(false);
    setIsBuffering(false);
    setMode("screenshots");
    if (!onClose) {
      setSearchParams({}, { replace: true });
    }
  }, [onClose, setSearchParams]);

  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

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
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
  }, []);

  // Video listeners & autoplay whenever active mode is "video"
  useEffect(() => {
    if (mode !== "video" || !project?.video) return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    video.volume = volume;
    video.muted = !hasAudio || isMuted;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleLoadedMetadata = () => {
      setDuration(video.duration || 0);
      if (
        video.mozHasAudio === false ||
        (video.audioTracks && video.audioTracks.length === 0)
      ) {
        setDetectedHasAudio(false);
      }
    };
    const handleCanPlay = () => setIsBuffering(false);
    const handleWaiting = () => setIsBuffering(true);
    const handlePlay = () => {
      setIsPlaying(true);
      if (video.readyState >= 3) setIsBuffering(false);
    };
    const handlePause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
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
      video.pause();
    };
    // Only re-run when switching into/out of video mode or changing project
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, project?.id, project?.video]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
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
  }, [mode, next, prev, handleClose, togglePlayPause]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (mode !== "screenshots") return;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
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
        <div className="viewer-box viewer-box--empty">
          <div className="viewer-sidebar-top">
            <h2 className="viewer-title">Project not found</h2>
            <button
              type="button"
              className="viewer-close"
              onClick={handleClose}
              aria-label="Close viewer"
            >
              ✕
            </button>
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
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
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
            <div className="image-frame viewer-video-frame">
              <video
                ref={videoRef}
                src={project.video}
                poster={project.image}
                className="viewer-video-player"
                onClick={togglePlayPause}
                muted={!hasAudio || isMuted}
                preload="auto"
                playsInline
              >
                <track kind="captions" />
              </video>

              {isBuffering && (
                <div className="viewer-video-buffering" role="status" aria-label="Loading video">
                  <span className="viewer-video-spinner" aria-hidden="true" />
                </div>
              )}

              {!isPlaying && !isBuffering && (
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

              <div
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
                    <div
                      className="video-no-audio-badge"
                      role="status"
                      aria-label="No sound in this video"
                      title="This demo video has no audio track"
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
                    </div>
                  )}

                  <button
                    type="button"
                    className="video-control-btn"
                    onClick={handleFullscreen}
                    aria-label="Fullscreen video"
                    title="Fullscreen"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                      <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                    </svg>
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
            <button
              type="button"
              className="viewer-close"
              onClick={handleClose}
              aria-label={isVideoMode ? "Close video viewer" : "Close viewer"}
              title="Close (Esc)"
            >
              ✕
            </button>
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
              <div className="thumbnail-grid">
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
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="thumbnail-num">{i + 1}</span>
                  </button>
                ))}
              </div>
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
