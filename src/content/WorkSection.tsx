import { lazy, Suspense, useEffect, useState } from 'react'
import { CornerFrame, Reveal, ScanHeader, SectionTitle } from '../components/ArchiveShell'
import { works } from './projects'
import { playEdition } from '../play/edition'
import WorksPlay from '../play/WorksPlay'
import './works.css'

const HoloCard = lazy(() => import('../components/fx/HoloCard/HoloCard'))
const PixelTransition = lazy(() => import('../components/fx/PixelTransition/PixelTransition'))
const spriteUrl = '/works/yuanqimi-feeding.webp'
const finalFrame = 13
const direction = '先喂沅汽咪一口披萨，再看看我怎么做的。'
const foilBase = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="2" height="2"%3E%3Cpath d="M0 0h2v2H0z"/%3E%3C/svg%3E'

function PetFrame({ frame }: { frame: number }) {
  return <span aria-hidden="true" className="work-pet-sprite" style={{
    backgroundPosition: `${(frame % 4) * 100 / 3}% ${Math.floor(frame / 4) * 100 / 3}%`,
  }}/>
}

function PreviewDemo({ slug }: { slug: string }) {
  if (slug === 'formlab') return <div className="work-demo work-demo-preset">
    <span className="work-demo-mark">LightRays</span>
    <div className="work-sample-rays"/>
    <div className="work-demo-control"><span>鼠标跟随</span><i/><b>0.065</b></div>
  </div>
  if (slug === 'studio') return <div className="work-demo work-demo-studio">
    <small>04 / 09</small><b>手动改稿</b>
    <span>素材分析</span><i/><strong>修改方案</strong><i/><span>确认生图</span>
  </div>
  return <div className="work-demo work-demo-source">
    <small>阅读看板</small><b>内容检索</b>
    <strong>知识卡片</strong><span>文章与讲义</span><span>查看原出处 ↗</span>
  </div>
}

function Works({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [frame, setFrame] = useState(-1)
  const playing = frame >= 0 && frame < finalFrame

  useEffect(() => {
    if (!active) { setSelected(null); return }
    const sprite = new Image()
    sprite.src = spriteUrl
  }, [active])

  useEffect(() => {
    if (!playing) return
    if (!active || reduced) { setFrame(finalFrame); return }
    const timer = window.setTimeout(() => setFrame(current => current + 1), frame < 8 ? 132 : 148)
    return () => clearTimeout(timer)
  }, [active, reduced, playing, frame])

  return <section id="works" className="scan-screen scan-works" aria-labelledby="works-heading">
    <div className="scan-inner">
      <ScanHeader index={1} name="WORKS"/>
      <SectionTitle id="works-heading">做着玩的小东西</SectionTitle>
      {active && !reduced ? <Reveal>{direction}</Reveal> : <p className="scan-copy">{direction}</p>}
      <div className="work-archive">
        {works.map((project, index) => {
          const featured = index === 0
          const highlighted = selected === project.slug && active
          const feeding = featured && frame >= 0
          const cover = <div className={'work-cover' + (featured ? ' work-pet-stage' : '')}>
            <img className="work-cover-image" alt="" src={project.cover} loading="lazy" decoding="async" />
          </div>
          const demonstration = featured ? <div className="work-cover work-pet-stage"><PetFrame frame={3}/></div> : <PreviewDemo slug={project.slug}/>
          return <article key={project.slug} className={'work-record' + (featured ? ' work-featured' : '')}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(project.slug) }}
            onPointerLeave={() => setSelected(current => current === project.slug ? null : current)}
            onFocus={event => { if (event.target.matches(':focus-visible')) setSelected(project.slug) }}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSelected(null) }}>
            <CornerFrame className="work-frame">
              <a className="work-card-link cursor-target" data-project={project.slug} href={'#/works/' + project.slug}
                aria-label={project.title + '，查看制作过程'}>
                <div className="work-cover-wrap" aria-hidden="true">
                  {feeding ? <div className="work-cover work-pet-stage"><PetFrame frame={frame}/></div> :
                    active && !reduced ? <Suspense fallback={cover}><PixelTransition firstContent={cover} secondContent={demonstration}
                      active={highlighted} pattern="wipe" gridSize={16} pixelColor="#C4B5FD"
                      animationStepDuration={.28} pixelAnimation="fade" fps={30} className="work-pixels" aspectRatio="auto"/></Suspense> :
                      (highlighted ? demonstration : cover)}
                  {highlighted && !reduced && !feeding && <Suspense fallback={null}>
                    <HoloCard className="work-holo-surface" image={foilBase} preset="pearl" idle={false} shadow={false}
                      glare={.22} tiltMax={5} intensity={.82} edgeSparkle={.1} hoverScale={1} radius={0}/>
                  </Suspense>}
                </div>
                <div className="work-card-content">
                  <div className="work-meta"><span>{project.code}</span><span>{project.kind}</span></div>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="work-card-action">{featured ? '看制作过程' : '进去看看'} <span aria-hidden="true">↗</span></div>
                </div>
              </a>
              {featured && <button className="work-feed cursor-target" type="button" disabled={playing} onClick={() => setFrame(reduced ? finalFrame : 0)}>
                {playing ? '正在吃披萨…' : frame === finalFrame ? '再喂一口' : '喂一口披萨'}
              </button>}
              {featured && <span className="work-sr-only" aria-live="polite">{frame === finalFrame ? '沅汽咪吃完披萨，满足地眯起眼睛。' : ''}</span>}
            </CornerFrame>
          </article>
        })}
      </div>
    </div>
  </section>
}

export default playEdition ? WorksPlay : Works
