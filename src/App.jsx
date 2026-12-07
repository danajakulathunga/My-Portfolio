import { useState } from "react";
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

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ImageViewerProvider } from "./context/ImageViewerContext";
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

function AppContent() {
  const { makeImageClickable } = useClickableImages();
  const [showIntro, setShowIntro] = useState(
    () => !window.location.pathname.startsWith("/screenshots/"),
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
      <div className="app" onClick={makeImageClickable}>
        {showIntro && <LandingIntro onComplete={() => setShowIntro(false)} />}
        <FlowBackground />
        <CustomCursor />
        <CustomScrollbar />
        <Navbar />
        <main>
          <Routes>
            <Route
              path="/screenshots/:id"
              element={
                <>
                  {mainSections}
                  <ProjectScreenshots />
                </>
              }
            />
            <Route path="/" element={mainSections} />
            <Route path="/home" element={mainSections} />
            <Route path="/about" element={mainSections} />
            <Route path="/profile" element={mainSections} />
            <Route path="/projects" element={mainSections} />
            <Route path="/achievements" element={mainSections} />
            <Route path="/qualifications" element={mainSections} />
            <Route path="/experience" element={mainSections} />
            <Route path="/contact" element={mainSections} />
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
