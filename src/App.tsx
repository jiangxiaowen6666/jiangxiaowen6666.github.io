import { lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import BadgeView from './badge/Badge'
import { foilSamples, readFoilPattern } from './badge/foilPatterns'
import type { FoilSample } from './badge/foilPatterns'
import { AnimatedName, Background, Cursor } from './effects/ThemeEffects'
import ContentView from './content/Content'
import SiteNavigation from './components/SiteNavigation'
import { AmbientSurface, Divider } from './components/ArchiveShell'
import useActiveSection from './components/useActiveSection'
import IssuanceOverlay from './components/IssuanceOverlay'
import useIssuance from './components/useIssuance'
import ScanResultsView from './components/ScanResults'
import WorkSection from './content/WorkSection'
import { projects } from './content/projects'
import useArchiveRoute from './content/useArchiveRoute'
import HoldPhone from './components/HoldPhone'
import { playEdition, comparing, editionLink } from './play/edition'
import './play/edition.css'
const Badge = memo(BadgeView)
const ScanResults = memo(ScanResultsView)
const Works = memo(WorkSection)
const Content = memo(ContentView)
const PetPassage = lazy(() => import('./play/PetPassage'))
const GlowCursor = lazy(() => import('./components/fx/GlowCursor/GlowCursor'))
const fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 701px)')
function watchPointer(update: () => void) {
  fine.addEventListener('change', update)
  return () => fine.removeEventListener('change', update)
}
const NotFound = lazy(() => import('./content/NotFound'))
const ProjectDetail = lazy(() => import('./content/ProjectDetail'))

const GiantX = lazy(() => import('./components/GiantX'))
const EditorialArt = lazy(() => import('./components/EditorialArt'))
const Viewfinder = lazy(() => import('./components/Viewfinder'))
type Layout = 0 | 1 | 2 | 3 | 4
const compositions = ['工牌初版', '巨型 X', '杂志封面', '取景框', '滚动带'] as const

function LayoutPicker({ value, change }: { value: Layout; change: (value: Layout) => void }) {
  return <label className="layout-picker" data-cursor-target>
    <span>方案</span>
    <select aria-label="选择首页方案" value={value} onChange={event => change(Number(event.target.value) as Layout)}>
      {compositions.map((label, index) => <option key={label} value={index}>{label}</option>)}
    </select>
  </label>
}

const themes = { A: '暗夜全息', B: '奶白极简', C: '赛博终端', D: '液态银 Y2K' } as const
type Theme = keyof typeof themes
const debug = comparing && new URLSearchParams(location.search).has('layout')
const slugs = ['original', 'giant-x', 'editorial', 'viewfinder', 'marquee'] as const
type Selection = { layout: Layout; theme: Theme }
const themeKey = (layout: Layout) => layout === 0 ? 'jxw-original-theme' : 'jxw-poster-theme'

function readSelection(): Selection {
  const params = new URLSearchParams(location.search)
  const index = slugs.findIndex(slug => slug === params.get('layout'))
  let candidate = params.get('theme')
  if (index === -1 && !candidate) return { layout: 3, theme: 'C' }
  const layout = (index === -1 ? 0 : index) as Layout
  if (!candidate) {
    try { candidate = localStorage.getItem(themeKey(layout)) } catch { /* Use the default theme. */ }
  }
  const fallback = layout === 0 ? 'A' : 'C'
  const theme = candidate && Object.hasOwn(themes, candidate) &&
    (layout === 0 || candidate === 'C' || candidate === 'D') ? candidate as Theme : fallback
  return { layout, theme }
}

function ThemePicker({ theme, change, original }: { theme: Theme; change: (next: Theme) => void; original: boolean }) {
  const choices: Theme[] = original ? ['A', 'B', 'C', 'D'] : ['C', 'D']
  return <div className="theme-picker" role="group" aria-label="选择主题">
    {choices.map(id =>
      <button type="button" className="cursor-target" key={id} title={themes[id]}
        aria-label={id + ' ' + themes[id]} aria-pressed={theme === id} onClick={() => change(id)}>{id}</button>
    )}
  </div>
}

