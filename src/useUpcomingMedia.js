import { useEffect } from "react"

const requested = new Set()

export function warmImage(url) {
  if (!url || requested.has(url)) return
  requested.add(url)
  const image = new Image()
  image.fetchPriority = "low"
  image.onerror = () => requested.delete(url)
  image.src = url
}

export function whenNearby(element, callback, margin = "100% 0px") {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    callback()
  }, { rootMargin: margin })
  observer.observe(element)
  return () => observer.disconnect()
}

export function useUpcomingMedia(ref, sources) {
  useEffect(() => {
    if (!ref.current) return
    return whenNearby(ref.current, () => sources.forEach(warmImage))
  }, [ref, sources])
}
