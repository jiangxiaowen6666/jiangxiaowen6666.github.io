import { useEffect, useState, type RefObject } from 'react'
import usePhone from './usePhone'

// Native lazy loading may fetch images several screens early, including
// inactive tabs. On phones, supply the URL only when this surface approaches.
export default function useNearbyMedia(target: RefObject<Element | null>, enabled = true) {
  const phone = usePhone()
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!phone || !enabled || seen || !target.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setSeen(true)
    }, { rootMargin: '120px 0px' })
    observer.observe(target.current)
    return () => observer.disconnect()
  }, [enabled, phone, seen, target])
  return !phone || seen
}
