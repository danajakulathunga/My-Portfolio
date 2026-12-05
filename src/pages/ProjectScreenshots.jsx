import { useParams, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import PropTypes from "prop-types";
import { projectsData } from "../data/projectsData";
import { useImageViewer } from "../context/ImageViewerContext";
import "../styles/project-screenshots.css";

function ProjectScreenshots({ projectId: propProjectId, onClose }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openImage } = useImageViewer();
  const projectId = Number(propProjectId ?? id);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const project = useMemo(
    () => projectsData.find((p) => p.id === projectId),
    [projectId],
  );
  const images = useMemo(() => {
    if (!project) return [];
    return project.screenshots?.length ? project.screenshots : [project.image];
  }, [project]);

  const [index, setIndex] = useState(0);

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
    if (onClose) {
      onClose();
      return;
    }
    const targetId = project ? `project-card-${project.id}` : "projects";
    navigate("/", { state: { scrollTo: targetId, instant: true } });
  }, [navigate, onClose, project]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [next, prev, handleClose]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
      else prev();
    }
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

  const progressPercent =
    images.length > 0 ? ((index + 1) / images.length) * 100 : 100;

  return createPortal(
    <div
      className="viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} screenshots`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="viewer-box">
        {/* Left Studio Stage */}
        <div
          className="viewer-stage"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="viewer-stage-glow" aria-hidden="true" />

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
        </div>

        {/* Right Inspector Sidebar */}
        <aside className="viewer-sidebar">
          <div className="viewer-sidebar-top">
            <span className="viewer-category-pill">{project.category}</span>
            <button
              type="button"
              className="viewer-close"
              onClick={handleClose}
              aria-label="Close viewer"
              title="Close (Esc)"
            >
              ✕
            </button>
          </div>

          <h2 className="viewer-title">{project.title}</h2>
          <p className="viewer-desc">{project.description}</p>

          <div className="viewer-progress-block">
            <div className="viewer-progress-row">
              <span>Preview Gallery</span>
              <strong>
                {index + 1} / {images.length}
              </strong>
            </div>
            <div className="viewer-progress-track">
              <div
                className="viewer-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {images.length > 1 && (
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
                  />
                  <span className="thumbnail-num">{i + 1}</span>
                </button>
              ))}
            </div>
          )}

          <div className="viewer-sidebar-footer">
            <span>Use ← / → arrows · Press Esc to close</span>
          </div>
        </aside>
      </div>
    </div>,
    document.body,
  );
}

ProjectScreenshots.propTypes = {
  projectId: PropTypes.number,
  onClose: PropTypes.func,
};

export default ProjectScreenshots;
