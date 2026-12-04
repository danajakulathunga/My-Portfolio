import {
  FaAndroid,
  FaCode,
  FaCss3Alt,
  FaFigma,
  FaHtml5,
  FaJava,
  FaJs,
  FaLayerGroup,
  FaMobileAlt,
  FaNodeJs,
  FaPython,
  FaReact,
  FaServer,
} from "react-icons/fa";
import {
  SiCplusplus,
  SiExpress,
  SiFlutter,
  SiKotlin,
  SiMongodb,
  SiNextdotjs,
  SiSpringboot,
} from "react-icons/si";
import { useSectionAnimation } from "../hooks/useSectionAnimation";

const SKILL_CATEGORIES = [
  {
    id: "frontend",
    title: "Frontend & UI/UX",
    subtitle: "Interactive interfaces & design systems",
    accent: "#f97316",
    CategoryIcon: FaLayerGroup,
    skills: [
      { name: "HTML", percent: 95, color: "#e34f26", Icon: FaHtml5 },
      { name: "CSS", percent: 92, color: "#3b82f6", Icon: FaCss3Alt },
      { name: "JavaScript", percent: 90, color: "#f7df1e", Icon: FaJs },
      { name: "React.js", percent: 90, color: "#38bdf8", Icon: FaReact },
      { name: "Next.js", percent: 82, color: "#f8fafc", Icon: SiNextdotjs },
      { name: "Figma", percent: 90, color: "#fb7185", Icon: FaFigma },
    ],
  },
  {
    id: "backend",
    title: "Backend & Databases",
    subtitle: "APIs, server architecture & data modeling",
    accent: "#2563eb",
    CategoryIcon: FaServer,
    skills: [
      { name: "Node.js", percent: 85, color: "#22c55e", Icon: FaNodeJs },
      { name: "Express.js", percent: 82, color: "#cbd5e1", Icon: SiExpress },
      { name: "MongoDB", percent: 84, color: "#10b981", Icon: SiMongodb },
      {
        name: "Java Spring Boot",
        percent: 78,
        color: "#6db33f",
        Icon: SiSpringboot,
      },
    ],
  },
  {
    id: "mobile",
    title: "Mobile App Development",
    subtitle: "Cross-platform & native Android apps",
    accent: "#fbbf24",
    CategoryIcon: FaMobileAlt,
    skills: [
      { name: "Flutter", percent: 84, color: "#38bdf8", Icon: SiFlutter },
      { name: "Kotlin", percent: 82, color: "#a855f7", Icon: SiKotlin },
      {
        name: "Android Development",
        percent: 85,
        color: "#3ddc84",
        Icon: FaAndroid,
      },
    ],
  },
  {
    id: "languages",
    title: "Core Languages",
    subtitle: "Object-oriented & algorithmic problem solving",
    accent: "#38bdf8",
    CategoryIcon: FaCode,
    skills: [
      { name: "Java", percent: 85, color: "#f97316", Icon: FaJava },
      { name: "Python", percent: 82, color: "#60a5fa", Icon: FaPython },
      { name: "C++", percent: 78, color: "#3b82f6", Icon: SiCplusplus },
    ],
  },
];

