import { createContext, useContext, useState, useCallback, useRef } from "react";

const ImageViewerContext = createContext();

export function ImageViewerProvider({ children }) {
  const [image, setImage] = useState(null);
  const [zoom, setZoom] = useState(1);
  const lastTriggerRef = useRef({ element: null, scrollY: 0 });

  const openImage = useCallback((src, alt = "", triggerEl = null, meta = null) => {
    lastTriggerRef.current = {
      element: triggerEl,
      scrollY: window.scrollY,
    };
    if (
      !meta?.certSlug &&
      typeof window !== "undefined" &&
      !window.history.state?.fullpageImageViewer
    ) {
      window.history.pushState(
        {
          ...(window.history.state || {}),
          fullpageImageViewer: true,
        },
        "",
        window.location.href,
      );
    }
    setImage({ src, alt, meta });
    setZoom(1);
  }, []);

  const closeImage = useCallback(() => {
    const { scrollY } = lastTriggerRef.current;
    setImage(null);
    setZoom(1);

    // Restore exact scroll position without smooth-scroll lag
    requestAnimationFrame(() => {
      const root = document.documentElement;
      const prevBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = prevBehavior;
    });
  }, []);

  const updateZoom = useCallback((newZoom) => {
    setZoom(Math.max(1, Math.min(newZoom, 10)));
  }, []);

  return (
    <ImageViewerContext.Provider
      value={{ image, openImage, closeImage, zoom, updateZoom }}
    >
      {children}
    </ImageViewerContext.Provider>
  );
}

export function useImageViewer() {
  const context = useContext(ImageViewerContext);
  if (!context) {
    throw new Error("useImageViewer must be used within ImageViewerProvider");
  }
  return context;
}
