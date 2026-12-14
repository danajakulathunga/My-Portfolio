import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { triggerSectionAnimation } from "../utils/animationUtils";
import {
  NAV_LINKS,
  resolveRouteTarget,
  scrollToTarget,
} from "../utils/routeUtils";

function Navbar({
  christmasEnabled = true,
  onToggleChristmas,
  showChristmasToggle = true,
}) {
  const { toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const pathKey = `${location.pathname}${location.hash}`;
  const routeNavId = resolveRouteTarget(location.pathname, location.hash).navId;
  const [scrollState, setScrollState] = useState({ pathKey: "", id: null });
  const activeId =
    scrollState.pathKey === pathKey && scrollState.id
      ? scrollState.id
      : routeNavId;

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const nextScrolled = window.scrollY > 16;
        setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const handleNavClick = (link) => {
    triggerSectionAnimation(link.id);

    if (location.pathname !== link.path) {
      navigate(link.path);
    } else {
      scrollToTarget(link.id, "smooth");
    }

    setIsOpen(false);
    setScrollState({ pathKey: link.path, id: link.id });
  };

  useEffect(() => {
    const resolved = resolveRouteTarget(location.pathname, location.hash);
    if (resolved.isModalRoute) return;

    let rafId = null;

    const updateActiveSection = () => {
      rafId = null;
      let activeSectionId = NAV_LINKS[0].id;
      const anchorY = window.innerHeight * 0.25;

      NAV_LINKS.forEach((link) => {
        const el = document.getElementById(link.id);
        if (!el) return;

        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) activeSectionId = link.id;
      });

      setScrollState((prev) =>
        prev.pathKey === pathKey && prev.id === activeSectionId
          ? prev
          : { pathKey, id: activeSectionId },
      );
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    if (location.pathname === "/" && !location.hash) {
      updateActiveSection();
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [location.pathname, location.hash, pathKey]);

  return (
    <header className={`navbar ${isScrolled ? "navbar-scrolled" : ""}`}>
      <nav className="navbar-inner" aria-label="Primary navigation">
        <div className="navbar-logo-section">
          <button
            type="button"
            className="navbar-brand"
            onClick={() => handleNavClick(NAV_LINKS[0])}
            aria-label="Dhanaja V. — Back to top"
          >
            <span className="navbar-brand-first">Dhanaja</span>{" "}
            <span className="navbar-brand-second">
              <span className="navbar-brand-v-wrap">
                V
                <span
                  className={`navbar-santa-hat ${
                    showChristmasToggle && christmasEnabled ? "is-visible" : ""
                  }`}
                  aria-hidden="true"
                >
                  <svg
                    className="navbar-santa-hat-svg"
                    viewBox="0 0 42 34"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient
                        id="navbarSantaHatRed"
                        x1="6"
                        y1="6"
                        x2="31"
                        y2="25"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="55%" stopColor="#dc2626" />
                        <stop offset="100%" stopColor="#991b1b" />
                      </linearGradient>
                    </defs>
                    {/* Red Santa Hat Body */}
                    <path
                      d="M6.5 23.5C7.2 14.2 13.5 6.8 21.8 6.5C27.8 6.3 32.8 10.6 35.2 16.4C31.2 14.8 28.4 16.3 26.8 19.6L26.2 23.5H6.5Z"
                      fill="url(#navbarSantaHatRed)"
                    />
                    {/* Subtle Soft Highlight */}
                    <path
                      d="M11 20.5C12.2 14.2 16.3 9.7 21.4 9.2"
                      stroke="rgba(255, 255, 255, 0.28)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    {/* Fluffy White Fur Brim */}
                    <path
                      d="M5.5 22.8C4.1 22.8 3 24 3 25.4C3 26.9 4.2 28 5.7 28H26.8C28.3 28 29.5 26.9 29.5 25.4C29.5 24 28.4 22.8 27 22.8C25.8 21.9 24.1 22.1 23 22.9C21.6 21.8 19.4 21.8 18 22.9C16.6 21.8 14.4 21.8 13 22.9C11.7 21.9 9.8 21.9 8.5 22.9C7.6 22.6 6.5 22.6 5.5 22.8Z"
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="0.7"
                    />
                    {/* Fluffy Pom-Pom */}
                    <circle
                      cx="35.6"
                      cy="17.8"
                      r="3.9"
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="0.75"
                    />
                  </svg>
                </span>
              </span>
              .
            </span>
          </button>
        </div>

        <ul className={`navbar-links ${isOpen ? "navbar-links-open" : ""}`}>
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <li key={link.id}>
                <button
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  className={`navbar-link ${isActive ? "active" : ""}`}
                  onClick={() => handleNavClick(link)}
                >
                  <span>{link.label}</span>
                  <span className="navbar-link-indicator" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="navbar-actions-section">
          {showChristmasToggle && typeof onToggleChristmas === "function" && (
            <button
              type="button"
              className={`christmas-toggle ${
                christmasEnabled ? "is-enabled" : "is-disabled"
              }`}
              onClick={onToggleChristmas}
              aria-pressed={christmasEnabled}
              aria-label={
                christmasEnabled
                  ? "Disable Christmas snow and Santa animation"
                  : "Enable Christmas snow and Santa animation"
              }
              title={
                christmasEnabled
                  ? "Christmas mode: On (click to disable)"
                  : "Christmas mode: Off (click to enable)"
              }
            >
              <span className="christmas-toggle-icon-wrap" aria-hidden="true">
                <svg
                  className="christmas-toggle-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="3.34" y1="7" x2="20.66" y2="17" />
                  <line x1="20.66" y1="7" x2="3.34" y2="17" />
                  <polyline points="9.5 4.5 12 7 14.5 4.5" />
                  <polyline points="9.5 19.5 12 17 14.5 19.5" />
                  <polyline points="4.3 10.4 7.7 9.5 6.8 6.1" />
                  <polyline points="17.2 17.9 16.3 14.5 19.7 13.6" />
                  <polyline points="19.7 10.4 16.3 9.5 17.2 6.1" />
                  <polyline points="6.8 17.9 7.7 14.5 4.3 13.6" />
                </svg>
                {!christmasEnabled && (
                  <span className="christmas-toggle-slash" />
                )}
              </span>
              <span className="christmas-toggle-label">Festive</span>
              <span className="christmas-toggle-dot" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            className={`theme-toggle ${isDark ? "is-dark" : "is-light"}`}
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
          >
            <span className="theme-toggle-track" aria-hidden="true">
              <span className="theme-toggle-thumb" />
              <span className="theme-toggle-slot theme-toggle-slot--sun">
                <svg
                  className="theme-toggle-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4.5" />
                  <line x1="12" y1="2" x2="12" y2="4.2" />
                  <line x1="12" y1="19.8" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="6.49" y2="6.49" />
                  <line x1="17.51" y1="17.51" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="4.2" y2="12" />
                  <line x1="19.8" y1="12" x2="22" y2="12" />
                  <line x1="4.93" y1="19.07" x2="6.49" y2="17.51" />
                  <line x1="17.51" y1="6.49" x2="19.07" y2="4.93" />
                </svg>
              </span>
              <span className="theme-toggle-slot theme-toggle-slot--moon">
                <svg
                  className="theme-toggle-icon"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="none"
                >
                  <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646z" />
                </svg>
              </span>
            </span>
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

Navbar.propTypes = {
  christmasEnabled: PropTypes.bool,
  onToggleChristmas: PropTypes.func,
  showChristmasToggle: PropTypes.bool,
};

export default Navbar;
