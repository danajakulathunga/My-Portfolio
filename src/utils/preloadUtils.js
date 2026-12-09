const preloadedUrls = new Set();
const decodedUrls = new Set();
const preloadedVideoUrls = new Set();

/**
 * Preload and asynchronously decode an image URL once so opening a modal or
 * navigating to a section/slide renders with zero perceived latency.
 */
export function preloadImage(src, { priority = "low" } = {}) {
  if (typeof window === "undefined" || !src || preloadedUrls.has(src)) {
    return;
  }
  preloadedUrls.add(src);

  const img = new Image();
  img.decoding = "async";
  if ("fetchPriority" in img && priority) {
    img.fetchPriority = priority;
  }
  img.src = src;

  const markDecoded = () => {
    decodedUrls.add(src);
  };

  if (typeof img.decode === "function") {
    img.decode().then(markDecoded).catch(() => {});
  } else {
    img.onload = markDecoded;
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
    .catch(() => {});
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
