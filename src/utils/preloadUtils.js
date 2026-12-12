const inFlightUrls = new Set();
const loadedUrls = new Set();
const failedPreloads = new Map();
const preloadedVideoUrls = new Set();

const MAX_PRELOAD_RETRIES = 4;
let onlinePreloadListenerAttached = false;

function retryFailedPreloads() {
  for (const [src, meta] of failedPreloads.entries()) {
    if (loadedUrls.has(src) || inFlightUrls.has(src)) {
      failedPreloads.delete(src);
      continue;
    }
    preloadImage(src, {
      priority: meta.priority,
      attempt: 0,
    });
  }
}

function ensureOnlinePreloadListener() {
  if (typeof window === "undefined" || onlinePreloadListenerAttached) return;
  onlinePreloadListenerAttached = true;
  window.addEventListener("online", retryFailedPreloads);
}

/**
 * Preload and asynchronously decode an image URL once so opening a modal or
 * navigating to a section/slide renders with zero perceived latency.
 * Automatically retries when transient network/signal errors occur.
 */
export function preloadImage(src, { priority = "low", attempt = 0 } = {}) {
  if (
    typeof window === "undefined" ||
    !src ||
    loadedUrls.has(src) ||
    inFlightUrls.has(src)
  ) {
    return;
  }

  ensureOnlinePreloadListener();
  inFlightUrls.add(src);

  const img = new Image();
  img.decoding = "async";
  if ("fetchPriority" in img && priority) {
    img.fetchPriority = priority;
  }

  const markLoaded = () => {
    inFlightUrls.delete(src);
    failedPreloads.delete(src);
    loadedUrls.add(src);
  };

  const handleError = () => {
    inFlightUrls.delete(src);
    if (src.startsWith("data:")) return;

    const nextAttempt = attempt + 1;
    failedPreloads.set(src, { priority, attempt: nextAttempt });
    if (nextAttempt <= MAX_PRELOAD_RETRIES) {
      const delayMs = Math.min(12000, 1000 * Math.pow(2, attempt));
      window.setTimeout(() => {
        if (!loadedUrls.has(src) && !inFlightUrls.has(src)) {
          preloadImage(src, { priority, attempt: nextAttempt });
        }
      }, delayMs);
    }
  };

  img.addEventListener("load", () => {
    if (typeof img.decode === "function") {
      img.decode().then(markLoaded).catch(markLoaded);
    } else {
      markLoaded();
    }
  });
  img.addEventListener("error", handleError);

  if (attempt > 0 && !src.startsWith("data:")) {
    const sep = src.includes("?") ? "&" : "?";
    img.src = `${src}${sep}_retry=${attempt}`;
  } else {
    img.src = src;
  }
}

/**
 * Preload multiple image URLs in sequence-friendly batches.
 */
export function preloadImages(urls, options) {
  if (!Array.isArray(urls)) return;
  for (let i = 0; i < urls.length; i += 1) {
    preloadImage(urls[i], options);
  }
}

/**
 * Register a global capture-phase recovery handler for <img> elements so any
 * image that fails due to signal drops automatically retries on backoff and
 * immediately when connectivity returns.
 */
