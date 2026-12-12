import { useEffect, useRef, useState } from 'react'
import './EndNap.css'

// The first eight poses stretch awake. The next eight yawn and curl up again.
const resting = 15
const greeting = 7

export function EndNap({ active, reduced, liked }: { active: boolean; reduced: boolean; liked: boolean }) {
  const [frame, setFrame] = useState(resting)
  const sleeping = frame === resting
  const awake = frame === greeting

  useEffect(() => {
    if (!active) {
      setFrame(resting)
      return
    }
    if (sleeping) return
    if (reduced && !awake) {
      setFrame(greeting)
      return
    }
    const wait = awake ? 2500 : frame < greeting ? 120 : 140
    const timer = window.setTimeout(() => setFrame(reduced ? resting : frame + 1), wait)
    return () => window.clearTimeout(timer)
  }, [active, reduced, frame, sleeping, awake])

  return <button className="end-nap cursor-target" type="button"
    data-sleeping={active && sleeping} aria-label={sleeping ? '叫醒沅汽咪' : '让沅汽咪继续睡'}
    onClick={() => setFrame(sleeping ? (reduced ? greeting : 0) : resting)}>
    <span className="end-nap-sprite" aria-hidden="true">
      <img loading="lazy" decoding="async" draggable={false} alt="" src="/play/end/nap.webp"
        style={{ transform: 'translate(' + -(frame % 4) * 25 + '%, ' + -Math.floor(frame / 4) * 25 + '%)' }}/>
    </span>
    <small className="end-nap-sound" aria-live="polite">{awake ? '喵，找晓雯吗？' : sleeping ? 'z Z' : ''}</small>
    {liked && <i className="end-nap-heart" aria-hidden="true">♥</i>}
  </button>
}

export function PearlBurst() {
  const group = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!group.current) return
    const sparks = Array.from(group.current.children)
    const bursts = sparks.map((spark, i) => {
      const angle = i * 2 * Math.PI / sparks.length
      const x = Math.round(Math.cos(angle) * (i % 2 ? 83 : 107))
      const y = Math.round(Math.sin(angle) * (i % 2 ? 48 : 64))
      return spark.animate([
        { transform: 'translate(0, 0) rotate(0deg)', opacity: .85 },
        { transform: 'translate(' + x + 'px,' + y + 'px) rotate(150deg)', opacity: 0 },
      ], { duration: 500 + i % 3 * 60, easing: 'cubic-bezier(.23, 1, .32, 1)' })
    })
    return () => bursts.forEach(animation => animation.cancel())
  }, [])
  return <span ref={group} aria-hidden="true" className="end-burst">
    {Array.from({ length: 18 }, (_, index) => <i key={index}/>)}
  </span>
}
