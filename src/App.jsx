import { useEffect, useRef, useState } from "react";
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
import ImageFullpageViewer from "./components/ImageFullpageViewer.jsx";
import LandingIntro from "./components/LandingIntro.jsx";

import Home from "./sections/Home.jsx";
import About from "./sections/About.jsx";
import Projects from "./sections/Projects.jsx";
import Achievements from "./sections/Achievements.jsx";
import Experience from "./sections/Experience.jsx";
import Contact from "./sections/Contact.jsx";
import ProjectScreenshots from "./pages/ProjectScreenshots.jsx";

import { useClickableImages } from "./hooks/useClickableImages";
import { getAchievementImageUrl } from "./data/achievementsData";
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

  useEffect(() => {
    imageRef.current = image;
  }, [image]);

  useEffect(() => {
    const isInitialMount = isFirstMountRef.current;
    isFirstMountRef.current = false;

    const target = resolveRouteTarget(location.pathname, location.hash);

    // Sync browser back/forward closing of certificate fullpage viewer
    if (!target.modalCert && imageRef.current?.meta?.certSlug) {
      closeImage();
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

    const timerId = setTimeout(() => {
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
    }, 50);

    return () => clearTimeout(timerId);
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
        {showIntro && <LandingIntro onComplete={() => setShowIntro(false)} />}
        <FlowBackground />
        <CustomCursor />
        <CustomScrollbar />
        <Navbar />
        <main>
          {mainSections}
          <Routes>
            <Route path="/projects/category/:category" element={null} />
            <Route path="/projects/card/:slug" element={null} />
            <Route path="/projects/:slug" element={<ProjectScreenshots />} />
            <Route path="/screenshots/:id" element={<ProjectScreenshots />} />
            <Route path="*" element={null} />
          </Routes>
        </main>
        <Footer />
        <ScrollToTop />
        <ImageFullpageViewer />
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
