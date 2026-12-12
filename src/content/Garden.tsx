import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { CornerFrame, ScanHeader, SectionTitle } from '../components/ArchiveShell'
import StatusMark from '../components/fx/StatusMark/StatusMark'
import FolderFloat from '../components/fx/FolderFloat/FolderFloat'
import { playEdition } from '../play/edition'
import './garden.css'

const manuscripts = import.meta.glob<string>('../../content/notes/*.md', { eager: true, query: '?raw', import: 'default' })
const maturity = {
  seed: { en: 'SEED', cn: '种子', status: 'pending' },
  growing: { en: 'GROWING', cn: '生长中', status: 'running' },
  evergreen: { en: 'EVERGREEN', cn: '常青', status: 'done' },
} as const
type Stage = keyof typeof maturity

const notes = Object.entries(manuscripts).sort(([a], [b]) => a.localeCompare(b)).map(([file, source]) => {
  const raw = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim()
  const header = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(raw)
  const state = /^stage:\s*(\w+)\s*$/im.exec(header?.[1] ?? '')?.[1].toLowerCase()
  const stage: Stage = state === 'growing' || state === 'evergreen' ? state : 'seed'
  const text = raw.slice(header?.[0].length ?? 0).trim()
  const heading = /^#\s+(.+?)(?:\n|$)/.exec(text)
  const slug = file.slice(file.lastIndexOf('/') + 1, -3)
  return { slug, stage, title: heading?.[1] ?? slug.replace(/^\d+[-_]/, ''), body: text.slice(heading?.[0].length ?? 0).trim() }
})
type Note = typeof notes[number]

const phoneQuery = matchMedia('(max-width: 700px)')
function subscribePhone(update: () => void) {
  phoneQuery.addEventListener('change', update)
  return () => phoneQuery.removeEventListener('change', update)
}

// Notes are local text. Render their Markdown with React so pasted HTML stays inert.
function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\([^\s)]+\))/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (link) {
      const href = link[2]
      try {
        if (['http:', 'https:', 'mailto:'].includes(new URL(href, document.baseURI).protocol)) {
          return <a key={i} href={href}>{link[1]}</a>
        }
      } catch { /* Keep the readable label when a pasted link is incomplete. */ }
      return link[1]
    }
    return part
  })
}

const beginsBlock = /^(?:```|#{1,6}\s|>\s?|[-*+]\s|\d+\.\s)/
function renderBody(markdown: string) {
  const lines = markdown.split('\n')
  const blocks: ReactNode[] = []
  for (let i = 0; i < lines.length;) {
    const key = i
    const line = lines[i++].trim()
    if (!line) continue
    if (line.startsWith('```')) {
      const content: string[] = []
      while (i < lines.length && !lines[i].trim().startsWith('```')) content.push(lines[i++])
      if (i < lines.length) i++
      blocks.push(<pre key={key}><code>{content.join('\n')}</code></pre>)
      continue
    }
    const heading = /^#{1,6}\s+(.+)$/.exec(line)
    if (heading) { blocks.push(<h4 key={key}>{inline(heading[1])}</h4>); continue }
    const ordered = /^\d+\.\s+/.test(line)
    const bullet = ordered ? /^\d+\.\s+/ : /^[-*+]\s+/
    if (bullet.test(line)) {
      const items = [line]
      while (i < lines.length && bullet.test(lines[i].trim())) items.push(lines[i++].trim())
      const List = ordered ? 'ol' : 'ul'
      blocks.push(<List key={key}>{items.map((item, n) => <li key={n}>{inline(item.replace(bullet, ''))}</li>)}</List>)
      continue
    }
    if (line.startsWith('>')) {
      const quote = [line]
      while (i < lines.length && lines[i].trim().startsWith('>')) quote.push(lines[i++].trim())
      blocks.push(<blockquote key={key}>{inline(quote.map(text => text.replace(/^>\s?/, '')).join(' '))}</blockquote>)
      continue
    }
    const paragraph = [line]
    while (i < lines.length && lines[i].trim() && !beginsBlock.test(lines[i].trim())) paragraph.push(lines[i++].trim())
    blocks.push(<p key={key}>{inline(paragraph.join(' '))}</p>)
  }
  return blocks
}

