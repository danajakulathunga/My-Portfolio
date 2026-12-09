import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaAndroid,
  FaBriefcase,
  FaCalendarAlt,
  FaCheckCircle,
  FaCode,
  FaCss3Alt,
  FaFigma,
  FaGithub,
  FaGraduationCap,
  FaHtml5,
  FaJava,
  FaJs,
  FaLayerGroup,
  FaMobileAlt,
  FaNodeJs,
  FaPython,
  FaReact,
  FaServer,
  FaThLarge,
} from "react-icons/fa";
import {
  SiExpress,
  SiFlutter,
  SiKotlin,
  SiMongodb,
  SiNextdotjs,
  SiSpringboot,
} from "react-icons/si";
import aboutImg from "../assets/about_img.webp";
import cvPdf from "../assets/my_CV/Dhanaja_Kulathunga_CV.pdf";
import { useSectionAnimation } from "../hooks/useSectionAnimation";
import { resolveRouteTarget } from "../utils/routeUtils";

const ABOUT_TABS = [
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
];

const EDUCATION_HIGHLIGHTS = [
  {
    number: "01",
    slug: "sliit-bsc-it",
    period: "2023 – 2027",
    title: "Higher Education",
    detail: "BSc (Hons) in IT Specializing in Information Technology",
    institution: "Sri Lanka Institute of Information Technology (SLIIT)",
  },
  {
    number: "02",
    slug: "gce-al",
    period: "2023",
    title: "GCE Advanced Level (A/L) – Commerce Stream with ICT",
    detail: null,
    institution: "Defense Services College, Colombo 02",
  },
  {
    number: "03",
    slug: "gce-ol",
    period: "2019",
    title: "GCE Ordinary Level (O/L)",
    detail: null,
    institution: "Defense Services College, Colombo 02",
  },
];

const EXPERIENCE_HIGHLIGHT = {
  status: "Current Internship",
  role: "UI/UX Design Intern",
  company: "Gamage Recruiters",
  period: "September 2026 – 2027 · 6-Month Internship",
  summary:
    "Gaining hands-on experience in creating user-friendly digital interfaces, interactive prototypes, and visually engaging designs.",
  responsibilities: [
    "Designing UI layouts, wireframes, and interactive prototypes.",
    "Creating high-fidelity designs and intuitive user flows.",
    "Improving product usability, accessibility, and visual polish.",
  ],
  tools: ["Figma", "UI/UX Design", "Wireframing", "Prototyping", "User Flows"],
};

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
      { name: "JavaScript", percent: 78, color: "#f7df1e", Icon: FaJs },
      { name: "React.js", percent: 90, color: "#38bdf8", Icon: FaReact },
      { name: "Next.js", percent: 72, color: "#f8fafc", Icon: SiNextdotjs },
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
      { name: "Express.js", percent: 74, color: "#cbd5e1", Icon: SiExpress },
      { name: "MongoDB", percent: 84, color: "#10b981", Icon: SiMongodb },
      {
        name: "Java Spring Boot",
        percent: 72,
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
      { name: "Kotlin", percent: 68, color: "#a855f7", Icon: SiKotlin },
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
    title: "Core Languages & Tools",
    subtitle: "Object-oriented programming & version control",
    accent: "#38bdf8",
    CategoryIcon: FaCode,
    skills: [
      { name: "Java", percent: 76, color: "#f97316", Icon: FaJava },
      { name: "Python", percent: 60, color: "#60a5fa", Icon: FaPython },
      { name: "GitHub", percent: 82, color: "#f8fafc", Icon: FaGithub },
    ],
  },
];

