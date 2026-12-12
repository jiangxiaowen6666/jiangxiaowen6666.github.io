import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

function readAddress() {
  return location.pathname + location.hash
}

export default function useArchiveRoute() {
  const [address, setAddress] = useState(readAddress)
  const opener = useRef<HTMLAnchorElement | null>(null)
  const origin = useRef<DOMRect | null>(null)
  const hash = address.includes('#') ? address.slice(address.indexOf('#') + 1) : ''
  const isDocument = ['/', '/index.html'].includes(address.split('#')[0])
  const match = /^\/works\/([a-z0-9-]+)\/?$/.exec(hash)
  const slug = isDocument && match ? match[1] : null
  const unknown = !isDocument || (!!hash && !match && !['home', 'works', 'field', 'about', 'garden', 'contact'].includes(hash))
  const overlay = !!slug || unknown

  useEffect(() => {
    const sync = () => setAddress(readAddress())
    const anchor = location.hash.slice(1)
    if (['home', 'works', 'field', 'about', 'garden', 'contact'].includes(anchor)) {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
    }
    const open = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#/works/"]') : null
      if (!link) return
      event.preventDefault()
      opener.current = link
      origin.current = (link.closest('.work-record, .field-entry') ?? link).getBoundingClientRect()
      history.pushState({ archiveOverlay: true }, '', link.hash)
      sync()
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    document.addEventListener('click', open)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
      document.removeEventListener('click', open)
    }
  }, [])

  useLayoutEffect(() => {
    if (!overlay) return
    const root = document.documentElement
    const original = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = original
      // The native dialog and the inert main are released later in this commit.
      const source = opener.current
      if (source) requestAnimationFrame(() => {
        if (source.isConnected && !document.querySelector('dialog[open]')) source.focus({ preventScroll: true })
      })
    }
  }, [overlay])

  const close = useCallback((section = 'works') => {
    if (opener.current && history.state?.archiveOverlay) history.back()
    else {
      history.replaceState(null, '', '/' + location.search + '#' + section)
      setAddress(readAddress())
      requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ behavior: 'instant' }))
    }
  }, [])
  return { slug, unknown, overlay, origin: origin.current, close }
}