function StageMark({ stage, animate }: { stage: Stage; animate: boolean }) {
  const { en, cn, status } = maturity[stage]
  return <span className={'garden-maturity maturity-' + stage}>
    <span aria-hidden="true">{animate ? <StatusMark status={status} color="currentColor" doneColor="currentColor"
      progress={.62} size={13} strokeWidth={2} strike={false}/> : <i/>}</span>
    {en} <span>{cn}</span>
  </span>
}

function Reader({ note, index, compact = false }: { note: Note; index: number; compact?: boolean }) {
  const [first, ...rest] = renderBody(note.body)
  return <CornerFrame className="garden-reader">
    <article id={'garden-read-' + note.slug} aria-labelledby={'garden-title-' + note.slug}>
      <div className="garden-folio scan-label"><span>FIELD NOTE</span><span>{String(index + 1).padStart(2, '0')} / {String(notes.length).padStart(2, '0')}</span></div>
      <h3 id={'garden-title-' + note.slug}>{note.title}</h3>
      <div className="garden-prose">
        {first}
        {compact && rest.length > 0
          ? <details><summary>阅读全文</summary>{rest}</details>
          : rest}
      </div>
    </article>
  </CornerFrame>
}

export default function Garden({ active, reduced }: { active: boolean; reduced: boolean }) {
  const phone = useSyncExternalStore(subscribePhone, () => phoneQuery.matches)
  const [choice, setChoice] = useState<string | null>(notes[0]?.slug ?? null)
  const index = Math.max(0, notes.findIndex(note => note.slug === choice))
  const current = notes[index]
  const selection = phone ? choice : current?.slug
  return <section className="scan-screen scan-garden" id="garden" aria-labelledby="garden-heading">
    <div className="scan-inner">
      <ScanHeader index={4} name="GARDEN"/>
      <SectionTitle id="garden-heading">数字花园</SectionTitle>
      <div className="garden-library">
        {playEdition ? <ol className="garden-shelf" aria-label="选一篇笔记">
          {notes.map((note, i) => {
            const selected = current.slug === note.slug
            const status = maturity[note.stage]
            return <li key={note.slug} data-chosen={selected} data-stage={note.stage}>
              <FolderFloat items={[]} physics={false} label={note.title}
                sublabel={status.cn + '  /  ' + status.en} trigger={phone || reduced ? 'click' : 'hover'}
                triggerProps={{ 'aria-pressed': selected, 'aria-controls': 'garden-reading',
                  'data-note': note.slug, onClick: () => setChoice(note.slug) }}
                folderColor={selected ? '#4a4064' : '#2e2d34'} frontColor={selected ? '#312947' : '#1a1a1f'}
                paperColor={selected ? '#d8d0f5' : '#bdbbc9'} restAngle={7} flapAngle={25}
                radius={12} openDuration={240} bounce={.15}/>
              <span className="garden-file-index" aria-hidden="true">N° 0{i + 1}</span>
            </li>
          })}
        </ol> : <>
        <div className="garden-index">
          <ol aria-label="选择一篇笔记">
            {notes.map((note, i) => {
              const selected = note.slug === selection
              return <li key={note.slug} className={selected ? 'garden-selected' : undefined}>
                <button type="button" className="garden-note-link" data-note={note.slug}
                  aria-pressed={phone ? undefined : selected} aria-expanded={phone ? selected : undefined}
                  aria-controls={selected ? 'garden-read-' + note.slug : undefined}
                  onClick={() => setChoice(phone && selected ? null : note.slug)}>
                  <StageMark stage={note.stage} animate={active && !reduced}/>
                  <span className="garden-note-name">{note.title}</span>
                  <span className="garden-note-arrow" aria-hidden="true">{phone ? (selected ? '−' : '+') : '↗'}</span>
                </button>
                {phone && selected && <Reader note={note} index={i} compact/>}
              </li>
            })}
          </ol>
          <p className="garden-next">下一条笔记生长中…</p>
        </div>
        {!phone && current && <Reader note={current} index={index}/>}
        </>}
        {playEdition && current && <div id="garden-reading" aria-live="polite">
          <Reader note={current} index={index}/>
        </div>}
      </div>
    </div>
  </section>
}
