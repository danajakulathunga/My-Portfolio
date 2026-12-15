import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./index.css";
import "./styles/global.css";
import "./styles/navbar.css";
import "./styles/home.css";
import "./styles/about.css";
import "./styles/achievements.css";
import "./styles/experience.css";
import "./styles/projects.css";
import "./styles/contact.css";
import "./styles/custom-cursor.css";
import "./styles/custom-scrollbar.css";
import "./styles/flow-background.css";
import "./styles/landing-intro.css";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import {
  ImageViewerProvider,
  useImageViewer,
} from "./context/ImageViewerContext";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import CustomCursor from "./components/CustomCursor.jsx";
import CustomScrollbar from "./components/CustomScrollbar.jsx";
import FlowBackground from "./components/FlowBackground.jsx";
import ChristmasOverlay from "./components/ChristmasOverlay.jsx";
import { IS_CHRISTMAS_SEASON_ENABLED } from "./config/christmasFeature";
import Home from "./sections/Home.jsx";
import About from "./sections/About.jsx";
import Projects from "./sections/Projects.jsx";
import Achievements from "./sections/Achievements.jsx";
import Experience from "./sections/Experience.jsx";
import Contact from "./sections/Contact.jsx";
import aboutImg from "./assets/about_img.webp";
import { projectsData } from "./data/projectsData";
import {
  achievementsData,
  getAchievementImageUrl,
} from "./data/achievementsData";
import {
  preloadImage,
  preloadImages,
  registerResilientImageHandling,
  scheduleIdle,
} from "./utils/preloadUtils";

const retryImport = async (importer, retries = 3) => {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await importer();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((resolve) =>
        window.setTimeout(resolve, 900 * (attempt + 1)),
      );
    }
  }
  return importer();
};

const loadProjectScreenshots = () =>
  retryImport(() => import("./pages/ProjectScreenshots.jsx"));
const loadImageFullpageViewer = () =>
  retryImport(() => import("./components/ImageFullpageViewer.jsx"));

const ProjectScreenshots = lazy(loadProjectScreenshots);
const ImageFullpageViewer = lazy(loadImageFullpageViewer);

import LandingIntro from "./components/LandingIntro.jsx";
import { useClickableImages } from "./hooks/useClickableImages";
import {
  flashCardHighlight,
  resolveRouteTarget,
  scrollToTarget,
} from "./utils/routeUtils";

