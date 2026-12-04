import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { triggerSectionAnimation } from "../utils/animationUtils";

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "about", label: "Profile" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Qualifications" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

function Navbar() {
  const { toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const getScrollOffset = useCallback(() => {
    const navbar = document.querySelector(".navbar");
    const navHeight = navbar?.offsetHeight || 0;
    const extra = window.matchMedia("(max-width: 768px)").matches ? 18 : 10;
    return navHeight + extra;
  }, []);

  const scrollToSection = useCallback(
    (sectionId, behavior = "smooth") => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      const yOffset = getScrollOffset();
      const y = el.getBoundingClientRect().top + window.scrollY - yOffset;
      window.scrollTo({ top: y, behavior });
    },
    [getScrollOffset],
  );

  const handleScroll = (id) => {
    triggerSectionAnimation(id);

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
    } else {
      scrollToSection(id, "smooth");
    }

    setIsOpen(false);
    setActiveId(id);
  };

  useEffect(() => {
    if (location.pathname !== "/") return;

    const updateActiveSection = () => {
      let closestId = "home";
      let closestDistance = Infinity;

      NAV_LINKS.forEach((link) => {
        const el = document.getElementById(link.id);
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const distance = Math.abs(rect.top - window.innerHeight * 0.25);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestId = link.id;
        }
      });

      setActiveId(closestId);
    };

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (location.state?.scrollTo) {
      const sectionId = location.state.scrollTo;
      const behavior = location.state.instant ? "instant" : "smooth";
      setTimeout(() => {
        if (sectionId.startsWith("project-card-")) {
          triggerSectionAnimation("projects");
        } else {
          triggerSectionAnimation(sectionId);
        }
        scrollToSection(sectionId, behavior);
      }, 40);
    }
  }, [location, scrollToSection]);

  return (
    <header className={`navbar ${isScrolled ? "navbar-scrolled" : ""}`}>
      <nav className="navbar-inner" aria-label="Primary navigation">
        <div className="navbar-logo-section">
          <button
            type="button"
            className="navbar-brand"
            onClick={() => handleScroll("home")}
            aria-label="Dhanaja V. — Back to top"
          >
            <span className="navbar-brand-first">Dhanaja</span>{" "}
            <span className="navbar-brand-second">V.</span>
          </button>
        </div>

        <ul className={`navbar-links ${isOpen ? "navbar-links-open" : ""}`}>
          {NAV_LINKS.map((link) => {
            const isActive =
              location.pathname === "/" && activeId === link.id;
            return (
              <li key={link.id}>
                <button
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  className={`navbar-link ${isActive ? "active" : ""}`}
                  onClick={() => handleScroll(link.id)}
                >
                  <span>{link.label}</span>
                  <span className="navbar-link-indicator" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="navbar-actions-section">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
          >
            {isDark ? (
              <svg
                className="theme-toggle-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg
                className="theme-toggle-icon"
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="none"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className={`navbar-toggle ${isOpen ? "open" : ""}`}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
