import { FaWhatsapp } from "react-icons/fa";
import homeImg from "../assets/home_img.png";
import cvPdf from "../assets/my_CV/my_cv.pdf";
import { useSectionAnimation } from "../hooks/useSectionAnimation";
import { useTypewriter } from "../hooks/useTypewriter";
import { triggerSectionAnimation } from "../utils/animationUtils";
import { projectsData } from "../data/projectsData";
import { achievementsData } from "../data/achievementsData";

const HERO_ROLES = [
  "Full-Stack Developer",
  "UI / UX Engineer",
  "Mobile App Developer",
];

const HERO_SOCIAL_LINKS = [
  {
    name: "Instagram",
    url: "https://www.instagram.com/im_dana.__",
    accent: "#f97316",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    url: "https://github.com/danajakulathunga",
    accent: "#1e293b",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/danajakulathunga",
    featured: true,
    accent: "#1d4ed8",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    url: "https://www.facebook.com/share/1H4zRh6Emn/",
    accent: "#2563eb",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    url: "https://wa.me/94713169077",
    accent: "#16a34a",
    icon: <FaWhatsapp size={20} aria-hidden="true" />,
  },
];

function Home() {
  const { ref: sectionRef, animateClass } = useSectionAnimation({
    threshold: 0.15,
    rootMargin: "0px",
  });
  const animatedRole = useTypewriter(HERO_ROLES, 90, 45, 2000);

  const scrollToSection = (sectionId) => (event) => {
    event.preventDefault();
    const target = document.getElementById(sectionId);
    if (!target) return;

    triggerSectionAnimation(sectionId);

    const navbar = document.querySelector(".navbar");
    const navHeight = navbar?.offsetHeight || 0;
    const extra = window.matchMedia("(max-width: 768px)").matches ? 18 : 10;
    const offset = navHeight + extra;
    const y = target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top: y, behavior: "smooth" });
  };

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
      id="home"
      ref={sectionRef}
      className={`section hero-section ${animateClass}`}
    >
      <div className="hero-bg-effects" aria-hidden="true">
        <div className="hero-glow hero-glow--orange" />
        <div className="hero-glow hero-glow--blue" />
        <div className="hero-grid-overlay" />
      </div>

      <div className="container hero-container">
        <div className="hero-content">
          <div className="hero-eyebrow-row">
            <span className="hero-iam-label">I AM</span>
            <span className="hero-role-badge">
              <span className="hero-role-dot" aria-hidden="true" />
              <span className="hero-role-text">{animatedRole || "Full-Stack Developer"}</span>
              <span className="hero-role-cursor" aria-hidden="true" />
            </span>
          </div>

          <h1 className="hero-headline">
            <span className="hero-headline-line">Building Modern </span>
            <span className="hero-headline-line">
              <span className="hero-highlight hero-highlight--warm">
                Digital
              </span>{" "}
              Products &amp; Custom{" "}
            </span>
            <span className="hero-headline-line">
              Web{" "}
              <span className="hero-highlight hero-highlight--cool">
                Solutions!
              </span>
            </span>
          </h1>

          <p className="hero-description">
            I&apos;m <strong>Dhanaja V. Kulathunga</strong> — an IT undergraduate
            at SLIIT crafting responsive MERN stack web apps, Flutter mobile
            experiences, and intuitive UI/UX designs.
          </p>

          <div className="hero-actions">
            <a
              href="#contact"
              className="hero-btn hero-btn--primary"
              onClick={scrollToSection("contact")}
            >
              <span>Get in Touch</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>

            <button
              type="button"
              onClick={downloadCV}
              className="hero-btn hero-btn--secondary"
              title="Download My CV"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download CV</span>
            </button>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-visual-stage">
            {/* Organic gradient backdrop matching home_img.png palette */}
            <svg
              className="hero-blob-svg"
              viewBox="0 0 500 500"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="heroBlobGrad"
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
                  id="heroRingGrad"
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
                  id="heroPortraitClip"
                  clipPathUnits="objectBoundingBox"
                >
                  <path d="M 0,0 L 1,0 L 1,0.5345 L 0.928,0.5345 C 0.928,0.7491 0.716,0.8982 0.432,0.8982 C 0.204,0.8982 0.076,0.7345 0.076,0.5018 L 0,0.5018 Z" />
                </clipPath>
              </defs>
              <path
                d="M38,226 C38,118 108,66 186,66 C312,66 464,134 464,244 C464,362 358,444 216,444 C102,444 38,354 38,226 Z"
                fill="url(#heroBlobGrad)"
              />
              <path
                d="M202,52 C328,54 478,128 478,244 C478,288 468,326 450,358"
                fill="none"
                stroke="url(#heroRingGrad)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Portrait cutout framed cleanly into the lower contour of the blob */}
            <div className="hero-portrait-frame">
              <img
                src={homeImg}
                alt="Dhanaja V. Kulathunga"
                className="hero-portrait-img no-fullpage"
              />
            </div>

            {/* Floating stat badges using real portfolio counts */}
            <a
              href="#projects"
              onClick={scrollToSection("projects")}
              className="hero-stat-card hero-stat-card--left"
              aria-label={`${projectsData.length}+ Projects — View projects`}
            >
              <span className="hero-stat-value hero-stat-value--warm">
                {projectsData.length}+
              </span>
              <span className="hero-stat-label">Projects</span>
            </a>

            <a
              href="#achievements"
              onClick={scrollToSection("achievements")}
              className="hero-stat-card hero-stat-card--right"
              aria-label={`${achievementsData.length}+ Certifications — View achievements`}
            >
              <span className="hero-stat-value hero-stat-value--blue">
                {achievementsData.length}+
              </span>
              <span className="hero-stat-label">Certifications</span>
            </a>
          </div>

          {/* Curved Social Media Arc beneath portrait */}
          <div className="hero-social-arc" aria-label="Social media profiles">
            {HERO_SOCIAL_LINKS.map((social, idx) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`hero-social-btn hero-social-btn--pos-${idx} ${
                  social.featured ? "hero-social-btn--featured" : ""
                }`}
                style={{ "--hero-social-accent": social.accent }}
                aria-label={social.name}
                title={social.name}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Home;
