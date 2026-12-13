import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaBriefcase,
  FaLayerGroup,
  FaMobileAlt,
  FaPalette,
  FaThLarge,
} from "react-icons/fa";
import {
  PROJECT_SLUG_BY_CATEGORY,
  projectsData,
} from "../data/projectsData";
import ProjectActionButtons from "../components/ProjectActionButtons";
import { useImageViewer } from "../context/ImageViewerContext";
import { useSectionAnimation } from "../hooks/useSectionAnimation";
import { preloadProjectGallery, preloadVideoStart } from "../utils/preloadUtils";
import { resolveRouteTarget } from "../utils/routeUtils";
import "../styles/project-screenshots.css";

function Projects() {
  const location = useLocation();
  const navigate = useNavigate();
  const { openImage } = useImageViewer();
  const resolved = resolveRouteTarget(location.pathname, location.hash);
  const [localCategory, setLocalCategory] = useState("all");
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.15,
    rootMargin: "0px",
  });

  const selectedCategory =
    resolved.projectCategory ||
    (resolved.modalProject &&
    localCategory !== "all" &&
    resolved.modalProject.category !== localCategory
      ? "all"
      : localCategory);

  const handleCategoryChange = (categoryValue) => {
    setLocalCategory(categoryValue);
    const slug = PROJECT_SLUG_BY_CATEGORY[categoryValue] || "all";
    navigate(slug === "all" ? "/projects" : `/projects/category/${slug}`, {
      state: { skipScroll: true },
    });
  };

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
      {
        value: "all",
        label: "All Projects",
        count: counts.all,
        accent: "#fbbf24",
        Icon: FaThLarge,
      },
      {
        value: "Full Stack Web Application",
        label: "Full Stack Web Application",
        count: counts["Full Stack Web Application"] || 0,
        accent: "#f97316",
        Icon: FaLayerGroup,
      },
      {
        value: "Mobile Application",
        label: "Mobile Application",
        count: counts["Mobile Application"] || 0,
        accent: "#38bdf8",
        Icon: FaMobileAlt,
      },
      {
        value: "UI Designs",
        label: "UI Designs",
        count: counts["UI Designs"] || 0,
        accent: "#fb7185",
        Icon: FaPalette,
      },
    ];
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "all") return projectsData;
    return projectsData.filter(
      (project) => project.category === selectedCategory,
    );
  }, [selectedCategory]);

  const handleScreenshotsClick = (project) => {
    navigate(`/projects/${project.slug}`, { state: { skipScroll: true } });
  };

  const handleVideoClick = (project) => {
    navigate(`/projects/${project.slug}?mode=video`, {
      state: { skipScroll: true },
    });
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

        {/* Category Filter Bar — Underline Navigation matching Technical Skills */}
        <div
          className="projects-filter-tabs"
          role="tablist"
          aria-label="Project categories"
        >
          {filterOptions.map((option) => {
            const CategoryIcon = option.Icon;
            const isActive = selectedCategory === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`projects-filter-tab ${isActive ? "is-active" : ""}`}
                style={{ "--filter-accent": option.accent }}
                onClick={() => handleCategoryChange(option.value)}
              >
                <span className="projects-filter-tab-content">
                  <CategoryIcon
                    className="projects-filter-tab-icon"
                    aria-hidden="true"
                  />
                  <span>{option.label}</span>
                  <span className="projects-filter-tab-count">
                    {option.count}
                  </span>
                </span>
                <span
                  className="projects-filter-tab-indicator"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <div className="projects-stage-layout">
          <div className="projects-grid">
          {filteredProjects.map((project, idx) => (
            <article
              key={project.id}
              id={`project-card-${project.id}`}
              data-slug={project.slug}
              className="project-card"
              onMouseEnter={() => preloadProjectGallery(project)}
              onFocus={() => preloadProjectGallery(project)}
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
                      onClick={() => handleVideoClick(project)}
                      onMouseEnter={() => preloadVideoStart(project.video)}
                      onFocus={() => preloadVideoStart(project.video)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleVideoClick(project);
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
                      onClick={(e) => {
                        e.stopPropagation();
                        const gallery = [
                          project.image,
                          ...(project.screenshots || []),
                        ]
                          .filter(
                            (src, idx, arr) =>
                              Boolean(src) && arr.indexOf(src) === idx,
                          )
                          .map((src, i) => ({
                            src,
                            alt:
                              i === 0
                                ? project.title
                                : `${project.title} screenshot ${i}`,
                          }));
                        openImage(project.image, project.title, e.currentTarget, {
                          source: "project",
                          gallery,
                          initialIndex: 0,
                        });
                      }}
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
                {project.roleNote && (
                  <div className="project-role-note">
                    <FaBriefcase
                      className="project-role-note-icon"
                      aria-hidden="true"
                    />
                    <span>{project.roleNote}</span>
                  </div>
                )}
                <div className="project-actions-wrap">
                  <ProjectActionButtons
                    project={project}
                    onScreenshotsClick={handleScreenshotsClick}
                    showGithub={Boolean(project.githubUrl)}
                  />
                </div>
              </div>
            </article>
          ))}
          </div>

          {/* Right vertical category indicators matching Technical Skills */}
          <div
            className="projects-vertical-indicators"
            aria-label="Quick project category navigation"
          >
            {filterOptions.map((option) => {
              const isActive = selectedCategory === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={`projects-indicator-dash ${isActive ? "is-active" : ""}`}
                  onClick={() => handleCategoryChange(option.value)}
                  aria-label={`Show ${option.label}`}
                  title={option.label}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Projects;
