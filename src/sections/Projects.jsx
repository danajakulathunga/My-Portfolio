import { useMemo, useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { projectsData } from "../data/projectsData";
import ProjectActionButtons from "../components/ProjectActionButtons";
import ProjectScreenshots from "../pages/ProjectScreenshots";
import { useSectionAnimation } from "../hooks/useSectionAnimation";
import "../styles/project-screenshots.css";

// Split Studio Video Modal using the exact same UI as the Screenshots Preview Box
const VideoPreviewModal = ({ project, videoSrc, onClose }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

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

  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const video = videoRef.current;
    if (video) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      if (video) {
        video.pause();
      }
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleLoadedMetadata = () => setDuration(video.duration || 0);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const video = videoRef.current;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.code === "Space") {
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
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, togglePlayPause]);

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

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return createPortal(
    <div
      className="viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} video demo`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="viewer-box">
        {/* Left Studio Stage */}
        <div className="viewer-stage">
          <div className="viewer-stage-glow" aria-hidden="true" />

          <div className="image-frame viewer-video-frame">
            <video
              ref={videoRef}
              src={videoSrc}
              poster={project.image}
              className="viewer-video-player"
              onClick={togglePlayPause}
              preload="metadata"
              playsInline
            >
              <track kind="captions" />
            </video>

            {!isPlaying && (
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

            <div className="viewer-video-controls" role="toolbar" aria-label="Video controls">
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
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>

                <span className="video-time">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>

                <div style={{ flex: 1 }} />

                <div className="video-volume-control">
                  <button
                    type="button"
                    className="video-control-btn"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted || volume === 0 ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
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
        </div>

        {/* Right Inspector Sidebar */}
        <aside className="viewer-sidebar">
          <div className="viewer-sidebar-top">
            <span className="viewer-category-pill">{project.category}</span>
            <button
              type="button"
              className="viewer-close"
              onClick={onClose}
              aria-label="Close video viewer"
              title="Close (Esc)"
            >
              ✕
            </button>
          </div>

          <h2 className="viewer-title">{project.title}</h2>
          <p className="viewer-desc">{project.description}</p>

          <div className="viewer-progress-block">
            <div className="viewer-progress-row">
              <span>Demo Video</span>
              <strong>
                {formatTime(currentTime)} / {formatTime(duration)}
              </strong>
            </div>
            <div className="viewer-progress-track">
              <div
                className="viewer-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <ul className="project-tech">
            {project.tech.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          <div style={{ flex: 1 }} />

          <div className="viewer-sidebar-footer">
            <span>Space to Play/Pause · ← / → Seek · Esc to close</span>
          </div>
        </aside>
      </div>
    </div>,
    document.body,
  );
};

VideoPreviewModal.propTypes = {
  project: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    tech: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  videoSrc: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
};

function Projects() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [screenshotProjectId, setScreenshotProjectId] = useState(null);
  const [videoModalProject, setVideoModalProject] = useState(null);
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.15,
    rootMargin: "0px",
  });

  const filterOptions = useMemo(() => {
    const counts = projectsData.reduce(
      (acc, project) => {
        acc.all += 1;
        acc[project.category] = (acc[project.category] || 0) + 1;
        return acc;
      },
      { all: 0 },
    );

    return [
      { value: "all", label: "All Projects", count: counts.all },
      {
        value: "Full Stack Web Application",
        label: "Full Stack Web Application",
        count: counts["Full Stack Web Application"] || 0,
      },
      {
        value: "Mobile Application",
        label: "Mobile Application",
        count: counts["Mobile Application"] || 0,
      },
      {
        value: "UI Designs",
        label: "UI Designs",
        count: counts["UI Designs"] || 0,
      },
    ];
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "all") return projectsData;
    return projectsData.filter(
      (project) => project.category === selectedCategory,
    );
  }, [selectedCategory]);

  const selectedOption =
    filterOptions.find((opt) => opt.value === selectedCategory) ||
    filterOptions[0];

  const handleScreenshotsClick = (project) => {
    setScreenshotProjectId(project.id);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`section projects-section ${animateClass}`}
    >
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">
            Featured <span className="section-title-accent">Projects</span>
          </h2>
          <p className="section-subtitle">
            Full-stack web platforms, mobile applications, and UI/UX case
            studies built with modern technologies.
          </p>
        </div>

        <div className="projects-filter">
          <button
            type="button"
            className={`filter-toggle ${isFilterOpen ? "open" : ""}`}
            onClick={() => setIsFilterOpen((prev) => !prev)}
            aria-haspopup="true"
            aria-expanded={isFilterOpen}
          >
            <span className="filter-value">{`${selectedOption.label} (${selectedOption.count})`}</span>
            <span className="filter-caret" aria-hidden="true">
              ▾
            </span>
          </button>

          {isFilterOpen && (
            <div className="filter-menu">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`filter-option ${
                    selectedCategory === option.value ? "active" : ""
                  }`}
                  onClick={() => {
                    setSelectedCategory(option.value);
                    setIsFilterOpen(false);
                  }}
                  aria-pressed={selectedCategory === option.value}
                >
                  <span className="option-label">{option.label}</span>
                  <span className="option-count">({option.count})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="projects-grid">
          {filteredProjects.map((project, idx) => (
            <article
              key={project.id}
              id={`project-card-${project.id}`}
              className="project-card"
            >
              {/* Sculpted organic background accent wave */}
              <svg
                className="project-card-shape-svg"
                viewBox="0 0 420 520"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id={`projectWaveGrad-${project.id}`}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#f97316" stopOpacity="0.18" />
                    <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,185 C95,140 215,235 315,180 C365,152 395,162 420,175 L420,520 L0,520 Z"
                  fill={`url(#projectWaveGrad-${project.id})`}
                />
                <circle
                  cx="365"
                  cy="55"
                  r="82"
                  fill="#f97316"
                  fillOpacity="0.09"
                />
                <circle
                  cx="55"
                  cy="470"
                  r="95"
                  fill="#2563eb"
                  fillOpacity="0.1"
                />
              </svg>

              <div className="project-media">
                <div className="project-media-top">
                  <span className="project-index-badge">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="project-category-badge">
                    {project.category}
                  </span>
                </div>
                <div className="project-media-frame">
                  {project.video ? (
                    <div
                      className="project-video-trigger"
                      onClick={() => setVideoModalProject(project)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setVideoModalProject(project);
                        }
                      }}
                      aria-label={`Play ${project.title} demo video`}
                    >
                      <img
                        src={project.image}
                        alt={project.title}
                        className="project-image no-fullpage"
                        data-no-zoom="true"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="project-video-overlay">
                        <span className="video-play-overlay" aria-hidden="true">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="white"
                            style={{ marginLeft: "2px" }}
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                        <span className="project-video-label">
                          Play the Video
                        </span>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={project.image}
                      alt={project.title}
                      className="project-image"
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 94vw, (max-width: 960px) 46vw, 24vw"
                    />
                  )}
                </div>
              </div>
              <div className="project-body">
                <h3 className="project-title">{project.title}</h3>
                <p className="project-description">{project.description}</p>
                <ul className="project-tech">
                  {project.tech.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <div className="project-actions-wrap">
                  <ProjectActionButtons
                    project={project}
                    onScreenshotsClick={handleScreenshotsClick}
                    showGithub={
                      project.title !== "SignIn/Signup UI Design" &&
                      project.title !==
                        "UI/UX Assessment – Event Management System" &&
                      project.title !==
                        "UI/UX Assessment 2 - Web-based document approval system's UI."
                    }
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {screenshotProjectId !== null && (
        <ProjectScreenshots
          projectId={screenshotProjectId}
          onClose={() => setScreenshotProjectId(null)}
        />
      )}

      {videoModalProject && videoModalProject.video && (
        <VideoPreviewModal
          project={videoModalProject}
          videoSrc={videoModalProject.video}
          onClose={() => setVideoModalProject(null)}
        />
      )}
    </section>
  );
}

export default Projects;