function RouteSyncController() {
  const location = useLocation();
  const { image, openImage, closeImage } = useImageViewer();
  const isFirstMountRef = useRef(true);
  const imageRef = useRef(image);
  const prevUrlRef = useRef(
    `${location.pathname}${location.search}${location.hash}`,
  );

  useEffect(() => {
    imageRef.current = image;
  }, [image]);

  useEffect(() => {
    const isInitialMount = isFirstMountRef.current;
    isFirstMountRef.current = false;

    const currentUrl = `${location.pathname}${location.search}${location.hash}`;
    const sameRoute = prevUrlRef.current === currentUrl;
    prevUrlRef.current = currentUrl;

    const target = resolveRouteTarget(location.pathname, location.hash);

    // Sync browser back/forward closing of certificate fullpage viewer
    if (!target.modalCert && imageRef.current?.meta?.certSlug) {
      closeImage();
    }

    if (!isInitialMount && sameRoute && !location.state?.scrollTo) {
      return undefined;
    }

    if (location.state?.skipScroll) {
      if (target.modalCert && !location.state?.modalOpened) {
        openImage(
          getAchievementImageUrl(target.modalCert.image),
          target.modalCert.title,
          null,
          { certSlug: target.modalCert.slug },
        );
      }
      return undefined;
    }

    const scrollTargetId = location.state?.scrollTo || target.sectionId;
    const shouldScrollOnMount =
      isInitialMount &&
      (target.isDeepLink || Boolean(location.state?.scrollTo));

    if (isInitialMount && !shouldScrollOnMount) {
      return undefined;
    }

    const behavior =
      isInitialMount || location.state?.instant ? "instant" : "smooth";

    const rafId = requestAnimationFrame(() => {
      if (scrollTargetId) {
        scrollToTarget(scrollTargetId, behavior);
      }

      if (target.cardId && !target.isModalRoute) {
        flashCardHighlight(target.cardId);
      }

      if (target.modalCert && !location.state?.modalOpened) {
        openImage(
          getAchievementImageUrl(target.modalCert.image),
          target.modalCert.title,
          null,
          { certSlug: target.modalCert.slug },
        );
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [
    location.pathname,
    location.search,
    location.hash,
    location.state,
    openImage,
    closeImage,
  ]);

  return null;
}

function AppContent() {
  const { makeImageClickable } = useClickableImages();
  const [showIntro, setShowIntro] = useState(
    () =>
      !resolveRouteTarget(window.location.pathname, window.location.hash)
        .isDeepLink,
  );
  const [introRevealing, setIntroRevealing] = useState(false);
  const [christmasEnabled, setChristmasEnabled] = useState(
    IS_CHRISTMAS_SEASON_ENABLED,
  );
  const christmasReady =
    IS_CHRISTMAS_SEASON_ENABLED && (!showIntro || introRevealing);
  const isChristmasActive = christmasReady && christmasEnabled;

  const handleIntroRevealStart = useCallback(() => {
    setIntroRevealing(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  useLayoutEffect(() => {
    if (isChristmasActive) {
      document.documentElement.setAttribute("data-christmas", "active");
    } else {
      document.documentElement.removeAttribute("data-christmas");
    }
    return () => {
      document.documentElement.removeAttribute("data-christmas");
    };
  }, [isChristmasActive]);

  useEffect(() => {
    const unregisterImageResilience = registerResilientImageHandling();
    preloadImage(aboutImg, { priority: "high" });

    const cancelIdle = scheduleIdle(() => {
      loadProjectScreenshots();
      loadImageFullpageViewer();
      preloadImages(
        projectsData.map((p) => p.image),
        { priority: "low" },
      );
      preloadImages(
        achievementsData.map((a) => getAchievementImageUrl(a.image)),
        { priority: "low" },
      );
    }, 350);

    return () => {
      unregisterImageResilience();
      cancelIdle();
    };
  }, []);

  const mainSections = (
    <>
      <Home />
      <About />
      <Projects />
      <Achievements />
      <Experience />
      <Contact />
    </>
  );

  return (
    <Router>
      <RouteSyncController />
      <div className="app" onClick={makeImageClickable}>
        {showIntro && (
          <LandingIntro
            onRevealStart={
              IS_CHRISTMAS_SEASON_ENABLED ? handleIntroRevealStart : undefined
            }
            onComplete={handleIntroComplete}
          />
        )}
        {IS_CHRISTMAS_SEASON_ENABLED && christmasReady && (
          <ChristmasOverlay enabled={christmasEnabled} />
        )}
        <FlowBackground />
        <CustomCursor />
        <CustomScrollbar />
        <Navbar
          christmasEnabled={christmasEnabled}
          onToggleChristmas={() => setChristmasEnabled((prev) => !prev)}
          showChristmasToggle={IS_CHRISTMAS_SEASON_ENABLED}
        />
        <main>
          {mainSections}
          <Suspense fallback={null}>
            <Routes>
              <Route path="/projects/category/:category" element={null} />
              <Route path="/projects/card/:slug" element={null} />
              <Route path="/projects/:slug" element={<ProjectScreenshots />} />
              <Route path="/screenshots/:id" element={<ProjectScreenshots />} />
              <Route path="*" element={null} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <ScrollToTop />
        <Suspense fallback={null}>
          <ImageFullpageViewer />
        </Suspense>
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ImageViewerProvider>
        <AppContent />
      </ImageViewerProvider>
    </ThemeProvider>
  );
}

export default App;
