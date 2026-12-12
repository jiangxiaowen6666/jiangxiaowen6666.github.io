// Share one passive listener. Only notify renderers at the two ends of a scroll.
const listeners = new Set<(moving: boolean) => void>()
let timer = 0

function onScroll() {
  const starting = !timer
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    timer = 0
    listeners.forEach(notify => notify(false))
  }, 140)
  if (starting) listeners.forEach(notify => notify(true))
}

export function watchScrollActivity(notify: (moving: boolean) => void) {
  if (!listeners.size) window.addEventListener('scroll', onScroll, { passive: true })
  listeners.add(notify)
  notify(!!timer)
  return () => {
    listeners.delete(notify)
    if (listeners.size) return
    window.removeEventListener('scroll', onScroll)
    clearTimeout(timer)
    timer = 0
  }
}
