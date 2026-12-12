import { lazy, Suspense, useState, useSyncExternalStore } from 'react'
import { CornerFrame, ScanHeader, SectionTitle } from '../components/ArchiveShell'
import { field, type ArchiveProject } from './projects'
import { playEdition } from '../play/edition'
import FlowingMenu from '../components/fx/FlowingMenu/FlowingMenu'
import ArchiveDiagram from '../play/ArchiveDiagram'
import './field.css'
import '../play/ArchiveFocus.css'

const DotField = lazy(() => import('../components/fx/DotField/DotField'))
const HalftoneReveal = lazy(() => import('../components/fx/HalftoneReveal/HalftoneReveal'))
const compact = matchMedia('(max-width: 760px)')
const subscribeCompact = (update: () => void) => {
  compact.addEventListener('change', update)
  return () => compact.removeEventListener('change', update)
}

const desktopItems = field.map(project => ({
  text: project.title,
  meta: project.kind + ' · ' + project.year,
  link: '#/works/' + project.slug,
  projectSlug: project.slug,
  marquee: project.title + '　↗',
}))
const phoneItems = desktopItems.map(item => ({ ...item, link: undefined, controls: 'field-preview' }))

function PracticeMenu({ small, enabled }: { small: boolean; enabled: boolean }) {
  const [selection, select] = useState(0)
  const preview = field[selection] ?? field[0]
  const expanded = !small || selection >= 0
  return <div className="field-catalog field-showcase">
    <FlowingMenu items={small ? phoneItems : desktopItems} enabled={enabled}
      className="field-flow" ariaLabel="选择项目" align="left" showIndex showArrow={!small}
      activeIndex={expanded ? field.indexOf(preview) : undefined}
      onPreview={small ? undefined : select}
      onItemClick={small ? (_, index) => select(index === selection ? -1 : index) : undefined}
      speed={49} direction="alternate" duration={.36} stretch={.32}
      magnet={.05} followCursor={.18} bandInset={3} bandRadius={8} intro={false} carryContent
      textColor="var(--scan-text)" bgColor="transparent" marqueeBgColor="#19171f"
      marqueeTextColor="var(--scan-pearl-violet)" borderColor="var(--scan-line)"/>
    <aside id="field-preview" className="field-preview" hidden={!expanded}>
      {expanded && <>
        <a className="field-preview-link cursor-target" data-project={preview.slug}
          href={'#/works/' + preview.slug} aria-label={'看看' + preview.title}>
          <CornerFrame key={preview.slug} className="field-preview-frame" data-archive-lock={enabled || undefined}>
            <ArchiveDiagram project={preview} enabled={enabled}/>
            <div className="field-figure-label">
              <span>{preview.code} / {preview.year}</span><span>进去看看 ↗</span>
            </div>
          </CornerFrame>
        </a>
        <p>{preview.summary}</p>
      </>}
    </aside>
  </div>
}

function ClassicPreview({ project, animated }: { project: ArchiveProject; animated: boolean }) {
  return <CornerFrame className="field-preview-frame">
    <figure>
      <div className="field-preview-art">
        <img loading="lazy" src={project.cover} alt={project.title + '的脱敏示意图'}/>
        {animated && <Suspense fallback={null}><HalftoneReveal key={project.slug} src={project.cover}
          className="field-halftone" fit="cover" mode="mono" shape="dot" cellSize={3} inkColor="#161618"
          paperColor="#d3d1d9" contrast={.93} roughness={0} misregistration={0}
          intro wander={false} clickBurst={false} reverse={false} /></Suspense>}
      </div>
      <figcaption><span>{project.code} / {project.year}</span><span>脱敏示意图</span></figcaption>
    </figure>
  </CornerFrame>
}

export default function Field({ active, reduced }: { active: boolean; reduced: boolean }) {
  const small = useSyncExternalStore(subscribeCompact, () => compact.matches)
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const chosen = small ? expanded : hovered ?? focused
  const preview = field.find(item => item.slug === chosen) ?? field[0]
  const effect = active && !reduced && !!chosen
  return <section id="field" className="scan-screen scan-field" aria-labelledby="field-title">
    <div className="field-dots" aria-hidden="true">
      {active && !reduced && !effect && <Suspense fallback={null}><DotField pattern="grid" dotSpacing={28}
        dotRadius={1} baseOpacity={.17} gradientFrom="#a1a1aa" gradientTo="#a1a1aa" glowColor="#a78bfa"
        glowRadius={120} glowIntensity={.34} waveAmplitude={0} sparkle={false} opacity={.72}
        cursorRadius={125} bulgeStrength={.12} holdToZoom={false} intro={false} maxDevicePixelRatio={.8}/></Suspense>}
    </div>
    <div className="scan-inner">
      <ScanHeader index={2} name="FIELD"/>
      <SectionTitle id="field-title">正经落地的项目</SectionTitle>
      <p className="field-confidential">为保护隐私，这里只展示思路与示意</p>
      {playEdition ? <PracticeMenu small={small} enabled={active && !reduced}/> : <div className="field-catalog">
        <ul className="field-list" onPointerLeave={() => setHovered(null)}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null) }}>
          {field.map(project => {
            const label = <>
              <span className="field-id">{project.code}</span>
              <span className="field-row-copy"><strong>{project.title}</strong><small>{project.kind} <b>·</b> {project.year}</small></span>
              <span className="field-row-rule" aria-hidden="true"/><span className="field-entry-arrow" aria-hidden="true">{small ? expanded === project.slug ? '−' : '+' : '↗'}</span>
            </>
            return <li key={project.slug} data-active={chosen === project.slug} className="field-entry">
              {small ? <>
                <button className="field-entry-link" type="button" aria-expanded={expanded === project.slug}
                  aria-controls={'field-expand-' + project.slug}
                  onClick={() => setExpanded(previous => previous === project.slug ? null : project.slug)}>{label}</button>
                <div id={'field-expand-' + project.slug} hidden={expanded !== project.slug} className="field-expanded">
                  {expanded === project.slug && <>
                    <ClassicPreview project={project} animated={effect}/>
                    <p>{project.summary}</p>
                    <a href={'#/works/' + project.slug} data-project={project.slug}>查看案例详情 <span aria-hidden="true">↗</span></a>
                  </>}
                </div>
              </> : <a href={'#/works/' + project.slug} data-project={project.slug}
                className="field-entry-link cursor-target"
                onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(project.slug) }}
                onFocus={() => setFocused(project.slug)}>{label}</a>}
            </li>
          })}
        </ul>
        {!small && preview && <aside className="field-preview">
          <ClassicPreview project={preview} animated={effect}/><p>{preview.summary}</p>
        </aside>}
      </div>}
    </div>
  </section>
}
