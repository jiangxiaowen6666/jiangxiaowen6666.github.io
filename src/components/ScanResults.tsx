import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { playEdition } from '../play/edition'
import DecryptedText from './fx/DecryptedText/DecryptedText'
import './scan-results.css'

const Volley = lazy(() => import('../play/Volley'))

const results = [
  { label: 'ROLE', value: 'Marketing × AI Builder' },
  { label: 'BASED', value: '杭州 · Hangzhou' },
  { label: 'EDU', value: '浙工大之江学院 · 市场营销' },
  { label: 'NOW BUILDING', value: '沅汽咪桌宠 · 设计工作台' },
  { label: 'OFF-SCREEN', value: '前排球社社长' },
  { label: 'STATUS', value: 'Open to chat' },
] as const

type Point = { x: number; y: number }
interface ScanResultsProps {
  reduced: boolean
  anchorsRef: RefObject<readonly Point[]>
  updateLinesRef: RefObject<(() => void) | null>
}

export default function ScanResults({ reduced, anchorsRef, updateLinesRef }: ScanResultsProps) {
  const section = useRef<HTMLElement>(null)
  const [shown, setShown] = useState<number>(reduced ? results.length : 1)
  const [hovered, setHovered] = useState<number | null>(null)

  useEffect(() => {
    if (reduced) {
      setShown(results.length)
      return
    }
    const timers = results.slice(1).map((_, i) =>
      window.setTimeout(() => setShown(count => Math.max(count, i + 2)), (i + 1) * 120))
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [reduced])

  useLayoutEffect(() => {
    const root = section.current!
    const labels = Array.from(root.querySelectorAll<HTMLElement>('.scan-result'))
    const svg = root.querySelector('svg')!
    const paths = svg.querySelectorAll('path')
    const dots = svg.querySelectorAll('circle')
    let targets: Point[] = []

    // Label positions change on reflow only. Drag frames just project the six
    // new card-edge positions onto these cached label coordinates.
    const draw = () => {
      const anchors = anchorsRef.current
      if (!targets.length || anchors.length !== results.length) return
      for (let i = 0; i < results.length; i++) {
        const left = i < 3
        const a = anchors[i % 3]
        const b = anchors[i % 3 + 3]
        const start = (a.x < b.x) === left ? a : b
        const end = targets[i]
        const dx = end.x - start.x
        const elbow = start.x + Math.sign(dx) * Math.min(Math.abs(dx) * .45, Math.abs(end.y - start.y))
        paths[i].setAttribute('d', `M ${start.x} ${start.y} L ${elbow} ${end.y} H ${end.x}`)
        dots[i].setAttribute('cx', String(start.x))
        dots[i].setAttribute('cy', String(start.y))
      }
      if (!svg.hasAttribute('data-ready')) svg.setAttribute('data-ready', '')
    }
    const measure = () => {
      if (!svg.clientWidth) {
        targets = []
        return
      }
      const origin = root.getBoundingClientRect()
      targets = labels.map((label, i) => {
        const box = label.getBoundingClientRect()
        return {
          x: (i < 3 ? box.right + 12 : box.left - 12) - origin.left,
          y: box.top - origin.top + box.height / 2,
        }
      })
      draw()
    }
    updateLinesRef.current = draw
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    labels.forEach(label => observer.observe(label))
    measure()
    return () => {
      observer.disconnect()
      updateLinesRef.current = null
    }
  }, [anchorsRef, updateLinesRef])

  const visible = (i: number) => reduced || i % 3 * 2 + (i < 3 ? 0 : 1) < shown
  const decode = (text: string, i: number) => visible(i) && !reduced
    ? <DecryptedText text={text} animateOn="view" speed={26} maxIterations={6}
        characters="0123456789ABCDEF" scrambleColor="#aaa6b2" />
    : text
  return <section className="scan-results" ref={section} aria-label="扫描结果">
    <svg className="scan-results__lines" aria-hidden="true">
      {results.map(({ label }, i) => <g key={label} data-shown={visible(i)} data-hovered={hovered === i}>
        <path pathLength="1" />
        <circle r="2.6" />
      </g>)}
    </svg>
    <dl className="scan-results__labels">
      {results.map(({ label, value }, i) => <div className="scan-result" key={label}
        data-side={i < 3 ? 'left' : 'right'} data-row={i % 3} data-shown={visible(i)}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(i) }}
        onPointerLeave={() => setHovered(null)}>
        <dt><span>{decode(label, i)}</span></dt>
        <dd><span>
          {label === 'STATUS' && <i className="scan-result__status" aria-hidden="true" />}
          {playEdition && label === 'OFF-SCREEN' ?
            <Suspense fallback={value}><Volley reduced={reduced}>{decode(value, i)}</Volley></Suspense> :
            playEdition && (label === 'NOW BUILDING' || label === 'STATUS') ?
              <a className="scan-jump" href={label === 'STATUS' ? '#contact' : '#works'}>{decode(value, i)}</a>
              : decode(value, i)}
        </span></dd>
      </div>)}
    </dl>
  </section>
}
