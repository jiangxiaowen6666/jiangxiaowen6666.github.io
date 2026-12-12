import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type HTMLAttributes } from 'react'
import DecryptedText from './fx/DecryptedText/DecryptedText'
import ClickSpark, { type ClickSparkHandle } from './fx/ClickSpark/ClickSpark'
import Noise from './fx/Noise/Noise'
import usePhone from '../usePhone'
import '../styles/tokens.css'
import '../styles/archive-shell.css'

const ScrollReveal = lazy(() => import('./fx/ScrollReveal/ScrollReveal'))
const ScrollVelocity = lazy(() => import('./fx/ScrollVelocity/ScrollVelocity'))
const GradualBlur = lazy(() => import('./fx/GradualBlur/GradualBlur'))
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const subscribeMotion = (fn: () => void) => {
  motionPreference.addEventListener('change', fn)
  return () => motionPreference.removeEventListener('change', fn)
}
function useQuietMotion() {
  return useSyncExternalStore(subscribeMotion, () => motionPreference.matches)
}

export function CornerFrame({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`corner-frame ${className}`} {...props}>
    {children}
    <span aria-hidden="true" className="corner-frame-ink"><i/><i/><i/><i/></span>
  </div>
}

export function ScanHeader({ index, name }: { index: number; name: string }) {
  const label = String(index).padStart(2, '0')
  return <div className="scan-heading-strip">
    <span>SCAN {label} / {name}</span>
    <i aria-hidden="true"/>
    <span>{label} <span className="scan-count-total">/ 05</span></span>
  </div>
}

export function SectionTitle({ children, className = '', ...props }: Omit<HTMLAttributes<HTMLHeadingElement>, 'children'> & {children: string}) {
  const quiet = useQuietMotion()
  return <h2 className={`scan-section-title ${className}`} {...props}>
    {quiet ? children : <DecryptedText text={children} animateOn="view" speed={32} maxIterations={5}
      characters="01/×+·" scrambleColor="var(--scan-muted)"/>}
  </h2>
}

export function Reveal({ children, className = '' }: { children: string; className?: string }) {
  const quiet = useQuietMotion()
  const plain = <p className={`scan-copy ${className}`}>{children}</p>
  if (quiet) return plain
  return <Suspense fallback={plain}>
    <ScrollReveal splitBy="lines" mode="enter" effect="fade" duration={.44} stagger={.09}
      enableBlur={false} baseOpacity={.46} baseOffset={4} baseRotation={0}
      containerClassName={`scan-copy ${className}`} textClassName="scan-reveal-text">
      {children}
    </ScrollReveal>
  </Suspense>
}

const credit = 'JIANG XIAOWEN — MARKETING × AI BUILDER —'
const staticCredit = <div className="scan-divider-static">{Array(12).fill(credit).join('　')}</div>
export function Divider() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const phone = usePhone()
  const quiet = useQuietMotion() || phone
  useEffect(() => {
    if (!ref.current || quiet) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [quiet])
  return <div ref={ref} className="scan-divider" aria-hidden="true">
    {visible && !quiet ? <Suspense fallback={staticCredit}>
      <ScrollVelocity texts={[credit]} velocity={12} numCopies={12} gap={20} fontSize={10} fontWeight={500}
        scrollerClassName="scan-divider-line" parallaxClassName="scan-divider-track" />
    </Suspense> : staticCredit}
  </div>
}

export function AmbientSurface({ active = true }: { active?: boolean }) {
  const spark = useRef<ClickSparkHandle>(null)
  const quiet = useQuietMotion()
  const phone = usePhone()
  useEffect(() => {
    if (!active || quiet) return
    const onActivate = (event: MouseEvent) => {
      const target = event.target instanceof Element && event.target.closest('a[href], button:not([disabled]), [role="button"]')
      if (!target) return
      const rect = target.getBoundingClientRect()
      const x = event.detail ? event.clientX : rect.left + rect.width / 2
      const y = event.detail ? event.clientY : rect.top + rect.height / 2
      spark.current?.spark(x, y)
    }
    document.addEventListener('click', onActivate, true)
    return () => document.removeEventListener('click', onActivate, true)
  }, [active, quiet])
  return <div aria-hidden="true" className="scan-ambient" hidden={!active}>
    <Noise opacity={.026} fps={0} size={.7} contrast={.2} blendMode="normal" />
    {!phone && <Suspense fallback={null}>
      <GradualBlur position="top" strength={.23} height={20} layers={3} opacity={.5} zIndex={1}/>
      <GradualBlur position="bottom" strength={.23} height={20} layers={3} opacity={.5} zIndex={1}/>
    </Suspense>}
    {!quiet && <ClickSpark ref={spark} sparkColor="#a78bfa" sparkSize={3} sparkRadius={14}
      sparkWidth={1} sparkCount={6} duration={245} shape="line"/>}
  </div>
}
