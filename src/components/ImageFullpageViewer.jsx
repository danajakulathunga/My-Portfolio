import { useImageViewer } from '../context/ImageViewerContext'
import { useRef, useEffect, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { resolveRouteTarget } from '../utils/routeUtils'
import '../styles/image-fullpage-viewer.css'

function ImageFullpageViewer() {
  const { image, closeImage, zoom, updateZoom } = useImageViewer()
  const location = useLocation()
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const imgRef = useRef(null)
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 })

  const handleClose = useCallback(() => {
    closeImage()
    const resolved = resolveRouteTarget(location.pathname, location.hash)
    if (resolved.modalCert) {
      const basePath = location.pathname.startsWith('/achievements')
        ? '/achievements'
        : '/qualifications'
      navigate(basePath, { replace: true, state: { skipScroll: true } })
    }
  }, [closeImage, location.hash, location.pathname, navigate])

  // Handle mouse wheel zoom
  useEffect(() => {
    if (!image) return

    const handleWheel = (e) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      updateZoom(zoom + delta)
    }

    const container = containerRef.current
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false })
      return () => container.removeEventListener('wheel', handleWheel)
    }
  }, [image, zoom, updateZoom])

  // Track cursor position for zoom center
  const handleMouseMove = (e) => {
    if (!imgRef.current) return
    const rect = imgRef.current.getBoundingClientRect()
    setCursorPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }

  // Close on backdrop or empty container click
  const handleBackdropClick = (e) => {
    if (
      e.target === e.currentTarget ||
      e.target.classList.contains("fullpage-viewer-container")
    ) {
      handleClose();
    }
  };

  // Close on Escape key and prevent background page scrolling with keys/wheel while open
  useEffect(() => {
    if (!image) return undefined;

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        handleClose();
      } else if (
        ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Space", " "].includes(
          e.key,
        )
      ) {
        e.preventDefault();
      }
    };

    const preventBgScroll = (e) => {
      e.preventDefault();
    };

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("wheel", preventBgScroll, { passive: false });
    window.addEventListener("touchmove", preventBgScroll, { passive: false });

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("wheel", preventBgScroll);
      window.removeEventListener("touchmove", preventBgScroll);
    };
  }, [image, handleClose]);

  if (!image) return null

  return createPortal(
    <div
      className="fullpage-viewer-backdrop"
      ref={containerRef}
      onClick={handleBackdropClick}
      role="dialog"
      aria-label="Full page image viewer"
    >
      <div className="fullpage-viewer-container" onMouseMove={handleMouseMove}>
        <img
          ref={imgRef}
          src={image.src}
          alt={image.alt}
          className="fullpage-viewer-image"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: `${cursorPos.x}% ${cursorPos.y}%`,
          }}
        />
      </div>

      <button
        type="button"
        className="fullpage-viewer-close"
        onClick={handleClose}
        aria-label="Close image viewer"
        title="Press Esc to close"
      >
        ✕
      </button>

      {zoom > 1 && (
        <div className="fullpage-viewer-hint">
          Scroll up/down to Zoom in/out | Move cursor point | Click to close | &quot;Esc&quot; to back
        </div>
      )}
    </div>,
    document.body,
  )
}

export default ImageFullpageViewer
