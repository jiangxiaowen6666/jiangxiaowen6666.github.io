import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import CircularText from './CircularText/CircularText'
import { issueStageStart, type IssueStage } from './IssuanceOverlay'
import { jiangContours } from './TechText/jiangContours'
import '@fontsource/inter/latin-900.css'
import './Viewfinder.css'
import { playEdition } from '../play/edition'
import { watchScrollActivity } from '../scrollActivity'
import usePhone from '../usePhone'

const GridScan = lazy(() => import('./fx/GridScan/GridScan'))
const TechText = lazy(() => import('./TechText/TechText'))
const SilverField = lazy(() => import('../effects/LiquidChrome/LiquidChrome'))
const pearlPalette = ['#F5C2E7', '#C4B5FD', '#A5F3FC'] as const

interface ViewfinderProps {
  theme: 'C' | 'D'
  reduced: boolean
  active: boolean
  pearl?: boolean
  issueStage?: IssueStage
  issueStartedAt?: number
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

function HangzhouTime() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return <time dateTime={time.toISOString()}>HANGZHOU {clock.format(time)}</time>
}

// The grid owns the background WebGL context. The soft pearl wash above it
// uses composited gradients with the same top-centre origin and colour order.
function PearlLight({ moving }: { moving: boolean }) {
  const light = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = light.current
    if (!moving || !element) return
    const aim = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const x = Math.max(-1, Math.min(1, 2 * event.clientX / innerWidth - 1))
      element.style.setProperty('--pearl-aim', `${-x * 2.4}deg`)
    }
    const centre = () => element.style.removeProperty('--pearl-aim')
    window.addEventListener('pointermove', aim, { passive: true })
    document.documentElement.addEventListener('pointerleave', centre)
    return () => {
      window.removeEventListener('pointermove', aim)
      document.documentElement.removeEventListener('pointerleave', centre)
      centre()
    }
  }, [moving])
  return <div ref={light} className="id-viewfinder__rays" data-moving={moving || undefined}><i/></div>
}

export default function Viewfinder({ theme, reduced, active, pearl, issueStage, issueStartedAt }: ViewfinderProps) {
  const terminal = theme === 'C'
  const pearlFilm = terminal && pearl
  const isPhone = usePhone()
  const stage = pearlFilm && !reduced && !isPhone ? issueStage : undefined
  // Keep the rendered canvases in place across the navigation threshold.
  // While the page moves, let the compositor scroll their last frames.
  const [scrolling, setScrolling] = useState(false)
  useEffect(() => {
    if (!terminal || !active || reduced || stage || isPhone) return
    return watchScrollActivity(setScrolling)
  }, [terminal, active, reduced, stage, isPhone])
  const paused = !active || (scrolling && !stage && !reduced)
  const trace = stage && issueStartedAt !== undefined
    ? { font: jiangContours, startsAt: issueStartedAt + issueStageStart.trace, duration: issueStageStart.drop - issueStageStart.trace }
    : undefined
  const stageStyle = useMemo(() => {
    if (!stage || issueStartedAt === undefined) return undefined
    const late = Math.max(0, performance.now() - issueStartedAt - issueStageStart[stage])
    return { '--issue-late': `-${late}ms` } as CSSProperties
  }, [stage, issueStartedAt])
  const seal = active && <div className="id-viewfinder__seal">
    <CircularText text="MARKETING × AI BUILDER · JIANG XIAOWEN · " size={terminal ? 88 : 126}
      fontSize={terminal ? 8.4 : 12} fontWeight={650} spinDuration={reduced || isPhone ? 0 : 45} startAngle={-26}
      ring ringColor="currentColor" draggable={false} hoverTilt={0}>
      <span className="id-viewfinder__iris" />
    </CircularText>
  </div>
  return <div className="id-viewfinder" data-stock={theme} data-pearl={pearlFilm || undefined}
    data-issue-stage={stage} style={stageStyle} aria-hidden="true">
    {!terminal && active && !reduced && !isPhone && <Suspense fallback={null}>
      <SilverField className="id-viewfinder__silver" color="#bdbec2" speed={.12}
        amplitude={.55} roughness={.36} detail={3} exposure={1.15}
        rippleStrength={.12} intro={false} lightMode maxDevicePixelRatio={1}/>
    </Suspense>}
    {terminal && <div className="id-viewfinder__field">
      {!reduced && !isPhone && <Suspense fallback={null}>
        <GridScan paused={paused} linesColor="#FFFFFF" scanColor="#FFFFFF" cells={12}
          depth={3.4} depthFade={0.65} reflection={0.14} points={false} glow={0.42}
          scanDuration={4} scanDelay={2} shading={0.35} lineThickness={0.75}
          parallax={playEdition ? .11 : 0} clickEffect={playEdition ? 'ping' : 'none'}
          pearlLens={playEdition && !stage} interactive={playEdition && !stage} enableWebcam={false}
          enableGyro={false} intro={false} dpr={1}/>
      </Suspense>}
      {isPhone && <div className="id-viewfinder__mobile-grid" />}
      {pearlFilm && <PearlLight moving={active && !reduced && !isPhone}/>}
    </div>}
    <div className="id-viewfinder__frame">
      <div className="id-viewfinder__corner id-viewfinder__nw"><span>SCANNING ID…</span></div>
      <div className="id-viewfinder__corner id-viewfinder__ne"><span>{active && <HangzhouTime/>}</span></div>
      <div className="id-viewfinder__corner id-viewfinder__sw"><span>LAT 30.27 / LNG 120.15</span></div>
      <div className="id-viewfinder__corner id-viewfinder__se">{!terminal && <span>STATUS: OPEN TO CHAT</span>}</div>
      <i className="id-viewfinder__sight"/>
      {terminal && <div className="id-viewfinder__word">
        {isPhone ? (
          <svg className="id-viewfinder__mobile-word" viewBox="0 0 600 180" preserveAspectRatio="xMidYMid meet">
            <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle"
              fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeDasharray="5 4"
              fontFamily="Inter, -apple-system, sans-serif" fontWeight="900" fontSize="148" letterSpacing="4">
              JIANG
            </text>
          </svg>
        ) : <Suspense fallback={null}>
          <TechText paused={paused} text="JIANG" poster="outline" fontFamily="Inter, sans-serif" fontWeight={900}
            fontSize={1600} letterSpacing={0} color="#FFFFFF" accentColor="#FFFFFF"
            trace={trace} outlinePalette={pearlFilm ? pearlPalette : undefined}
            outlineOpacity={{ idle: .22, hover: .6 }}
            dashLength={5} dashGap={3} strokeWidth={1.7} reach={125} softness={0.64}
            reveal={reduced ? 'off' : 'area'} specks={0} selection={false} labels={false}
            draggable={false} clickKick={false} sweep={false}/>
        </Suspense>}
      </div>}
      {terminal && seal}
    </div>
    {!terminal && seal}
  </div>
}
