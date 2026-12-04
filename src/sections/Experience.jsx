import { FaBriefcase, FaCalendarAlt, FaCheckCircle } from "react-icons/fa";
import { useSectionAnimation } from "../hooks/useSectionAnimation";

const RESPONSIBILITIES = [
  "Designing UI layouts, wireframes, and prototypes.",
  "Creating high-fidelity designs and user flows.",
  "Improving usability and accessibility.",
  "Designing promotional posters and advertisements.",
  "Collaborating on team-based design projects.",
];

const EXPERIENCE_SKILLS = [
  "Figma",
  "UI/UX Design",
  "Wireframing",
  "Prototyping",
  "User Flows",
  "Graphic Design",
];

function Experience() {
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.12,
    rootMargin: "0px",
  });

  return (
    <section
      id="experience"
      ref={sectionRef}
      className={`section experience-section ${animateClass}`}
    >
      <div className="container experience-container">
        <div className="section-header">
          <span className="section-eyebrow-pill">Career Journey</span>
          <h2 className="section-title">
            Work <span className="section-title-accent">Experience</span>
          </h2>
          <p className="section-subtitle">
            Applying human-centered design thinking and product craftsmanship in
            real-world team environments.
          </p>
        </div>

        <article className="experience-card">
          <div className="experience-card-glow" aria-hidden="true" />

          <div className="experience-header-row">
            <div className="experience-role-group">
              <div className="experience-company-icon" aria-hidden="true">
                <FaBriefcase />
              </div>
              <div>
                <span className="experience-status-pill">
                  <span className="experience-status-dot" aria-hidden="true" />
                  Current Internship
                </span>
                <h3 className="experience-role-title">UI/UX Design Intern</h3>
                <p className="experience-company-name">Gamage Recruiters</p>
              </div>
            </div>

            <div className="experience-duration-pill">
              <FaCalendarAlt aria-hidden="true" />
              <span>September 2026 – 2027 · 6-Month Internship</span>
            </div>
          </div>

          <div className="experience-body-grid">
            <div className="experience-about-col">
              <h4 className="experience-sublabel">About My Role</h4>
              <p className="experience-about-text">
                Gaining hands-on experience in creating user-friendly digital
                interfaces, interactive prototypes, and visually engaging
                designs.
              </p>

              <div className="experience-skills-block">
                <h4 className="experience-sublabel">Skills &amp; Tools</h4>
                <div className="experience-skills-list">
                  {EXPERIENCE_SKILLS.map((skill) => (
                    <span key={skill} className="experience-skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="experience-resp-col">
              <h4 className="experience-sublabel">Key Responsibilities</h4>
              <ul className="experience-resp-list">
                {RESPONSIBILITIES.map((item) => (
                  <li key={item} className="experience-resp-item">
                    <FaCheckCircle
                      className="experience-resp-icon"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export default Experience;
