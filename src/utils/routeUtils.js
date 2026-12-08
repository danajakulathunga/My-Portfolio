import {
  findProjectBySlugOrId,
  PROJECT_CATEGORY_BY_SLUG,
} from "../data/projectsData";
import {
  educationData,
  findAchievementBySlugOrId,
} from "../data/achievementsData";
import { triggerSectionAnimation } from "./animationUtils";

export const NAV_LINKS = [
  { id: "home", path: "/", label: "Home" },
  { id: "about", path: "/profile", label: "Profile" },
  { id: "projects", path: "/projects", label: "Projects" },
  { id: "achievements", path: "/qualifications", label: "Qualifications" },
  { id: "experience", path: "/experience", label: "Experience" },
  { id: "contact", path: "/contact", label: "Contact" },
];

export const ABOUT_TAB_SLUGS = ["about", "education", "experience"];
export const SKILL_CATEGORY_SLUGS = [
  "all",
  "frontend",
  "backend",
  "mobile",
  "languages",
];

/**
 * Compute top scroll offset accounting for the sticky navbar height.
 */
export function getNavbarScrollOffset() {
  const navbar = document.querySelector(".navbar");
  const navHeight = navbar?.offsetHeight || 0;
  const extra = window.matchMedia("(max-width: 768px)").matches ? 18 : 10;
  return navHeight + extra;
}

/**
 * Determine which top-level animated section contains a target element ID.
 */
export function getParentSectionId(targetId) {
  if (!targetId) return null;
  if (targetId === "skills" || targetId.startsWith("skill-card-")) {
    return "about";
  }
  if (targetId.startsWith("project-card-")) {
    return "projects";
  }
  if (
    targetId.startsWith("qualifications-") ||
    targetId.startsWith("education-card-") ||
    targetId.startsWith("cert-card-")
  ) {
    return "achievements";
  }
  if (targetId.startsWith("experience-")) {
    return "experience";
  }
  return targetId;
}

/**
 * Scroll to any section or card element by ID with sticky navbar offset.
 */
export function scrollToTarget(elementId, behavior = "smooth") {
  if (!elementId) return false;
  const el = document.getElementById(elementId);
  if (!el) return false;

  const sectionId = getParentSectionId(elementId);
  if (sectionId) {
    triggerSectionAnimation(sectionId);
  }

  const yOffset = getNavbarScrollOffset();
  const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - yOffset);

  if (behavior === "instant") {
    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    root.style.scrollBehavior = prevBehavior;
  } else {
    window.scrollTo({ top: y, behavior });
  }
  return true;
}

/**
 * Highlight a card briefly when navigated to directly via link.
 */
export function flashCardHighlight(elementId) {
  if (!elementId) return;
  const el = document.getElementById(elementId);
  if (!el) return;
  el.classList.remove("is-link-highlighted");
  // Force reflow so repeat navigations re-trigger the pulse
  void el.offsetWidth;
  el.classList.add("is-link-highlighted");
  setTimeout(() => {
    el.classList.remove("is-link-highlighted");
  }, 2000);
}

/**
 * Resolve a URL pathname + hash into target section, tab, category, card, or modal.
 */
