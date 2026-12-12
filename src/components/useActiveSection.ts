import { useEffect, useState } from 'react'
import type { ScanSectionId } from './SiteNavigation'

const sections: readonly ScanSectionId[] = ['home', 'works', 'field', 'about', 'garden', 'contact']

export default function useActiveSection() {
  const [active, setActive] = useState<ScanSectionId>('home')
  useEffect(() => {
    let observer: IntersectionObserver
    function observe() {
      observer?.disconnect()
      // Measure the reading line in viewport pixels, including on a short landscape screen.
      const top = Math.floor(window.innerHeight * .38)
      const bottom = Math.max(0, window.innerHeight - top - 2)
      observer = new IntersectionObserver(entries => {
        const current = entries.find(entry => entry.isIntersecting)
        if (current) setActive(current.target.id as ScanSectionId)
      }, { rootMargin: `-${top}px 0px -${bottom}px 0px` })
      for (const id of sections) {
        const section = document.getElementById(id)
        if (section) observer.observe(section)
      }
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [])
  return active
}