function App() {
  const [{ theme, layout }, setSelection] = useState<Selection>(readSelection)
  const route = useArchiveRoute()
  const project = projects.find(item => item.slug === route.slug)
  const missing = route.unknown || (!!route.slug && !project)
  useEffect(() => {
    document.title = project ? `${project.title} · 姜晓雯` : missing ? '404 · 姜晓雯' : '姜晓雯 · Jiang Xiaowen'
  }, [project, missing])
  const [identityLanding] = useState(() => !route.overlay && (!location.hash || location.hash === '#home'))
  const original = layout === 0
  const filmViewfinder = layout === 3 && theme === 'C'
  const [foil, setFoil] = useState(readFoilPattern)
  const previewingFoil = filmViewfinder && foil !== undefined && foil !== 'stripe'
  const artTheme = theme === 'C' || theme === 'D' ? theme : null
  const activeSection = useActiveSection()
  const showGlow = useSyncExternalStore(watchPointer, () => fine.matches)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const pearlViewfinder = filmViewfinder && (foil ?? 'pearl') === 'pearl'
  const isPhone = typeof window !== 'undefined' && matchMedia('(max-width: 700px)').matches
  const { run, skip, skipped } = useIssuance(pearlViewfinder && identityLanding && !isPhone, reduced)
  const issueStage = run?.stage
  const issuance = issueStage === 'drop' || issueStage === 'reveal' ? 'drop'
    : issueStage ? 'waiting' : pearlViewfinder && skipped && !reduced ? 'skipped' : undefined
  const [visible, setVisible] = useState(() => !document.hidden)
  const [inView, setInView] = useState(true)
  const hero = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const anchors = useRef<readonly { x: number; y: number }[]>([])
  const updateLines = useRef<(() => void) | null>(null)
  const movePet = useRef<(() => void) | null>(null)
  const updateAnchors = useCallback((points: readonly { x: number; y: number }[]) => {
    anchors.current = points
    updateLines.current?.()
    movePet.current?.()
  }, [])
  const [availableHeight, setAvailableHeight] = useState(0)
  useLayoutEffect(() => {
    const stageElement = stage.current!
    const introElement = intro.current!
    const heroElement = hero.current!
    const measure = () => {
      // The hanging pose uses the original stage. A held viewfinder badge can
      // pass over the contact plate and use the rest of the hero as well.
      const bottom = filmViewfinder ? heroElement.getBoundingClientRect().bottom : introElement.getBoundingClientRect().top
      const room = bottom - stageElement.getBoundingClientRect().top
      setAvailableHeight(Math.max(1, Math.floor(room)))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stageElement)
    observer.observe(introElement)
    if (filmViewfinder) observer.observe(heroElement)
    return () => observer.disconnect()
  }, [layout, theme, filmViewfinder])

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const handleMotion = () => setReduced(media.matches)
    const handleVisibility = () => setVisible(!document.hidden)
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(hero.current!)
    media.addEventListener('change', handleMotion)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', handleMotion)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(hero.current!).getPropertyValue('--bg').trim())
    try { localStorage.setItem(themeKey(layout), theme) } catch { /* The URL also records the current selection. */ }
  }, [theme, layout])

  useEffect(() => {
    const restore = () => {
      setSelection(readSelection())
      setFoil(readFoilPattern())
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function choose(next: Selection) {
    if (next.theme === theme && next.layout === layout) return
    const url = new URL(location.href)
    url.searchParams.set('layout', slugs[next.layout])
    url.searchParams.set('theme', next.theme)
    url.hash = ''
    history.pushState(null, '', url)
    setSelection(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const heroBackgroundActive = activeSection === 'home' && inView && visible && !route.overlay
  // A modal sits above the document, so mount the one cursor inside the active layer.
  const glow = playEdition && showGlow && !run && !reduced && visible && <Suspense fallback={null}>
    <GlowCursor className="site-glow" aria-hidden="true" color="#A78BFA" secondaryColor="#E2DAFF"
      spotOnly={route.overlay || ['home', 'works', 'field'].includes(activeSection)}
      intensity={.8} glow={.55} hotspot={.5} trailWidth={2} linger={.22} followSpeed={.85}
      clickBurst={false} quality="low" maxDevicePixelRatio={.5}/>
  </Suspense>
  const layoutPicker = <LayoutPicker value={layout} change={next =>
    choose({ layout: next, theme: next > 0 && (theme === 'A' || theme === 'B') ? 'C' : theme })
  }/>
  function previewFoil(id: FoilSample) {
    const url = new URL(location.href)
    url.searchParams.set('foil', id)
    history.replaceState(null, '', url)
    setFoil(id)
  }

  const compareLink = <a className="compare-link cursor-target" href={previewingFoil ? '/foil.html' : '/compare.html?theme=' + (theme === 'D' ? 'D' : 'C')}>{previewingFoil ? '镭射对比' : '方案对比'}</a>
  return <div className="portfolio" data-theme={theme} data-edition={playEdition ? 'play' : undefined} data-hero-palette={filmViewfinder ? 'film' : undefined} data-issue-stage={issueStage}>
    <SiteNavigation active={activeSection} inert={!!run || route.overlay}>
      {comparing && <div className="edition-compare" role="group" aria-label="对比网站版本">
        {[false, true].map(play => <a key={String(play)} href={editionLink(play, activeSection)}
          aria-current={play === playEdition ? 'page' : undefined}
          onClick={event => { if (play === playEdition) event.preventDefault() }}>{play ? '互动版' : '原版'}</a>)}
      </div>}
      {debug && <>{layoutPicker}<ThemePicker original={original} theme={theme} change={next => choose({ theme: next, layout })}/>{compareLink}</>}
    </SiteNavigation>
    <main inert={!!run || route.overlay}>
      <section id="home" className="hero" data-layout={original ? 'original' : layout} ref={hero} aria-label="姜晓雯的个人工牌">
        <div className="hero-background"><Background theme={theme} terminal={layout !== 1 && layout !== 3} active={heroBackgroundActive} reduced={reduced}/></div>
        {layout !== 0 && artTheme && <div className="hero-art" aria-hidden="true">
          <Suspense fallback={null}>
            {layout === 1 ? <GiantX theme={artTheme} reduced={reduced} active={heroBackgroundActive}/>
              : layout === 3 ? <Viewfinder theme={artTheme} reduced={reduced} active={heroBackgroundActive}
                pearl={pearlViewfinder} issueStage={issueStage} issueStartedAt={run?.startedAt}/>
              : <EditorialArt variant={layout} theme={artTheme} reduced={reduced} active={heroBackgroundActive}/>}
          </Suspense>
        </div>}
        <div className="hero-stage" ref={stage}><Badge issuance={issuance} availableHeight={availableHeight} viewfinderPortrait={filmViewfinder}
          onAnchors={filmViewfinder ? updateAnchors : undefined} foilPattern={filmViewfinder ? foil ?? 'pearl' : undefined}
          original={original} anchor={artTheme && layout === 2 ? 'right' : 'center'} theme={theme} reduced={reduced} active={visible && inView && !route.overlay}/></div>
        {filmViewfinder && <div className="hero-scan-results">
          {!run && <ScanResults reduced={reduced} anchorsRef={anchors} updateLinesRef={updateLines}/>}
        </div>}
        {layout === 3 ? <div className="hero-contact-card" ref={intro}>
          <h1>姜晓雯</h1>
          <HoldPhone compact/>
        </div> : <div className="hero-intro" ref={intro}>
          <h1 id="intro-title" aria-label="你好，我是姜晓雯。学市场营销，">你好，我是<span className="name-motion" aria-hidden="true"><AnimatedName theme={theme} reduced={reduced}/></span>。学市场营销，</h1>
          <p>也和 AI 一起把想法做成能用的小工具。</p>
          <p className="now"><span className="live-dot" aria-hidden="true"/>现在在做：AI 内容运营 · 交互小工具 · 桌宠沅汽咪</p>
        </div>}
        {layout !== 3 && <a href="#works" className="scroll-arrow cursor-target" aria-label="向下浏览作品"><svg viewBox="0 0 24 36" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true"><path d="M12 2v28M4 22l8 8 8-8"/></svg></a>}
        {debug && previewingFoil && <div className="foil-picker" role="group" aria-label="预览工牌镭射">
          {foilSamples.map(sample => <button type="button" className="cursor-target" key={sample.id}
            aria-pressed={foil === sample.id} onClick={() => previewFoil(sample.id)}>{sample.label}</button>)}
        </div>}
      </section>
      <Divider/>
      {playEdition && pearlViewfinder && !run && !reduced && !route.overlay && visible &&
        <Suspense fallback={null}><PetPassage hero={hero} anchors={anchors} movePet={movePet}/></Suspense>}
      <Works active={activeSection === 'works' && visible && !route.overlay} reduced={reduced}/>
      <Content active={visible && !route.overlay && activeSection !== 'home' && activeSection !== 'works' ? activeSection : null} reduced={reduced}/>
    </main>
    <AmbientSurface active={activeSection !== 'home' && !run && !route.overlay}/>
    {missing && <Suspense fallback={null}>
      <NotFound glow={glow} reduced={reduced} onHome={() => {
        history.replaceState(null, '', '/' + location.search + '#home')
        window.dispatchEvent(new Event('hashchange'))
        requestAnimationFrame(() => document.getElementById('home')?.scrollIntoView({ behavior: 'instant' }))
      }}/>
    </Suspense>}
    {project && <Suspense fallback={null}><ProjectDetail glow={glow} key={project.slug} project={project} origin={route.origin}
      reduced={reduced} visible={visible} onClose={() => route.close(project.code.startsWith('F') ? 'field' : 'works')}/></Suspense>}
    {!route.overlay && glow}
    {run ? <IssuanceOverlay stage={run.stage} startedAt={run.startedAt} onSkip={skip}/>
      : <Cursor theme={theme} reduced={reduced} neutral={filmViewfinder}/>}
  </div>
}
export default App
