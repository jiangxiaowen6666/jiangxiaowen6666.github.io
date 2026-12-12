import { lazy, Suspense, useSyncExternalStore } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import '../styles/navigation.css'

const Dock = lazy(() => import('./fx/Dock/Dock'))
const smallScreen = matchMedia('(max-width: 700px)')

const sections = [
  { id: 'home', label: '首页', description: '身份工牌' },
  { id: 'works', label: '作品', description: '做着玩的小东西' },
  { id: 'field', label: '实践', description: '正经落地的项目' },
  { id: 'about', label: '关于', description: '成长日志' },
  { id: 'garden', label: '花园', description: '数字花园' },
  { id: 'contact', label: '联系', description: '联系方式' },
] as const

export type ScanSectionId = typeof sections[number]['id']

type NavigationProps = {
  active: ScanSectionId
  inert?: boolean
  sectionsHidden?: boolean
  children?: ReactNode
}

function watchViewport(update: () => void) {
  smallScreen.addEventListener('change', update)
  return () => smallScreen.removeEventListener('change', update)
}

function watchScroll(update: () => void) {
  window.addEventListener('scroll', update, { passive: true })
  return () => window.removeEventListener('scroll', update)
}

function goTo(id: ScanSectionId) {
  if (location.hash === '#' + id) {
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  } else {
    location.hash = id
  }
}

export default function SiteNavigation({ active, inert = false, sectionsHidden = false, children }: NavigationProps) {
  const mobile = useSyncExternalStore(watchViewport, () => smallScreen.matches)
  const scrolled = useSyncExternalStore(watchScroll, () => window.scrollY > 14)
  const tabIndex = sections.findIndex(section => section.id === active) - 1

  return <>
    <header className={'masthead scan-masthead' + (scrolled ? ' scan-masthead--scrolled' : '')} inert={inert}>
      <a href="#home" className="wordmark cursor-target" aria-label="姜晓雯，回到首页"
        aria-current={active === 'home' ? 'location' : undefined}>
        <svg viewBox="0 0 36 32" fill="currentColor" aria-hidden="true"><path d="M1 3h6.3l11.3 20L28 3h6.2L21 29h-5.3L1 3Z"/><path d="m1 29 4-7 4 7Z"/></svg>
        <span>姜晓雯</span><i aria-hidden="true">/</i><span lang="en">JIANG XIAOWEN</span>
      </a>
      {!sectionsHidden && <nav className="scan-nav-links" aria-label="页面导航" style={{ '--active-tab': Math.max(tabIndex, 0) } as CSSProperties}>
        {sections.slice(1).map(({ id, label }) =>
          <a key={id} href={'#' + id} aria-current={id === active ? 'location' : undefined} className="cursor-target">{label}</a>)}
        <span className="scan-nav-indicator" data-visible={tabIndex >= 0} aria-hidden="true"/>
      </nav>}
      {children && <div className="scan-debug-tools">{children}</div>}
    </header>
    {!sectionsHidden && <>
      <nav className="scan-position" aria-label="浏览进度" inert={inert}>
        {sections.map(({ id, description }, index) =>
          <a key={id} href={'#' + id} aria-label={`第 ${index + 1} 屏，${description}`} aria-current={id === active ? 'location' : undefined}>
            <span className="scan-position-label">{'0' + index} / {description}</span>
          </a>)}
      </nav>
      {mobile && <nav className="scan-mobile-dock" aria-label="底部导航" inert={inert}>
        <Suspense fallback={null}>
          <Dock className="scan-dock" position="bottom" theme="dark" baseItemSize={44} panelHeight={54}
            magnification={44} gap={3} tiles={false} bounce={false} showLabels={false} showIndicators={false}
            accentColor="var(--scan-accent)"
            items={sections.map(({ id, label }) => ({
              label,
              icon: <span className="scan-dock-word">{label}</span>,
              active: id === active,
              className: id === active ? 'scan-dock-active' : '',
              onClick: () => goTo(id),
            }))}
          />
        </Suspense>
      </nav>}
    </>}
  </>
}
