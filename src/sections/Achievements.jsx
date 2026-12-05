import { FaAward, FaCheckCircle, FaGraduationCap } from "react-icons/fa";
import { achievementsData } from "../data/achievementsData";
import { useSectionAnimation } from "../hooks/useSectionAnimation";

const EDUCATION_ITEMS = [
  {
    number: "01",
    period: "2019",
    title: "GCE Ordinary Level (O/L)",
    institution: "Defense Services College, Colombo 02",
    detail: null,
  },
  {
    number: "02",
    period: "2023",
    title: "GCE Advanced Level (A/L) – Commerce Stream with ICT",
    institution: "Defense Services College, Colombo 02",
    detail: null,
  },
  {
    number: "03",
    period: "2023 - 2027",
    title: "Higher Education",
    detail: "BSc (Hons) in IT Specializing in Information Technology",
    institution: "Sri Lanka Institute of Information Technology (SLIIT)",
  },
];

function Achievements() {
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.08,
    rootMargin: "0px",
  });

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className={`section qualifications-section ${animateClass}`}
    >
      <div className="container qualifications-container">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-accent">Qualifications</span>
          </h2>
          <p className="section-subtitle">
            Academic milestones and verified professional certifications in
            software engineering, UI/UX, and mobile development.
          </p>
        </div>

        {/* Sub-topic 1: Education */}
        <div className="qualifications-subblock">
          <div className="qualifications-subtopic-header">
            <span className="qualifications-subtopic-icon" aria-hidden="true">
              <FaGraduationCap />
            </span>
            <h3 className="qualifications-subtopic-title">Education</h3>
          </div>

          <div className="education-timeline-grid">
            {EDUCATION_ITEMS.map((edu) => (
              <article key={edu.number} className="education-card">
                <div className="education-card-top">
                  <span className="education-index">{edu.number}</span>
                  <span className="education-period-pill">{edu.period}</span>
                </div>
                <h4 className="education-title">{edu.title}</h4>
                {edu.detail && (
                  <p className="education-degree">{edu.detail}</p>
                )}
                <p className="education-institution">{edu.institution}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Sub-topic 2: Certifications — Large Framed Gallery Showcase */}
        <div className="qualifications-subblock">
          <div className="qualifications-subtopic-header">
            <span
              className="qualifications-subtopic-icon qualifications-subtopic-icon--blue"
              aria-hidden="true"
            >
              <FaAward />
            </span>
            <h3 className="qualifications-subtopic-title">Certifications</h3>
          </div>

          <div className="certifications-grid">
            {achievementsData.map((cert, idx) => (
              <article key={cert.id} className="certification-card">
                {/* Soft flowing ribbon & crest glow backdrop (distinct from Project Cards) */}
                <svg
                  className="certification-card-bg-svg"
                  viewBox="0 0 420 500"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id={`certRibbonGrad-${cert.id}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.16" />
                      <stop offset="50%" stopColor="#f97316" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0.18" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,0 L420,0 L420,130 C320,175 185,95 0,165 Z"
                    fill={`url(#certRibbonGrad-${cert.id})`}
                  />
                  <ellipse
                    cx="365"
                    cy="445"
                    rx="125"
                    ry="90"
                    fill="#2563eb"
                    fillOpacity="0.09"
                  />
                  <ellipse
                    cx="45"
                    cy="65"
                    rx="95"
                    ry="75"
                    fill="#fbbf24"
                    fillOpacity="0.08"
                  />
                </svg>

                <div className="certification-media">
                  <div className="certification-media-top">
                    <span className="certification-seal" aria-hidden="true">
                      <svg
                        className="certification-seal-svg"
                        viewBox="0 0 100 100"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <linearGradient
                            id={`certSealGrad-${cert.id}`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#fbbf24" />
                            <stop offset="100%" stopColor="#f97316" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 45.21 9.13 Q 50 4 54.79 9.13 Q 59.58 14.26 66.29 12.21 Q 73 10.16 74.58 17 Q 76.16 23.84 83 25.42 Q 89.84 27 87.79 33.71 Q 85.74 40.42 90.87 45.21 Q 96 50 90.87 54.79 Q 85.74 59.58 87.79 66.29 Q 89.84 73 83 74.58 Q 76.16 76.16 74.58 83 Q 73 89.84 66.29 87.79 Q 59.58 85.74 54.79 90.87 Q 50 96 45.21 90.87 Q 40.42 85.74 33.71 87.79 Q 27 89.84 25.42 83 Q 23.84 76.16 17 74.58 Q 10.16 73 12.21 66.29 Q 14.26 59.58 9.13 54.79 Q 4 50 9.13 45.21 Q 14.26 40.42 12.21 33.71 Q 10.16 27 17 25.42 Q 23.84 23.84 25.42 17 Q 27 10.16 33.71 12.21 Q 40.42 14.26 45.21 9.13 Z"
                          fill={`url(#certSealGrad-${cert.id})`}
                          stroke="rgba(255, 247, 237, 0.78)"
                          strokeWidth="3"
                        />
                      </svg>
                      <span className="certification-seal-num">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </span>

                    <span className="certification-badge" aria-hidden="true">
                      <FaCheckCircle className="certification-badge-icon" />
                      <span>Verified</span>
                    </span>
                  </div>

                  <div className="certification-frame">
                    <img
                      src={
                        new URL(
                          `../assets/images/Achievements/${cert.image}`,
                          import.meta.url,
                        ).href
                      }
                      alt={cert.title}
                      className="certification-image"
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 92vw, (max-width: 1120px) 46vw, 32vw"
                    />
                  </div>
                </div>

                <div className="certification-body">
                  <h4 className="certification-title">{cert.title}</h4>
                  <p className="certification-description">
                    {cert.description}
                  </p>
                  <div className="certification-footer">
                    <button
                      type="button"
                      className="certification-view-btn"
                      onClick={(e) => {
                        const img = e.currentTarget
                          .closest(".certification-card")
                          ?.querySelector(".certification-image");
                        if (img) img.click();
                      }}
                    >
                      <svg
                        className="certification-view-icon"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="15 3 21 3 21 9" />
                        <polyline points="9 21 3 21 3 15" />
                        <line x1="21" y1="3" x2="14" y2="10" />
                        <line x1="3" y1="21" x2="10" y2="14" />
                      </svg>
                      <span>View Certificate</span>
                      <svg
                        className="certification-view-arrow"
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Achievements;
