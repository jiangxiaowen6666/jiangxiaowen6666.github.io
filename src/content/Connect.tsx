import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CornerFrame, ScanHeader } from '../components/ArchiveShell'
import HoldPhone from '../components/HoldPhone'
import { playEdition } from '../play/edition'
import { EndNap } from '../play/EndNap'
import usePhone from '../usePhone'
import './connect.css'

const CircularText = lazy(() => import('../components/CircularText/CircularText'))
const TextPressure = lazy(() => import('../components/fx/TextPressure/TextPressure'))
const Magnet = lazy(() => import('../components/fx/Magnet/Magnet'))
const SwipeToast = lazy(() => import('../components/fx/SwipeToast/SwipeToast'))
const ContactActions = lazy(() => import('./ContactActions'))

function ContactMagnet({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  if (!enabled) return <>{children}</>
  return <Suspense fallback={children}><Magnet maxOffset={4} padding={22} magnetStrength={5} tilt={0} scale={1}>{children}</Magnet></Suspense>
}

const email = '2634139541@qq.com'
const github = 'https://github.com/jiangxiaowen6666'
const title = "LET'S TALK"

export default function Connect({ active, reduced }: { active: boolean; reduced: boolean }) {
  const phone = usePhone()
  const [toast, setToast] = useState(0)
  const [manual, setManual] = useState(false)
  const [liked, setLiked] = useState(false)
  const [near, setNear] = useState(false)
  const contact = useRef<HTMLElement>(null)
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!playEdition || !contact.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      observer.disconnect()
    }, { rootMargin: '600px' })
    observer.observe(contact.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (manual) { field.current?.focus({ preventScroll: true }); field.current?.select() }
  }, [manual])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setManual(false)
      setToast(count => count + 1)
    } catch {
      setToast(0)
      setManual(true)
      field.current?.select()
    }
  }

  const interactive = active && !reduced
  const staticTitle = <h2 className="connect-title-static" aria-label={title}>
    {Array.from(title, (letter, i) => <span key={i} aria-hidden="true">{letter === ' ' ? '\u00a0' : letter}</span>)}
  </h2>
  return <section id="contact" ref={contact} className="scan-screen scan-connect" aria-label="联系姜晓雯">
    <div className="scan-inner">
      <ScanHeader index={5} name="CONNECT"/>
      <CornerFrame className={playEdition ? 'connect-frame end-frame' : 'connect-frame'}>
        <div className="connect-title">
          {interactive && !phone ? <Suspense fallback={staticTitle}><TextPressure text={title} as="h2" className="connect-word" fontFamily="JXW Pressure, Inter, sans-serif"
            width weight italic={false} minFontSize={36} textColor="#BFC0C7" pressureColor="#F4F4F5"
            stroke strokeColor="#C4B5FD" strokeWidth={1} idle="none" clickRipple={false}
            smoothing={.16} radius={.24}/></Suspense> : staticTitle}
          {playEdition && (!phone || near || active) && <EndNap active={active} reduced={reduced} liked={liked}/>}
        </div>
        <p className="connect-intro">想聊 AI 小工具、有趣的内容合作，或者单纯来看看沅汽咪，都欢迎找我玩。</p>
        {playEdition ? <div className="contact-controls">
          {(near || active) && <Suspense fallback={null}>
            <ContactActions active={interactive} email={email} github={github} copy={copyEmail} copied={toast}
              liked={liked} onLike={setLiked}/>
          </Suspense>}
        </div> : <div className="connect-actions">
          <ContactMagnet enabled={interactive}><a href={github} className="connect-action cursor-target" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a></ContactMagnet>
          <ContactMagnet enabled={interactive}><button type="button" className="connect-action cursor-target" onClick={copyEmail}>复制邮箱</button></ContactMagnet>
          <ContactMagnet enabled={interactive}><HoldPhone/></ContactMagnet>
        </div>}
        {manual && <label className="connect-manual">请手动复制这个邮箱
          <input ref={field} readOnly value={email} onFocus={e => e.currentTarget.select()}/>
        </label>}
      </CornerFrame>
      <footer className="connect-footer">
        <small>© 2026 姜晓雯</small>
        <div aria-hidden="true" className="connect-seal">
          {active && <Suspense fallback={null}><CircularText text="MARKETING × AI BUILDER · JIANG XIAOWEN · " size={74} fontSize={7} fontWeight={650}
            spinDuration={active && !reduced ? 52 : 0} startAngle={-26} ring ringColor="currentColor" draggable={false} hoverTilt={0}/></Suspense>}
        </div>
        <small>Built with <a href="https://reactbits.dev/" target="_blank" rel="noreferrer">React Bits</a> · 设计工作台</small>
      </footer>
    </div>
    {toast > 0 && createPortal(<Suspense fallback={<div role="status" className="connect-copy-pending">邮箱已复制</div>}><SwipeToast key={toast} title="邮箱已复制" description={email}
      width={282} radius={16} duration={2600} closeButton onClose={() => setToast(0)}
      slideMs={reduced ? 0 : 220} className="connect-toast" background="var(--scan-card)" color="var(--scan-text)"
      fuseColor="var(--scan-accent)"/></Suspense>, document.body)}
  </section>
}
