import { useEffect, useRef, useState } from 'react'

export function useSectionAnimation(options = {}) {
  const { threshold = 0.25, rootMargin = '0px 0px -10% 0px' } = options
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const isMobile = window.matchMedia('(max-width: 960px)').matches
    const isTallSection = node.offsetHeight > window.innerHeight * 0.75
    const effectiveThreshold =
      isMobile || isTallSection ? 0.01 : Math.min(threshold, 0.08)
    const effectiveRootMargin = isMobile ? '0px 0px 100px 0px' : rootMargin

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        } else if (!isMobile) {
          setIsVisible(false)
        }
      },
      { threshold: effectiveThreshold, rootMargin: effectiveRootMargin }
    )

    observer.observe(node)

    return () => observer.disconnect()
  }, [threshold, rootMargin])

  const animateClass = `animate-section${isVisible ? ' in-view' : ''}`

  return { ref, isVisible, animateClass }
}