function About() {
  const location = useLocation();
  const navigate = useNavigate();
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.08,
    rootMargin: "0px 0px -6% 0px",
  });
  const resolved = resolveRouteTarget(location.pathname, location.hash);
  const [localTab, setLocalTab] = useState("about");
  const [localSkillSetId, setLocalSkillSetId] = useState("all");

  const activeTab = resolved.aboutTab || localTab;
  const activeSkillSetId = resolved.skillCategory || localSkillSetId;

  const handleAboutTabChange = (tabId) => {
    setLocalTab(tabId);
    navigate(tabId === "about" ? "/profile" : `/profile/${tabId}`, {
      state: { skipScroll: true },
    });
  };

  const handleSkillCategoryChange = (categoryId) => {
    setLocalSkillSetId(categoryId);
    navigate(categoryId === "all" ? "/skills" : `/skills/${categoryId}`, {
      state: { skipScroll: true },
    });
  };
  const allSkillsOption = {
    id: "all",
    title: "All Skills",
    subtitle: "Complete stack across frontend, backend, mobile & core tools",
    accent: "#fbbf24",
    CategoryIcon: FaThLarge,
    skills: SKILL_CATEGORIES.flatMap((group) => group.skills),
  };
  const skillFilterSets = [allSkillsOption, ...SKILL_CATEGORIES];
  const activeSkillSet =
    skillFilterSets.find((group) => group.id === activeSkillSetId) ||
    allSkillsOption;

  const downloadCV = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(cvPdf);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Dhanaja_V_Kulathunga_CV.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download CV:", error);
    }
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className={`section profile-section ${animateClass}`}
    >
      <div className="container profile-container">
        <div className="section-header">
          <h2 className="section-title">
            My <span className="section-title-accent">Profile</span>
          </h2>
          <p className="section-subtitle">
            Combining full-stack software engineering, mobile development, and
            thoughtful UI/UX design.
          </p>
        </div>

        {/* Sub-topic 1: Split About Showcase (Left: Portrait + Organic Blob | Right: Tabs & Details) */}
        <div className="about-showcase-grid">
          {/* Left Visual Column */}
          <div className="about-visual">
            <div className="about-visual-stage">
              <svg
                className="about-blob-svg"
                viewBox="0 0 540 500"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="aboutBlobGrad"
                    x1="10%"
                    y1="15%"
                    x2="88%"
                    y2="85%"
                  >
                    <stop offset="0%" stopColor="#f97316" />
                    <stop offset="38%" stopColor="#ea580c" />
                    <stop offset="68%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#1e40af" />
                  </linearGradient>
                  <linearGradient
                    id="aboutRingGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
                    <stop offset="50%" stopColor="#f97316" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.7" />
                  </linearGradient>
                  <clipPath
                    id="aboutPortraitClip"
                    clipPathUnits="objectBoundingBox"
                  >
                    <path d="M 0,0 L 1,0 L 1,0.488 L 0.9278,0.488 C 0.9278,0.724 0.7167,0.888 0.4315,0.888 C 0.2037,0.888 0.0759,0.708 0.0759,0.452 L 0,0.452 Z" />
                  </clipPath>
                </defs>

                {/* Fluid organic blob matching Home portrait & stat badge silhouette */}
                <path
                  d="M41,226 C41,118 117,66 201,66 C337,66 501,134 501,244 C501,362 387,444 233,444 C110,444 41,354 41,226 Z"
                  fill="url(#aboutBlobGrad)"
                />
                {/* Partial accent arc along one edge (not wrapping all the way around) */}
                <path
                  d="M218,52 C354,54 516,128 516,244 C516,288 505,326 486,358"
                  fill="none"
                  stroke="url(#aboutRingGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              <div className="about-portrait-frame">
                <img
                  src={aboutImg}
                  alt="Dhanaja V. Kulathunga working on a laptop"
                  className="about-portrait-img no-fullpage"
                  decoding="async"
                />
              </div>

              <button
                type="button"
                onClick={downloadCV}
                className="about-cv-float-btn"
                title="Download My CV"
              >
                <span className="about-cv-float-icon" aria-hidden="true">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </span>
                <span className="about-cv-float-text">Download CV</span>
                <span className="about-cv-float-badge" aria-hidden="true">
                  PDF
                </span>
              </button>
            </div>
          </div>

          {/* Right Details Column */}
          <div className="about-details-panel">
            <div
              className="about-tabs-row"
              role="tablist"
              aria-label="Profile details"
            >
              {ABOUT_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`about-tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`about-tabpanel-${tab.id}`}
                    className={`about-tab-btn ${isActive ? "is-active" : ""}`}
                    onClick={() => handleAboutTabChange(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === "about" && (
              <div
                key="about"
                id="about-tabpanel-about"
                role="tabpanel"
                aria-labelledby="about-tab-about"
                className="about-tab-panel"
              >
                <span className="about-kicker">About me</span>
                <h3 className="about-heading">Know More About Me</h3>

                <div className="about-bio-copy">
                  <p className="about-intro-text">
                    I am an enthusiastic and hardworking undergraduate following
                    a <strong>BSc (Hons) in Information Technology</strong>,
                    specializing in IT at <strong>SLIIT University</strong>. I
                    have a strong foundation in programming and application
                    development, with hands-on experience in{" "}
                    <span className="about-accent-text">
                      Java, Python, Kotlin, Flutter
                    </span>
                    , and full-stack web technologies such as HTML, CSS,
                    JavaScript, Next.js, and the MERN stack.
                  </p>

                  <p className="about-intro-text">
                    I&apos;m also skilled in Android app development using the
                    Android SDK and backend systems with Spring Boot. Eager to
                    gain real-world industry exposure, I am committed to
                    applying my skills in a dynamic team environment while
                    continuously learning and growing as a developer.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "education" && (
              <div
                key="education"
                id="about-tabpanel-education"
                role="tabpanel"
                aria-labelledby="about-tab-education"
                className="about-tab-panel"
              >
                <span className="about-kicker">Education</span>
                <h3 className="about-heading">Academic Background</h3>

                <div className="about-edu-list">
                  {EDUCATION_HIGHLIGHTS.map((edu) => (
                    <article
                      key={edu.number}
                      id={`about-edu-card-${edu.slug}`}
                      className="about-edu-card"
                    >
                      <div className="about-edu-icon" aria-hidden="true">
                        <FaGraduationCap />
                      </div>
                      <div className="about-edu-body">
                        <div className="about-edu-meta">
                          <span className="about-edu-num">{edu.number}</span>
                          <span className="about-edu-period">{edu.period}</span>
                        </div>
                        <h4 className="about-edu-title">{edu.title}</h4>
                        {edu.detail && (
                          <p className="about-edu-detail">{edu.detail}</p>
                        )}
                        <p className="about-edu-institution">
                          {edu.institution}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "experience" && (
              <div
                key="experience"
                id="about-tabpanel-experience"
                role="tabpanel"
                aria-labelledby="about-tab-experience"
                className="about-tab-panel"
              >
                <span className="about-kicker">Experience</span>
                <h3 className="about-heading">Industry &amp; Design Work</h3>

                <article id="about-experience-card" className="about-exp-card">
                  <div className="about-exp-header">
                    <div className="about-exp-role-row">
                      <span className="about-exp-icon" aria-hidden="true">
                        <FaBriefcase />
                      </span>
                      <div>
                        <span className="about-exp-status">
                          <span className="about-exp-dot" aria-hidden="true" />
                          {EXPERIENCE_HIGHLIGHT.status}
                        </span>
                        <h4 className="about-exp-role">
                          {EXPERIENCE_HIGHLIGHT.role}
                        </h4>
                        <p className="about-exp-company">
                          {EXPERIENCE_HIGHLIGHT.company}
                        </p>
                      </div>
                    </div>

                    <span className="about-exp-period">
                      <FaCalendarAlt aria-hidden="true" />
                      <span>{EXPERIENCE_HIGHLIGHT.period}</span>
                    </span>
                  </div>

                  <p className="about-exp-summary">
                    {EXPERIENCE_HIGHLIGHT.summary}
                  </p>

                  <ul className="about-exp-list">
                    {EXPERIENCE_HIGHLIGHT.responsibilities.map((item) => (
                      <li key={item} className="about-exp-list-item">
                        <FaCheckCircle
                          className="about-exp-check"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="about-exp-tools">
                    {EXPERIENCE_HIGHLIGHT.tools.map((tool) => (
                      <span key={tool} className="about-exp-tool-pill">
                        {tool}
                      </span>
                    ))}
                  </div>
                </article>
              </div>
            )}
          </div>
        </div>

        {/* Sub-topic 2: Technical Skills — Set-Based Interactive Card Grid */}
        <div id="skills" className="profile-subblock skills-showcase-block">
          <div className="skills-showcase-header">
            <div className="profile-subtopic-header">
              <span
                className="profile-subtopic-icon profile-subtopic-icon--blue"
                aria-hidden="true"
              >
                <FaCode />
              </span>
              <h3 className="profile-subtopic-title">Technical Skills</h3>
            </div>
            <p className="skills-showcase-subtitle">
              {activeSkillSet.subtitle} · Hover any card to view proficiency
            </p>
          </div>

          {/* Category Set Switcher — Underline Navigation */}
          <div
            className="skills-set-tabs"
            role="tablist"
            aria-label="Technical skill sets"
          >
            {skillFilterSets.map((group) => {
              const CategoryIcon = group.CategoryIcon;
              const isActive = group.id === activeSkillSet.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`skills-set-tab ${isActive ? "is-active" : ""}`}
                  style={{ "--set-accent": group.accent }}
                  onClick={() => handleSkillCategoryChange(group.id)}
                >
                  <span className="skills-set-tab-content">
                    <CategoryIcon
                      className="skills-set-tab-icon"
                      aria-hidden="true"
                    />
                    <span>{group.title}</span>
                    <span className="skills-set-tab-count">
                      {group.skills.length}
                    </span>
                  </span>
                  <span
                    className="skills-set-tab-indicator"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="skills-stage-layout">
            {/* Active Set Card Grid */}
            <div
              key={activeSkillSet.id}
              className="skills-cards-grid"
              role="tabpanel"
              aria-label={activeSkillSet.title}
            >
              {activeSkillSet.skills.map((skill, idx) => {
                const IconComponent = skill.Icon;
                const donutCircumference = 238.76;
                const donutOffset =
                  donutCircumference * (1 - skill.percent / 100);
                const donutGradId = `skillCardDonut-${activeSkillSet.id}-${idx}`;

                const skillSlug = skill.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/(^-|-$)/g, "");

                return (
                  <article
                    key={`${activeSkillSet.id}-${skill.name}`}
                    id={`skill-card-${skillSlug}`}
                    tabIndex={0}
                    className="skill-showcase-card"
                    style={{
                      "--skill-color": skill.color,
                      "--donut-offset": donutOffset,
                      "--card-delay": `${idx * 55}ms`,
                    }}
                    aria-label={`${skill.name}: ${skill.percent}% proficiency`}
                  >
                    {/* Default Face: Large Logo + Name */}
                    <div className="skill-card-front">
                      <span className="skill-card-logo" aria-hidden="true">
                        <IconComponent />
                      </span>
                      <h4 className="skill-card-title">{skill.name}</h4>
                    </div>

                    {/* Hover Face: Animated Donut Chart + Percentage */}
                    <div className="skill-card-hover">
                      <div className="skill-card-donut-box">
                        <svg
                          className="skill-card-donut-svg"
                          viewBox="0 0 100 100"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient
                              id={donutGradId}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop offset="0%" stopColor="#f97316" />
                              <stop offset="50%" stopColor="#fbbf24" />
                              <stop offset="100%" stopColor="#2563eb" />
                            </linearGradient>
                          </defs>
                          <circle
                            className="skill-card-donut-track"
                            cx="50"
                            cy="50"
                            r="38"
                          />
                          <circle
                            className="skill-card-donut-progress"
                            cx="50"
                            cy="50"
                            r="38"
                            stroke={`url(#${donutGradId})`}
                          />
                        </svg>
                        <span className="skill-card-donut-percent">
                          {skill.percent}%
                        </span>
                      </div>
                      <span className="skill-card-hover-name">
                        {skill.name}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Right vertical set indicators */}
            <div
              className="skills-vertical-indicators"
              aria-label="Quick skill set navigation"
            >
              {skillFilterSets.map((group) => {
                const isActive = group.id === activeSkillSet.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    className={`skills-indicator-dash ${isActive ? "is-active" : ""}`}
                    onClick={() => handleSkillCategoryChange(group.id)}
                    aria-label={`Show ${group.title}`}
                    title={group.title}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
