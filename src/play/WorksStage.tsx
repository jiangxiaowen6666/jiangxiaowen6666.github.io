import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import BorderGlow from '../components/fx/BorderGlow/BorderGlow'
import { works } from '../content/projects'
import { stagePreviews, type StageProps } from './StageDemos'
import './WorksStage.css'

const pearl = ['#F5C2E7', '#C4B5FD', '#A5F3FC']

function initialSlot() {
  const slug = location.hash.match(/^#\/works\/([^/]+)/)?.[1] ?? new URLSearchParams(location.search).get('works')
  return Math.max(0, works.findIndex(work => work.slug === slug))
}

function SlotIcon({ slug }: { slug: string }) {
  return <svg aria-hidden="true" className="stage-icon" viewBox="0 0 40 40" fill="none"
    stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    {slug === 'yuanqimi' && <>
      <path d="M6 19Q4 12 6 6Q11 6 16 12Q20 11 24 12Q29 6 34 6Q36 12 34 19Q36 22 35 25C33 37 7 37 5 25Q4 22 6 19Z"/>
      <path d="M11 22q2-3 4 0m10 0q2-3 4 0m-12 4q2 2 3-1 1 3 3 1M2 23l6 1m-6 4 6-1m30-4-6 1m6 4-6-1"/>
    </>}
    {slug === 'formlab' && <>
      <path d="M3 28 17 6l14 22H3ZM1 16l15 4 6-5m0 0 16-8m-16 8 16-3m-16 3 16 2m-16-2 16 8"/>
      <path opacity=".6" d="M9 33h23"/>
    </>}
    {slug === 'studio' && <>
      {[0, 120, 240].map(angle => <ellipse key={angle} cx="20" cy="15" rx="16" ry="8.5" transform={'rotate(' + angle + ' 20 20)'}/>)}
      <circle cx="20" cy="20" r="1.5" fill="currentColor"/>
    </>}
    {slug === 'knowledge' && <>
      <path d="M20 34C15 30 9 30 4 30V9q11-1 16 4v21c4-4 11-4 16-4V14M9 16q4 0 6 2m-6 4q4 0 6 2"/>
      <path d="M29 3q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7Z"/>
    </>}
  </svg>
}

function PetOrbit() {
  return <svg aria-hidden="true" className="stage-orbit" viewBox="0 0 660 350" fill="none">
    <defs>
      <linearGradient id="pet-halo">
        <stop stopColor="#f5c2e7" stopOpacity=".12"/>
        <stop offset=".32" stopColor="#f0cbff" stopOpacity=".8"/>
        <stop offset=".68" stopColor="#C4B5FD" stopOpacity=".72"/>
        <stop offset="1" stopColor="#a5f3fc" stopOpacity=".16"/>
      </linearGradient>
      <path id="pet-spark" d="M0-9Q.6-.6 7 0Q.6.6 0 9Q-.6.6-7 0Q-.6-.6 0-9" />
    </defs>
    <g stroke="url(#pet-halo)">
      <ellipse cx="330" cy="308" rx="181" ry="18"/>
      <ellipse cx="330" cy="308" rx="235" ry="27" opacity=".62"/>
      <ellipse cx="330" cy="308" rx="276" ry="35" strokeDasharray="1 6" opacity=".65"/>
      <ellipse cx="330" cy="173" rx="246" ry="82" transform="rotate(-21 330 173)" opacity=".58"/>
    </g>
    <g fill="#ffe1fc">
      <use href="#pet-spark" transform="translate(172 106)"/>
      <use href="#pet-spark" transform="translate(120 276) scale(.65)"/>
      <circle cx="105" cy="200" r="2.5"/><circle cx="204" cy="47" r="1.5"/>
    </g>
    <g fill="#c6f7ff">
      <use href="#pet-spark" transform="translate(513 222) scale(.9)"/>
      <use href="#pet-spark" transform="translate(562 100) scale(.55)"/>
      <circle cx="470" cy="60" r="3"/><circle cx="575" cy="186" r="1.6"/>
    </g>
  </svg>
}

export default function WorksStage({ active, reduced }: StageProps) {
  const [slot, setSlot] = useState(initialSlot)
  const stage = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = tabs.current!
    const tab = list.children[slot] as HTMLElement
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? 'instant' : 'smooth' })
  }, [slot, reduced])

  useEffect(() => {
    if (slot === 0) return
    const screen = stage.current!.closest('section')!
    // Reset only on the way back to the badge, never when a detail dialog opens.
    let top = screen.getBoundingClientRect().top
    const returnToBadge = () => {
      const next = screen.getBoundingClientRect().top
      if (next > top && next > innerHeight * .08 && !screen.closest('[inert]')) setSlot(0)
      top = next
    }
    const feed = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('.pet-peek, .end-answer a[href="#works"]')) setSlot(0)
    }
    window.addEventListener('scroll', returnToBadge, { passive: true })
    document.addEventListener('click', feed)
    return () => {
      window.removeEventListener('scroll', returnToBadge)
      document.removeEventListener('click', feed)
    }
  }, [slot])

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const last = works.length - 1
    const next = { ArrowLeft: slot === 0 ? last : slot - 1, ArrowRight: slot === last ? 0 : slot + 1,
      Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setSlot(next)
    const tab = tabs.current!.children[next] as HTMLButtonElement
    tab.focus({ preventScroll: true })
  }

  return <div className="works-stage" ref={stage}>
    <div className="stage-slots" ref={tabs} role="tablist" aria-label="切换试玩作品">
      {works.map((work, i) => <button id={'works-tab-' + (i + 1)} key={work.slug} type="button" role="tab"
        aria-controls={'works-panel-' + (i + 1)} aria-selected={slot === i} tabIndex={slot === i ? 0 : -1}
        onClick={() => setSlot(i)} onKeyDown={navigate}>
        <SlotIcon slug={work.slug}/>
        <span className="slot-number">{work.code.slice(2)}</span>
        <span className="slot-title">{work.title}</span>
      </button>)}
    </div>
    <BorderGlow tracking={active && !reduced} backgroundColor="#141417" borderRadius={18}
      glowColor="257 92 87" edgeSensitivity={14} glowRadius={22} glowIntensity={.85} coneSpread={20}
      fillOpacity={.14} colors={pearl}>
      {/* Keep all panels measurable for PetPassage, but only run the selected demo. */}
      {works.map((work, i) => {
        const selected = slot === i
        const Demo = stagePreviews[work.slug as keyof typeof stagePreviews]
        return <article key={work.slug} className="work-record stage-panel" role="tabpanel"
          id={'works-panel-' + (i + 1)} aria-labelledby={'works-tab-' + (i + 1)} inert={!selected}>
          <div className="stage-live" role="group" aria-label={work.title + '试玩'}>
            {work.slug === 'yuanqimi' && <PetOrbit/>}
            <Demo active={active && selected} reduced={reduced}/>
          </div>
          <div className="stage-description">
            <span className="stage-code">{work.code}</span>
            <h3>{work.title}</h3>
            <p>{work.summary}</p>
            <a href={'#/works/' + work.slug} data-project={work.slug} className="stage-detail cursor-target"
              aria-label={work.title + '，查看制作过程'}>
              {work.slug === 'yuanqimi' ? '看制作过程' : '进去看看'}
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none" strokeWidth="1.5">
                <path d="M3 13 13 3M3 3h10v10"/>
              </svg>
            </a>
          </div>
        </article>
      })}
    </BorderGlow>
  </div>
}
