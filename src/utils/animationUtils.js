export function triggerSectionAnimation(sectionId) {
  const el = document.getElementById(sectionId)
  if (!el) return

  // Immediately reveal target section without hiding/reflowing already-visible sections
  if (el.classList.contains('animate-section') && !el.classList.contains('in-view')) {
    el.classList.add('in-view')
  }
}