export function resolveRouteTarget(pathname = "/", hash = "") {
  const cleanPath = (pathname || "/").replace(/\/+$/, "") || "/";
  const segments = cleanPath === "/" ? [] : cleanPath.slice(1).split("/");
  const first = (segments[0] || "").toLowerCase();
  const second = (segments[1] || "").toLowerCase();
  const third = (segments[2] || "").toLowerCase();

  // Hash fallback when visiting root with an anchor (e.g., /#projects or /#project-card-9)
  if (cleanPath === "/" && hash) {
    const hashId = hash.replace(/^#/, "");
    return {
      sectionId: hashId,
      navId: getParentSectionId(hashId) || "home",
      cardId: hashId.includes("-card-") ? hashId : null,
      isDeepLink: true,
    };
  }

  if (cleanPath === "/" || first === "home") {
    return {
      sectionId: "home",
      navId: "home",
      isDeepLink: first === "home",
    };
  }

  if (first === "about" || first === "profile") {
    if (second === "skills") {
      const skillCategory = SKILL_CATEGORY_SLUGS.includes(third) ? third : null;
      return {
        sectionId: "skills",
        navId: "about",
        skillCategory,
        isDeepLink: true,
      };
    }
    const aboutTab = ABOUT_TAB_SLUGS.includes(second) ? second : null;
    return {
      sectionId: "about",
      navId: "about",
      aboutTab,
      isDeepLink: true,
    };
  }

  if (first === "skills") {
    const skillCategory = SKILL_CATEGORY_SLUGS.includes(second) ? second : null;
    return {
      sectionId: "skills",
      navId: "about",
      skillCategory,
      isDeepLink: true,
    };
  }

  if (first === "projects") {
    if (second === "category" && third) {
      const projectCategory = PROJECT_CATEGORY_BY_SLUG[third] || "all";
      return {
        sectionId: "projects",
        navId: "projects",
        projectCategory,
        isDeepLink: true,
      };
    }
    if (second === "card" && third) {
      const project = findProjectBySlugOrId(third);
      const cardId = project ? `project-card-${project.id}` : "projects";
      return {
        sectionId: cardId,
        navId: "projects",
        cardId: project ? cardId : null,
        projectCategory: "all",
        isDeepLink: true,
      };
    }
    if (second) {
      const project = findProjectBySlugOrId(second);
      return {
        sectionId: project ? `project-card-${project.id}` : "projects",
        navId: "projects",
        projectCategory: "all",
        modalProject: project || null,
        isModalRoute: true,
        isDeepLink: true,
      };
    }
    return {
      sectionId: "projects",
      navId: "projects",
      isDeepLink: true,
    };
  }

  if (first === "screenshots" && second) {
    const project = findProjectBySlugOrId(second);
    return {
      sectionId: project ? `project-card-${project.id}` : "projects",
      navId: "projects",
      projectCategory: "all",
      modalProject: project || null,
      isModalRoute: true,
      isDeepLink: true,
    };
  }

  if (first === "qualifications" || first === "achievements") {
    if (second === "education") {
      if (third) {
        const edu = educationData.find((item) => item.slug === third);
        const cardId = edu
          ? `education-card-${edu.slug}`
          : "qualifications-education";
        return {
          sectionId: cardId,
          navId: "achievements",
          cardId: edu ? cardId : null,
          isDeepLink: true,
        };
      }
      return {
        sectionId: "qualifications-education",
        navId: "achievements",
        isDeepLink: true,
      };
    }
    if (second === "certifications") {
      return {
        sectionId: "qualifications-certifications",
        navId: "achievements",
        isDeepLink: true,
      };
    }
    if (second) {
      const cert = findAchievementBySlugOrId(second);
      const cardId = cert ? `cert-card-${cert.slug}` : "achievements";
      return {
        sectionId: cardId,
        navId: "achievements",
        cardId: cert ? cardId : null,
        modalCert: cert || null,
        isModalRoute: Boolean(cert),
        isDeepLink: true,
      };
    }
    return {
      sectionId: "achievements",
      navId: "achievements",
      isDeepLink: true,
    };
  }

  if (first === "experience") {
    if (second) {
      const cardId = `experience-${second}`;
      return {
        sectionId: cardId,
        navId: "experience",
        cardId,
        isDeepLink: true,
      };
    }
    return {
      sectionId: "experience",
      navId: "experience",
      isDeepLink: true,
    };
  }

  if (first === "contact") {
    return {
      sectionId: "contact",
      navId: "contact",
      isDeepLink: true,
    };
  }

  return {
    sectionId: "home",
    navId: "home",
    isDeepLink: false,
  };
}
