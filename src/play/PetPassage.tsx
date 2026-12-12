import { useLayoutEffect, useRef, type RefObject } from 'react'
import { cardAnchorRows } from '../badge/anchorRows'
import { jumpAtlas } from './greeting'
import mobilePeek from './peek-mobile.webp'
import usePhone from '../usePhone'
import './PetPassage.css'

type Props = {
  anchors: RefObject<readonly { x: number; y: number }[]>
  hero: RefObject<HTMLElement | null>
  movePet: RefObject<(() => void) | null>
}
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t) }
const landed = .855
// Keep the resting pose 65.3% down the edge, with 57% of the sprite exposed.
const peekRow = (.653 - cardAnchorRows[1]) / (cardAnchorRows[2] - cardAnchorRows[1])
const peekFraction = .57
const portraitRatio = 1.6 / 2.25
const quietMs = 340
const poses = [1, 0, 4, 5, 6, 7, 8, 9, 10, 0, 1]

export default function PetPassage({ anchors, hero, movePet }: Props) {
  const jump = useRef<HTMLAnchorElement>(null)
  const beam = useRef<HTMLSpanElement>(null)
  const phone = usePhone()

  useLayoutEffect(() => {
    const start = hero.current!
    const target = document.querySelector<HTMLElement>('[data-pet-landing]')
    const works = document.getElementById('works')
    const sprite = jump.current!
    const line = beam.current!
    if (!target || !works) return
    const strip = target.closest<HTMLElement>('.works-play-grid')
    const demo = target.closest<HTMLElement>('.works-pet-demo')
    const root = document.documentElement
    let measuredY = window.scrollY
    let scrollY = measuredY
    let section = start.getBoundingClientRect()
    let worksTop = works.getBoundingClientRect().top
    let landing = target.getBoundingClientRect()
    let frame = 0
    let scrollFrame = 0
    let ready = phone
    let released = false
    let lastPose = -1
    const atlas = new Image()
    const hide = () => {
      if (!sprite.hidden) sprite.hidden = true
      if (!line.hidden) line.hidden = true
      root.removeAttribute('data-pet-traveling')
    }

    // Both endpoints are real on-screen positions. Wheel, drag, anchor navigation
    // and reverse scrolling all seek the same short sequence of drawn poses.
    function draw() {
      const points = anchors.current
      const shift = measuredY - scrollY
      const progress = clamp(-(section.top + shift) / Math.max(1, worksTop - section.top))
      if (progress < .42) released = false
      if (progress > .45 && demo?.dataset.interacting === 'true') released = true
      if (!ready || points.length !== 6 || released || progress >= landed) { hide(); return }
      // The projected edge defines both the clip direction and its outward offset.
      // A signed width distinguishes a tilted front from the back during a flip.
      const [top, mid, bottom, , opposite] = points
      const dx = bottom.x - top.x
      const dy = bottom.y - top.y
      const span = Math.hypot(dx, dy)
      if (span < 1) { hide(); return }
      const normalX = dy / span
      const normalY = -dx / span
      const faceWidth = (opposite.x - mid.x) * normalX + (opposite.y - mid.y) * normalY
      const cardH = span / (cardAnchorRows[2] - cardAnchorRows[0])
      if (progress < .5 && faceWidth < cardH * .28) { hide(); return }
      const width = Math.abs(faceWidth)
      const left = faceWidth >= 0 ? 1 : 4
      const takeoff = clamp((progress - .035) / .12)
      const flight = clamp((progress - .115) / (landed - .115))
      const t = smooth(flight)
      const mobile = section.width <= 700
      const startSize = Math.min(116, Math.max(64, cardH * portraitRatio * .32))
      const edgeX = mix(points[left].x, points[left + 1].x, peekRow)
      const edgeY = mix(points[left].y, points[left + 1].y, peekRow)
      // Tuck behind the card when dragged too close to a viewport edge.
      const room = Math.min(edgeX, section.width - edgeX, edgeY, section.height - edgeY)
      const peek = peekFraction * smooth((room / startSize - .22) / .4)
      const exposed = mix(peek, 1, takeoff)
      const offset = startSize * mix(peek - .5, peekFraction, takeoff)
      const originX = section.left + edgeX - normalX * offset
      const originY = section.top + edgeY - normalY * offset
      const destinationX = landing.left + landing.width / 2
      if (!landing.width || destinationX < 0 || destinationX > section.width) { hide(); return }

      const arc = 4 * flight * (1 - flight)
      const size = mix(startSize, landing.width, t) * (1 - (mobile ? .64 : .32) * arc)
      const y = mix(originY, landing.top + landing.height / 2, t) + shift - section.height * .13 * arc
      // Swing around the heading, then land inside the food card.
      const swing = smooth((progress - .41) / .17) * smooth((landed - progress) / (mobile ? .12 : .18))
      const waypoint = Math.min(section.width - 38, Math.max(490, section.width * .4))
      const x = mix(mix(originX, destinationX, t), waypoint, swing)
      const tilt = Math.atan2(normalY, normalX) * (1 - smooth(takeoff))
      const angle = -38 * (1 - takeoff) + 12 * arc - 20 * swing
      const pose = poses[Math.floor(progress / landed * poses.length)]
      if (sprite.hidden !== (exposed === 0)) sprite.hidden = exposed === 0
      if (sprite.inert !== (progress > .09)) sprite.inert = progress > .09
      if (pose !== lastPose) {
        sprite.style.setProperty('--pose', (pose % 4) * 100 / 3 + '% ' + Math.floor(pose / 4) * 50 + '%')
        lastPose = pose
      }
      sprite.style.transform = `translate3d(${x - 60}px,${y - 60}px,0) rotate(${tilt}rad) scale(${size / 120})`
      sprite.style.clipPath = `inset(0 ${100 * (1 - exposed)}% 0 0)`
      sprite.style.setProperty('--lean', angle + 'deg')
      sprite.style.setProperty('--from-back', String(smooth((progress - .5) / .1)))
      root.toggleAttribute('data-pet-traveling', progress > 0)
      const scan = clamp((progress - .015) / .48)
      const hideLine = scan === 0 || scan === 1
      if (line.hidden !== hideLine) line.hidden = hideLine
      if (!line.hidden) {
        const x0 = points[left].x + width * .35
        const y0 = section.top + points[left].y + .417 * cardH
        const length = mix(width * .58, section.width, scan)
        line.style.transform = 'translate3d(' + (mix(x0, section.width / 2, scan) - 50) + 'px,' +
          (mix(y0, (section.bottom + worksTop) / 2, scan) + shift) + 'px,0) scaleX(' + length / 100 + ')'
        line.style.opacity = String(Math.sin(Math.PI * scan))
      }
    }

    // Compare the card edges in screen pixels. The strap can keep vibrating
    // after the printed face looks still, and a turnaround only pauses briefly.
    const reference = new Float64Array(12)
    let sampled = false
    let quietTimer = 0
    const followCard = () => {
      const points = anchors.current
      const tolerance = quietTimer ? 1.2 : 3
      if (points.length === 6 && (!sampled || points.some((point, i) =>
        Math.abs(point.x - reference[2 * i]) > tolerance ||
        Math.abs(point.y - reference[2 * i + 1]) > tolerance
      ))) {
        points.forEach(({ x, y }, i) => {
          reference[2 * i] = x
          reference[2 * i + 1] = y
        })
        if (sampled) {
          if (!quietTimer) start.setAttribute('data-swinging', '')
          window.clearTimeout(quietTimer)
          quietTimer = window.setTimeout(() => {
            quietTimer = 0
            start.removeAttribute('data-swinging')
          }, quietMs)
        }
        sampled = true
      }
      if (!scrollFrame && !frame) draw()
    }

    // Both endpoints move with the document. Re-measure only when layout changes,
    // and use the scroll offset to position the fixed sprite between those reads.
    const measure = () => {
      frame = 0
      measuredY = scrollY = window.scrollY
      section = start.getBoundingClientRect()
      worksTop = works.getBoundingClientRect().top
      landing = target.getBoundingClientRect()
      draw()
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure) }
    const onScroll = () => {
      const previousY = scrollY
      scrollY = window.scrollY
      if (frame || scrollFrame || Math.min(previousY, scrollY) > measuredY + worksTop) return
      // Let all scroll listeners read offsets before writing transforms.
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0
        if (!frame) draw()
      })
    }
    // The small, first-frame sprite can follow the same arc while the full
    // sequence downloads. The works section starts one divider below the fold.
    const art = sprite.querySelector('span')!
    art.style.backgroundImage = 'url(' + (phone ? mobilePeek : jumpAtlas) + ')'
    art.style.backgroundSize = phone ? '100% 100%' : ''
    atlas.onload = () => {
      ready = true
      art.style.backgroundImage = 'url(' + jumpAtlas + ')'
      art.style.backgroundSize = ''
      schedule()
    }
    const approach = phone ? new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      approach?.disconnect()
      atlas.src = jumpAtlas
    }) : null
    if (approach) approach.observe(works)
    else atlas.src = jumpAtlas
    movePet.current = followCard
    followCard()
    const observer = new ResizeObserver(schedule)
    observer.observe(start)
    observer.observe(works)
    observer.observe(target)
    document.fonts.addEventListener('loadingdone', schedule)
    window.addEventListener('resize', schedule)
    const interaction = new MutationObserver(schedule)
    if (demo) interaction.observe(demo, { attributes: true, attributeFilter: ['data-interacting'] })
    strip?.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      movePet.current = null
      window.clearTimeout(quietTimer)
      start.removeAttribute('data-swinging')
      atlas.onload = null
      approach?.disconnect()
      observer.disconnect()
      interaction.disconnect()
      strip?.removeEventListener('scroll', schedule)
      document.fonts.removeEventListener('loadingdone', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(scrollFrame)
      hide()
    }
  }, [anchors, hero, movePet, phone])

  return <div className="pet-passage">
    <span ref={beam} className="pet-passage-line" hidden aria-hidden="true"/>
    <a hidden ref={jump} href="#works" className="pet-peek" aria-label="跟沅汽咪去作品区，喂它一口"
      ><span/></a>
  </div>
}
