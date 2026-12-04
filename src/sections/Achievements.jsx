import { FaAward, FaGraduationCap } from "react-icons/fa";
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
          <span className="section-eyebrow-pill">Academic &amp; Credentials</span>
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
                <div className="certification-media">
                  <span className="certification-seal" aria-hidden="true">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="certification-badge" aria-hidden="true">
                    Verified
                  </span>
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
                <div className="certification-body">
                  <h4 className="certification-title">{cert.title}</h4>
                  <p className="certification-description">
                    {cert.description}
                  </p>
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
