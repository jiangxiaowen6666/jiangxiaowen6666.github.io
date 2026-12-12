import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ScanHeader, SectionTitle } from '../components/ArchiveShell'
import { playEdition } from '../play/edition'
import { EndPrompt } from '../play/EndPrompt'
import pawImage from '../badge/yuanqimi-paws.png'
import mobilePaws from '../badge/yuanqimi-paws-mobile.webp'
import useNearbyMedia from '../useNearbyMedia'
import usePhone from '../usePhone'
import './log.css'

const TextType = lazy(() => import('../components/fx/TextType/TextType'))
const LogoLoop = lazy(() => import('../components/fx/LogoLoop/LogoLoop'))
const StickerPeel = lazy(() => import('../components/fx/StickerPeel/StickerPeel'))
const SplitFlapText = lazy(() => import('../components/fx/SplitFlapText/SplitFlapText'))

const history = [
  ['2023.09', '浙江工业大学之江学院 · 市场营销'],
  ['2024.09', '之江排球社 · 社长，统筹「卓越杯」赛事'],
  ['2025.06', '杭州咪汪 · 市场营销实习'],
  ['2026.07', '跳帧工场 · 新媒体运营实习'],
  ['2026', 'AI 产品实践与个人小工具'],
]
const transcript = history.map(([date, text]) => `> ${date.padEnd(7)}  ${text}`).join('\n')
const methods = [
  ['先嫌麻烦', '遇到反复做、让人头大的小事，先记下来。'],
  ['拆开看懂', '弄明白每一步怎么连起来的，不糊里糊涂。'],
  ['先捏个能玩的', '和 AI 一起先把东西做出来，能点、能跑就行。'],
  ['自己真用一遍', '放回原来的生活或工作里试，别光看着好看。'],
  ['留给下次用', '顺手收好参数和笔记，下次自己或别人都能直接接着用。'],
]
const tools = ['Codex', 'ChatGPT', 'Antigravity', 'Figma', '小红书']
const logos = tools.map(tool => ({ node: <span>{tool}</span>, title: tool }))

const secrets = [
  { name: '沅汽咪', src: pawImage, size: 88, angle: -12, note: '怕披萨挡住小猫的脸，我一帧帧调了 14 帧。' },
  { name: '排球', src: '/play/volley.svg', size: 68, angle: 14, note: '带排球社办「卓越杯」，我在场边练出了抗压能力。' },
]

function Sticker({ item, animate }: { item: typeof secrets[number]; animate: boolean }) {
  const sticker = useRef<HTMLDivElement>(null)
  const nearby = useNearbyMedia(sticker)
  const phone = usePhone()
  const [open, setOpen] = useState(false)
  const finePointer = typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 701px)').matches
  return <div className="log-secret" ref={sticker} data-open={open}>
    <button type="button" aria-expanded={open} aria-label={open ? '贴回' + item.name : '揭开' + item.name + '贴纸'}
      onClick={() => setOpen(!open)}>
      <span aria-live="polite">{open && item.note}</span>
      {nearby && !open && <img src={phone && item.src === pawImage ? mobilePaws : item.src} width={item.size}
        alt="" draggable={false} decoding="async" loading="lazy"
        style={{ transform: 'rotate(' + item.angle + 'deg)' }}/>}
    </button>
    {animate && finePointer && !open && <Suspense fallback={null}>
      <StickerPeel imageSrc={item.src} width={item.size} rotate={item.angle} intro={false}
        draggable={false} pullToPeel peelBackHoverPct={18} peelBackActivePct={95}
        finish="holo" lightingIntensity={.35} shadowIntensity={.34} curlRadius={7} dpr={1.5}
        onClick={() => setOpen(true)} aria-hidden="true"/>
    </Suspense>}
  </div>
}

export default function Log({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [settled, setSettled] = useState(false)
  const visited = useRef(false)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (active) visited.current = true
    else if (visited.current) setSettled(true)
  }, [active])
  useEffect(() => {
    const entries = list.current?.querySelectorAll('li')
    if (!entries || reduced || !active) return
    const observer = new IntersectionObserver(results => {
      for (const result of results) {
        if (result.isIntersecting) {
          result.target.setAttribute('data-lit', 'true')
          observer.unobserve(result.target)
        }
      }
    }, { threshold: .6 })
    entries.forEach(entry => observer.observe(entry))
    return () => observer.disconnect()
  }, [active, reduced])
  const staticLog = <pre className="log-transcript">{transcript}{!playEdition && <span className="log-still-cursor">_</span>}</pre>
  const staticTools = <ul>{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
  return <section id="about" className="scan-screen scan-log" aria-labelledby="log-title">
    <div className="scan-inner">
      <ScanHeader index={3} name="LOG"/>
      <div className="log-heading">
        <SectionTitle id="log-title">成长日志</SectionTitle>
        {playEdition && <div className="log-secrets">
          <span>揭开看看 ↗</span>
          {secrets.map(item => <Sticker key={item.name} item={item} animate={active && !reduced}/>)}
        </div>}
      </div>
      <div className="log-spread">
        <div className={playEdition ? 'log-terminal end-terminal' : 'log-terminal'}>
          <div className="log-window-title"><span aria-hidden="true" className="log-prompt-mark">›_</span><span>经历记录</span>
            <small>2023 — 2026</small></div>
          <div className="log-terminal-body">
            <ol className="log-sr">{history.map(([date, text]) => <li key={date}>{date}　{text}</li>)}</ol>
            <div aria-hidden="true">
              {active && !reduced && !settled ? <Suspense fallback={staticLog}><TextType text={transcript} as="pre" typingSpeed={13} initialDelay={50}
                loop={false} showCursor={!playEdition} cursorStyle="underscore" cursorColor="var(--scan-accent)" cursorGlide={false} className="log-transcript"/></Suspense> : staticLog}
            </div>
          </div>
          {playEdition && <EndPrompt active={active && !reduced} tools={tools}/>}
        </div>
        <div className="log-methods">
          <h3>我是怎么把想法做出来的</h3>
          <ol ref={list}>{methods.map(([title, description], i) => <li key={title} style={{ transitionDelay: `${i * 55}ms` }}>
            <span className="log-node" aria-hidden="true"/>
            <div className="log-method-number">{playEdition && active && !reduced
              ? <Suspense fallback={'0' + (i + 1)}><SplitFlapText text={'0' + (i + 1)} loop={false} padTo={2}
                  charset="numeric" flipDuration={.085} flipsPerChar={3 + i} stagger={.04} fontSize={17}
                  gap={2} tileRadius={3} tileColor="#26232e" textColor="#e4ddff" glare={.15} depth={.25}/></Suspense>
              : '0' + (i + 1)}</div>
            <div><strong>{title}</strong><p>{description}</p></div>
          </li>)}</ol>
        </div>
      </div>
      <div className="log-tools">
        <p>常用工具</p>
        {active && !reduced ? <Suspense fallback={staticTools}><LogoLoop logos={logos} speed={22} logoHeight={15} gap={48}
          pauseOnHover fadeOut fadeOutWidth={28} fadeOutColor="#0b0b0c" ariaLabel="常用工具" className="log-tool-loop"/></Suspense> : staticTools}
      </div>
    </div>
  </section>
}
