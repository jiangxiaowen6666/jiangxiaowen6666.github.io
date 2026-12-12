import SpotlightCard from '../components/fx/SpotlightCard/SpotlightCard'
import type { ArchiveProject } from '../content/projects'
import './ArchiveDiagram.css'

function ContentPlan() {
  return <div className="archive-planner">
    <div className="archive-calendar">
      <strong>内容排期</strong>
      <div className="archive-dates">
        {['一', '二', '三', '四', '五', '六', '日'].map(day => <span key={day}>{day}</span>)}
        {Array.from({ length: 28 }, (_, index) => <i key={index}/>)}
      </div>
    </div>
    <div className="archive-brief">
      <strong>交接清单</strong>
      {['选题与素材', '发布记录', '复盘笔记'].map(task => <span key={task}>{task}</span>)}
    </div>
  </div>
}

function Enrollment() {
  return <div className="archive-enrollment">
    <div className="archive-flow">
      {['问卷', '跟进', '报名', '排课'].map(stage => <div key={stage}><i/>{stage}</div>)}
    </div>
    <div className="archive-retest">顺着报名流程，再走一遍</div>
  </div>
}

function PetCare() {
  return <div className="archive-pet-care">
    <div className="archive-paw"><i/><i/><i/><i/></div>
    <div>
      <strong>宠物洗护</strong>
      <span>门店日常 · 护理小贴士</span>
    </div>
  </div>
}

const diagrams = {
  picset: { name: 'Picset AI', topic: '内容运营', Graphic: ContentPlan },
  linkorstar: { name: 'LinkorStar', topic: '业务验收', Graphic: Enrollment },
  lucky: { name: 'LUCKY', topic: '门店内容', Graphic: PetCare },
}

export default function ArchiveDiagram({ project, enabled }: { project: ArchiveProject; enabled: boolean }) {
  const diagram = diagrams[project.slug as keyof typeof diagrams]
  if (!diagram) return null
  const { Graphic, name, topic } = diagram
  return <SpotlightCard className="archive-diagram" enabled={enabled} theme="dark"
    intensity={.24} spotlightColor="#C4B5FD" spotlightSize={215} softness={.78}
    borderGlow={.92} proximity={24} smoothing={.18} grain={.15} flare={false}>
    <div className="archive-diagram-sheet">
      <div className="archive-diagram-header"><strong>{name}</strong><span>{topic}</span></div>
      <Graphic/>
    </div>
  </SpotlightCard>
}
