import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { CornerFrame } from '../components/ArchiveShell'
import usePhone from '../usePhone'
import Stepper, { Step } from '../components/fx/Stepper/Stepper'
import CountUp from '../components/fx/CountUp/CountUp'
import type { ArchiveProject } from './projects'
import { playEdition } from '../play/edition'
import ArchivePlayback from '../play/ArchivePlayback'
import ArchiveDiagram from '../play/ArchiveDiagram'
import './project-detail.css'
import '../play/ArchiveFocus.css'

// Keep the dialog synchronous while loading the desktop grid and the GSAP heading on demand.
const GridScan = lazy(() => import('../components/fx/GridScan/GridScan'))
const MaskedHeading = lazy(() => import('../components/fx/MaskedHeading/MaskedHeading'))

const chapters = [
  { label: 'PROBLEM', title: '为什么想做这件事' },
  { label: 'BUILD', title: '我是怎么试的' },
  { label: 'RESULT', title: '后来怎么样了' },
]

interface DetailProps {
  glow: ReactNode
  project: ArchiveProject
  onClose: () => void
  origin: DOMRect | null
  reduced: boolean
  visible: boolean
}

export default function ProjectDetail({ project, onClose, origin, reduced, visible, glow }: DetailProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const reveal = useRef<Animation | null>(null)
  const paragraphs = useRef<(HTMLElement | null)[]>([])
  const [current, setCurrent] = useState(1)
  const isField = project.code.startsWith('F-')
  const isPhone = usePhone()

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node) return
    if (!node.open) {
      try { node.showModal() } catch { node.setAttribute('open', '') }
    }
    close.current?.focus({ preventScroll: true })
    return () => { try { node.close() } catch { node.removeAttribute('open') } }
  }, [])

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node || reduced || isPhone || !origin || !node.animate) return
    const x = Math.max(0, origin.left)
    const y = Math.max(0, origin.top)
    const right = Math.max(0, innerWidth - origin.right)
    const bottom = Math.max(0, innerHeight - origin.bottom)
    const start = `inset(${y}px ${right}px ${bottom}px ${x}px round 16px)`
    const end = 'inset(0 0 0 0 round 0px)'
    const anim = playEdition
      ? node.animate([
          { clipPath: start, transform: 'scale(.96)' },
          { clipPath: end, transform: 'scale(1)' },
        ], { duration: 390, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })
      : node.animate([{ clipPath: start }, { clipPath: end }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' })
    reveal.current = anim
    return () => {
      anim.onfinish = null
      anim.cancel()
      reveal.current = null
    }
  }, [reduced, origin, project.slug])

  function dismiss() {
    const anim = reveal.current
    if (!playEdition || !anim || reduced || !visible) {
      onClose()
      return
    }
    if (anim.playbackRate < 0) return
    anim.onfinish = onClose
    anim.playbackRate = -1.8
    anim.play()
  }

  useEffect(() => {
    const area = scroll.current
    if (!area) return
    area.scrollTop = 0
    let frame = 0
    const measure = () => {
      frame = 0
      const cutoff = area.getBoundingClientRect().top + Math.min(area.clientHeight * .34, 260)
      const atEnd = area.scrollTop > 0 && area.scrollTop + area.clientHeight >= area.scrollHeight - 3
      const count = paragraphs.current.filter(section => section && section.getBoundingClientRect().top <= cutoff).length
      setCurrent(atEnd ? chapters.length : Math.max(1, count))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure) }
    area.addEventListener('scroll', schedule, { passive: true })
    const resize = new ResizeObserver(schedule)
    resize.observe(area)
    measure()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      area.removeEventListener('scroll', schedule)
    }
  }, [project.slug])

  function readStep(step: number) {
    const area = scroll.current
    const section = paragraphs.current[step - 1]
    if (!area || !section) return
    const offset = Math.min(area.clientHeight * .34, 260) - 3
    const top = area.scrollTop + section.getBoundingClientRect().top - area.getBoundingClientRect().top - offset
    area.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' })
  }

  function keepTabInside(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return
    const nodes = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]')]
      .filter(node => node.getClientRects().length)
    if (!nodes.length) return
    const first = nodes[0], last = nodes[nodes.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return <dialog ref={dialog} className="project-dialog" aria-labelledby="project-detail-title" aria-modal="true"
    data-archive-open={playEdition || undefined}
    onKeyDown={keepTabInside} onCancel={event => { event.preventDefault(); onClose() }}>
    <div className="project-detail-field" aria-hidden="true" data-active={visible && !reduced && !isPhone}>
      {visible && !reduced && !isPhone && <Suspense fallback={null}>
        <GridScan linesColor="#ffffff" scanColor="#a78bfa" cells={9}
          lineThickness={.8} scanDuration={5} scanDelay={1.25} scanWidth={.6} reflection={.08}
          depth={3.2} depthFade={.65} shading={.3} glow={.35} interactive={false} clickEffect="none"
          points={false} parallax={0} intro={false} dpr={.75}/>
      </Suspense>}
    </div>
    <header className="project-bar">
      <span>{isField ? 'SCAN 02 / FIELD' : 'SCAN 01 / WORKS'}</span>
      <i aria-hidden="true"/><span className="project-bar-code">{project.code}</span>
      <button ref={close} type="button" onClick={event => event.detail ? dismiss() : onClose()} aria-label="关闭详情（Escape）">关闭 <kbd>ESC</kbd></button>
    </header>
    <div className="project-detail-scroll" ref={scroll} tabIndex={0} aria-label="项目详情">
      <article className="project-sheet">
        <header className="project-lead">
          <p className="project-meta"><span>{project.kind}</span><i aria-hidden="true"/><span>{project.year}</span></p>
          <Suspense fallback={<h1 className="project-title" id="project-detail-title">{project.title}</h1>}>
            <MaskedHeading tag="h1" id="project-detail-title" text={project.title} src={project.cover}
              className="project-title" weight={800} textScale={.078} tracking={-.04} lineHeight={1.16}
              align="left" outline outlineColor="rgb(255 255 255 / 68%)" outlineWidth={.65}
              brightness={1.15} saturation={.8} reveal="none" parallax={0} drift={0} />
          </Suspense>
          <p className="project-summary">{project.summary}</p>
        </header>
        <div className="project-evidence">
          <CornerFrame className="project-exhibit" data-archive-lock={playEdition && !reduced || undefined}>
            {playEdition && project.slug === 'yuanqimi' ? <ArchivePlayback reduced={reduced} visible={visible}/> : <figure>
              <div className="project-art">
                {playEdition && isField ? <ArchiveDiagram project={project} enabled={visible && !reduced}/>
                  : <img src={project.cover} loading="lazy" alt={project.title + '的项目示意图'} />}
              </div>
              <figcaption><span>{project.code} / FIG. 01</span><span>{isField ? '根据工作思路重绘' : '项目示意图'}</span></figcaption>
            </figure>}
          </CornerFrame>
          <div className="project-reading">
            <Stepper step={current} onStepChange={readStep} linear={false} indicator="bars" showFooter={false}
              frame={false} transition="none" accentColor="#a78bfa" width="100%" className="project-reading-rail"
              aria-label="跳转到项目段落">
              {chapters.map(chapter => <Step key={chapter.label} title={chapter.title}/>)}
            </Stepper>
            {chapters.map((chapter, index) => <section key={chapter.label}
              ref={element => { paragraphs.current[index] = element }} data-reading={current === index + 1}
              className="project-chapter" aria-labelledby={`project-chapter-${index}`}>
              <p className="project-chapter-eyebrow"><span>0{index + 1}</span> / {chapter.label}</p>
              <h2 id={`project-chapter-${index}`}>{chapter.title}</h2>
              <p>{project.steps[index]}</p>
            </section>)}
            {project.stat && <div className="project-stat">
              <strong>{reduced ? project.stat.value : <CountUp from={0} to={project.stat.value} trigger="view" duration={.85}/>}</strong>
              <span>{project.stat.label}</span>
            </div>}
          </div>
        </div>
        <footer className="project-credit"><span>补充说明</span><p>{project.credit}</p></footer>
      </article>
    </div>
    {glow}
  </dialog>
}
