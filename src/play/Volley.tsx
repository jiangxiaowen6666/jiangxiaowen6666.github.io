import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { VolleyballIcon } from '@hugeicons/core-free-icons'
import './Volley.css'

function Volley({ reduced, children }: { reduced: boolean; children: ReactNode }) {
  const trigger = useRef<HTMLButtonElement>(null)
  const ball = useRef<HTMLButtonElement>(null)
  const toss = useRef<(offset: number) => void>(() => {})
  const [court, setCourt] = useState<HTMLElement | null>(null)
  const [hits, setHits] = useState(0)
  const active = Boolean(court)

  useEffect(() => {
    const target = ball.current
    if (!court || !target || !trigger.current) return
    const rect = court.getBoundingClientRect()
    const source = trigger.current.getBoundingClientRect()
    const radius = target.offsetWidth / 2
    const left = rect.width > 1100 ? rect.width * .66 : 0
    const right = rect.width - radius * 2
    const ceiling = 72
    const gravity = 1.9 * rect.height
    let x = Math.min(right, source.right - rect.left - radius * 2)
    let y = source.top - rect.top - radius * 2 - 8
    let velocityX = -115
    let velocityY = 0
    let angle = 0
    let last = performance.now()
    let frame = 0
    let bounced = false
    function hit(offset: number) {
      velocityX = Math.max(-240, Math.min(240, velocityX * .45 + offset * 270))
      velocityY = -Math.sqrt(2 * gravity * Math.min(rect.height * .36, Math.max(72, y - ceiling)))
      bounced = false
    }
    function place() {
      target!.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + angle + 'deg)'
    }
    function animate(now: number) {
      const dt = Math.min(.033, (now - last) / 1000)
      last = now
      velocityY += gravity * dt
      y += velocityY * dt
      x += velocityX * dt
      angle += velocityX * dt * .9
      if (x < left || x > right) {
        x = Math.min(right, Math.max(left, x))
        velocityX *= -.88
      }
      if (y < ceiling) {
        y = ceiling
        velocityY = Math.abs(velocityY) * .42
      }
      const floor = rect.height - 2 * radius - (rect.width <= 700 ? 75 : 8)
      if (y >= floor && !bounced) {
        y = floor
        velocityY *= -.52
        bounced = true
      }
      if (y > rect.height) { setCourt(null); return }
      place()
      frame = requestAnimationFrame(animate)
    }
    place()
    toss.current = hit
    if (!reduced) {
      hit(-.28)
      frame = requestAnimationFrame(animate)
    }
    const end = () => setCourt(null)
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') end() }
    window.addEventListener('keydown', escape)
    window.addEventListener('resize', end)
    window.addEventListener('scroll', end, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', escape)
      window.removeEventListener('resize', end)
      window.removeEventListener('scroll', end)
    }
  }, [court, reduced])

  function bump(offset: number) {
    toss.current(offset)
    setHits(count => count + 1)
  }

  return <>
    <button className="volley-trigger" type="button" ref={trigger} aria-pressed={active}
      aria-label={active ? '结束颠球' : '前排球社社长，试试颠球'} title={active ? '结束颠球' : '试试颠球'}
      onClick={event => {
        setHits(0)
        setCourt(active ? null : event.currentTarget.closest<HTMLElement>('.hero'))
      }}>
      {children}<HugeiconsIcon icon={VolleyballIcon} size={16} strokeWidth={1.6}/>
    </button>
    {court && createPortal(<>
      <button className="volley-ball" ref={ball} aria-label="接球" type="button"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          const rect = event.currentTarget.getBoundingClientRect()
          bump(.5 - (event.clientX - rect.left) / rect.width)
        }} onClick={event => { if (!event.detail) bump(0) }}>
        <HugeiconsIcon icon={VolleyballIcon} size="100%" strokeWidth={.72}/>
      </button>
      <span className="volley-score" role="status">{hits ? '颠球 × ' + hits : '点球接住它'}</span>
    </>, court)}
  </>
}

export default Volley