export function registerResilientImageHandling() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }

  const pendingRetryTimers = new Map();
  const failedElements = new Set();
  const MAX_DOM_RETRIES = 5;

  const clearImgTimer = (img) => {
    const timer = pendingRetryTimers.get(img);
    if (timer) {
      window.clearTimeout(timer);
      pendingRetryTimers.delete(img);
    }
  };

  const retryImageElement = (img, nextAttempt) => {
    if (!img || !img.isConnected) {
      failedElements.delete(img);
      clearImgTimer(img);
      return;
    }
    const baseSrc = img.dataset.resilientBaseSrc;
    if (!baseSrc || baseSrc.startsWith("data:")) return;

    img.dataset.resilientAttempt = String(nextAttempt);
    const sep = baseSrc.includes("?") ? "&" : "?";
    img.src = `${baseSrc}${sep}_retry=${nextAttempt}`;
  };

  const handleLoadCapture = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    clearImgTimer(target);
    failedElements.delete(target);
    delete target.dataset.resilientAttempt;
  };

  const handleErrorCapture = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;

    const currentSrc = target.getAttribute("src") || "";
    if (!currentSrc || currentSrc.startsWith("data:")) return;

    if (!target.dataset.resilientBaseSrc) {
      target.dataset.resilientBaseSrc = currentSrc;
    }

    const attempt = Number(target.dataset.resilientAttempt || "0");
    if (attempt >= MAX_DOM_RETRIES) {
      failedElements.add(target);
      return;
    }

    const nextAttempt = attempt + 1;
    failedElements.add(target);
    clearImgTimer(target);

    const delayMs = Math.min(12000, 1200 * Math.pow(2, attempt));
    const timer = window.setTimeout(() => {
      pendingRetryTimers.delete(target);
      retryImageElement(target, nextAttempt);
    }, delayMs);
    pendingRetryTimers.set(target, timer);
  };

  const handleConnectivityResume = () => {
    for (const img of Array.from(failedElements)) {
      if (!img.isConnected) {
        failedElements.delete(img);
        clearImgTimer(img);
        continue;
      }
      if (img.complete && img.naturalWidth > 0) {
        failedElements.delete(img);
        clearImgTimer(img);
        continue;
      }
      clearImgTimer(img);
      const nextAttempt = Number(img.dataset.resilientAttempt || "0") + 1;
      retryImageElement(img, nextAttempt);
    }
  };

  document.addEventListener("load", handleLoadCapture, true);
  document.addEventListener("error", handleErrorCapture, true);
  window.addEventListener("online", handleConnectivityResume);

  return () => {
    document.removeEventListener("load", handleLoadCapture, true);
    document.removeEventListener("error", handleErrorCapture, true);
    window.removeEventListener("online", handleConnectivityResume);
    for (const timer of pendingRetryTimers.values()) {
      window.clearTimeout(timer);
    }
    pendingRetryTimers.clear();
    failedElements.clear();
  };
}

/**
 * Warm up the initial 512 KB of a faststart MP4 (moov header + first keyframes)
 * into browser HTTP cache on hover/focus so playback starts immediately.
 */
export function preloadVideoStart(src) {
  if (typeof window === "undefined" || !src || preloadedVideoUrls.has(src)) {
    return;
  }
  preloadedVideoUrls.add(src);

  const controller = new AbortController();
  fetch(src, {
    headers: { Range: "bytes=0-524287" },
    signal: controller.signal,
  })
    .then((res) => {
      if (res.status === 206 && res.body) {
        return res.body.cancel().catch(() => {});
      }
      // Server doesn't support Range requests; abort immediately so full video isn't fetched on hover
      controller.abort();
      return null;
    })
    .catch(() => {
      preloadedVideoUrls.delete(src);
    });
}

/**
 * Warm up a project's gallery when hovering or focusing its card so the
 * ProjectScreenshots viewer opens instantaneously.
 */
export function preloadProjectGallery(project) {
  if (!project) return;
  const shots = project.screenshots?.length
    ? project.screenshots
    : project.image
      ? [project.image]
      : [];

  // Prioritize the first 3 slides immediately, then warm up thumbnails & video header
  preloadImages(shots.slice(0, 3), { priority: "high" });
  if (shots.length > 3) {
    scheduleIdle(() => preloadImages(shots.slice(3), { priority: "low" }));
  }
  if (project.video) {
    scheduleIdle(() => preloadVideoStart(project.video), 400);
  }
}

/**
 * Run a non-urgent task when the browser main thread is idle.
 */
export function scheduleIdle(callback, timeout = 1200) {
  if (typeof window === "undefined") return () => {};
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 180);
  return () => window.clearTimeout(id);
}