function About() {
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.08,
    rootMargin: "0px 0px -6% 0px",
  });

  return (
    <section
      id="about"
      ref={sectionRef}
      className={`section profile-section ${animateClass}`}
    >
      <div className="container profile-container">
        <div className="section-header">
          <span className="section-eyebrow-pill">Who I Am</span>
          <h2 className="section-title">
            My <span className="section-title-accent">Profile</span>
          </h2>
          <p className="section-subtitle">
            Combining full-stack software engineering, mobile development, and
            thoughtful UI/UX design.
          </p>
        </div>

        {/* Sub-topic 1: About Me with matching organic background shape */}
        <div className="profile-subblock">
          <div className="profile-subtopic-header">
            <span className="profile-subtopic-dot" aria-hidden="true" />
            <h3 className="profile-subtopic-title">About Me</h3>
          </div>

          <article className="about-shape-card">
            <svg
              className="about-shape-svg"
              viewBox="0 0 900 320"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="aboutShapeGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.22" />
                  <stop offset="48%" stopColor="#ea580c" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.24" />
                </linearGradient>
              </defs>
              <path
                d="M0,45 C140,-10 280,75 450,35 C620,-5 760,70 900,25 L900,320 L0,320 Z"
                fill="url(#aboutShapeGrad)"
              />
              <circle cx="815" cy="70" r="110" fill="#f97316" fillOpacity="0.1" />
              <circle cx="90" cy="260" r="130" fill="#2563eb" fillOpacity="0.12" />
            </svg>

            <div className="about-shape-content">
              <div className="about-bio-copy">
                <p className="about-intro-text">
                  I am an enthusiastic and hardworking undergraduate following a{" "}
                  <strong>BSc (Hons) in Information Technology</strong>,
                  specializing in IT at <strong>SLIIT University</strong>. I
                  have a strong foundation in programming and application
                  development, with hands-on experience in{" "}
                  <span className="about-accent-text">
                    Java, Python, C++, Kotlin, Flutter
                  </span>
                  , and full-stack web technologies such as HTML, CSS,
                  JavaScript, Next.js, and the MERN stack.
                </p>

                <p className="about-intro-text">
                  I&apos;m also skilled in Android app development using the
                  Android SDK and backend systems with Spring Boot. Eager to
                  gain real-world industry exposure, I am committed to applying
                  my skills in a dynamic team environment while continuously
                  learning and growing as a developer.
                </p>
              </div>

              <div className="about-highlights-col">
                <div className="about-highlight-pill">
                  <span className="about-highlight-kicker">University</span>
                  <span className="about-highlight-val">SLIIT · BSc (Hons) IT</span>
                </div>
                <div className="about-highlight-pill">
                  <span className="about-highlight-kicker">Focus Areas</span>
                  <span className="about-highlight-val">
                    Full-Stack · Mobile · UI/UX
                  </span>
                </div>
                <div className="about-highlight-pill">
                  <span className="about-highlight-kicker">Core Strength</span>
                  <span className="about-highlight-val">
                    Clean Code &amp; Product Design
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* Sub-topic 2: Technical & Creative Skills — Categorized 2x2 Bento Panels */}
        <div className="profile-subblock">
          <div className="profile-subtopic-header">
            <span
              className="profile-subtopic-dot profile-subtopic-dot--blue"
              aria-hidden="true"
            />
            <h3 className="profile-subtopic-title">
              Technical &amp; Creative Skills
            </h3>
          </div>

          <div className="skills-bento-grid">
            {SKILL_CATEGORIES.map((group) => {
              const CategoryIcon = group.CategoryIcon;
              return (
                <article
                  key={group.id}
                  className="skill-bento-panel"
                  style={{ "--bento-accent": group.accent }}
                >
                  <div className="skill-bento-header">
                    <div className="skill-bento-heading">
                      <span className="skill-bento-icon" aria-hidden="true">
                        <CategoryIcon />
                      </span>
                      <div>
                        <h4 className="skill-bento-title">{group.title}</h4>
                        <p className="skill-bento-sub">{group.subtitle}</p>
                      </div>
                    </div>
                    <span className="skill-bento-count">
                      {group.skills.length} Skills
                    </span>
                  </div>

                  <div className="skill-bento-items">
                    {group.skills.map((skill, idx) => {
                      const IconComponent = skill.Icon;
                      return (
                        <div
                          key={skill.name}
                          className="skill-stack-tile"
                          style={{
                            "--skill-color": skill.color,
                            "--skill-percent": `${skill.percent}%`,
                            "--skill-delay": `${idx * 65}ms`,
                          }}
                        >
                          <div className="skill-tile-top">
                            <span className="skill-icon-badge" aria-hidden="true">
                              <IconComponent />
                            </span>
                            <span className="skill-name">{skill.name}</span>
                            <span className="skill-percent-badge">
                              {skill.percent}%
                            </span>
                          </div>

                          <div
                            className="skill-progress-track"
                            role="progressbar"
                            aria-label={`${skill.name} proficiency`}
                            aria-valuenow={skill.percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <div className="skill-progress-fill" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
