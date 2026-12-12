import { CornerFrame, ScanHeader, SectionTitle } from '../components/ArchiveShell'
import BorderGlow from '../components/fx/BorderGlow/BorderGlow'
import TiltedCard from '../components/fx/TiltedCard/TiltedCard'
import { works } from '../content/projects'
import { previews, type StageProps } from './StageDemos'
import './WorksPlay.css'
import WorksStage from './WorksStage'

const gridView = new URLSearchParams(location.search).get('works') === 'grid'
const direction = gridView ? '先喂沅汽咪一口，再试试调光、改稿和查笔记。' : '先喂沅汽咪一口，再试试调光、做海报和查笔记。'

export default function WorksPlay({ active, reduced }: StageProps) {
  const motion = active && !reduced
  return <section id="works" className="scan-screen scan-works works-play" aria-labelledby="works-heading">
    <div className="scan-inner">
      <ScanHeader index={1} name="WORKS"/>
      <header className="works-play-heading">
        <SectionTitle id="works-heading">做着玩的小东西</SectionTitle>
        <p className="scan-copy">{direction}</p>
      </header>
      {!gridView ? <WorksStage active={active} reduced={reduced}/> : <div className="works-play-grid">
        {works.map(project => {
          const featured = project.slug === 'yuanqimi'
          const Demo = previews[project.slug as keyof typeof previews]
          return <article className="work-record" key={project.slug}>
            <TiltedCard containerHeight="auto" imageHeight="auto" imageWidth="100%" perspective={1350}
              motionEnabled={motion} rotateAmplitude={2.6} scaleOnHover={1.006} radius={16} smoothness={.31}
              glare={.19} glareColor="#EDE9FE" shadow={0} intro={false} gyroscope={false} showTooltip={false}>
              <BorderGlow tracking={motion} backgroundColor="#161618" borderRadius={16} glowColor="257 92 87"
                edgeSensitivity={12} glowRadius={19} glowIntensity={.8} coneSpread={18} fillOpacity={.22}
                colors={['#F5C2E7', '#C4B5FD', '#A5F3FC']}>
                <CornerFrame className="works-play-card">
                  <div className="works-play-cover" role="group" aria-label={project.title + '试玩'}>
                    <Demo active={active} reduced={reduced}/>
                  </div>
                  <a href={'#/works/' + project.slug} data-project={project.slug} className="works-play-info cursor-target"
                    aria-label={project.title + '，查看制作过程'}>
                    <div className="work-meta"><span>{project.code}</span><span>{project.kind}</span></div>
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                    <div className="work-card-action">{featured ? '看制作过程' : '进去看看'} <span aria-hidden="true">↗</span></div>
                  </a>
                </CornerFrame>
              </BorderGlow>
            </TiltedCard>
          </article>
        })}
      </div>}
    </div>
  </section>
}
