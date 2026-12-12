import { lazy, Suspense, useRef, useState } from 'react'
import useNearbyMedia from '../useNearbyMedia'
import FormlabPreview from './FormlabPreview'
import WorksPlayPet from './WorksPlayPet'

const LightRays = lazy(() => import('../components/LightRays/LightRays'))
export type StageProps = { active: boolean; reduced: boolean }

const palettes = [
  { label: '柔粉', colors: ['#FA90BE', '#FFD0E1', '#FF8DCB'] },
  { label: '贝母', colors: ['#F5C2E7', '#C4B5FD', '#A5F3FC'] },
  { label: '冰青', colors: ['#65CEE5', '#A5F3FC', '#70CCFF'] },
] as const
const parameters = [
  { key: 'angle', label: '角度', min: -55, max: 55, step: 1, format: (n: number) => n + '°' },
  { key: 'tone', label: '色调', min: 0, max: 2, step: 1, format: (n: number) => palettes[n].label },
  { key: 'speed', label: '速度', min: 0, max: 2, step: .02, format: (n: number) => n.toFixed(2) + '×' },
  { key: 'power', label: '强度', min: 0, max: 200, step: 5, format: (n: number) => n + '%' },
] as const

function LightingPreview({ active, reduced }: StageProps) {
  const [selected, setSelected] = useState(0)
  const [settings, setSettings] = useState({ angle: -18, tone: 1, speed: .42, power: 110 })
  const param = parameters[reduced && selected === 2 ? 0 : selected]
  const value = settings[param.key]
  const { angle, tone, speed, power } = settings
  const color = palettes[tone].colors
  return <div className="works-lights">
    <div className="works-light-cone" aria-hidden="true" style={{
      transform: 'rotate(' + angle + 'deg)',
      opacity: power / 200,
      background: 'conic-gradient(from 138deg at 50% 0%, transparent 8deg, ' + color[2] + '55 21deg, transparent 25deg, ' +
        color[1] + 'BB 39deg, transparent 43deg, ' + color[0] + '66 52deg, transparent 70deg)',
    }}/>
    {active && !reduced && <Suspense fallback={null}>
      <LightRays raysColor={color} tilt={angle} intro={false} clickPulse={false}
        followMouse={false} cursorShadow={false} raysSpeed={speed} rayDensity={1.45} glow={.52}
        intensity={power / 100} lightSpread={.65} haze={.18} maxDevicePixelRatio={1.4}/>
    </Suspense>}
    <div className="works-light-tabs" role="group" aria-label="选择光束参数">
      {parameters.map((item, index) => <button key={item.key} type="button"
        aria-pressed={item === param} disabled={reduced && item.key === 'speed'}
        onClick={() => setSelected(index)}>{item.label}</button>)}
    </div>
    <div className="works-light-control">
      <span>光束{param.label}</span><output>{param.format(value)}</output>
      <input type="range" className="works-range" min={param.min} max={param.max} step={param.step} value={value}
        aria-label={'光束' + param.label} aria-valuetext={param.format(value)}
        onChange={event => setSettings({ ...settings, [param.key]: event.currentTarget.valueAsNumber })}/>
    </div>
  </div>
}

const workflow = ['填写要求', '上传素材', '提交分析', '读取素材', '返回原稿', '手改确认', '提交生图', '保存图片', '预览下载']

function StudioPreview({ poster = false, active }: { poster?: boolean; active: boolean }) {
  const studio = useRef<HTMLDivElement>(null)
  const nearby = useNearbyMedia(studio, active)
  const [split, setSplit] = useState(poster ? 50 : 40)
  const [steps, setSteps] = useState(false)
  const draftLabel = poster ? '线稿' : '原稿'
  return <div className="works-studio" ref={studio}>
    {steps ? <ol className="works-process" aria-label="生图工作台九步流程">
      {workflow.map((step, index) => <li key={step}><span>0{index + 1}</span>{step}</li>)}
    </ol> : <div className="works-comparison">
      {nearby && <img loading="lazy" decoding="async" alt={poster ? '成图，珠光金属三叶结' : '改稿示例，月光下的花田'}
        src={poster ? '/play/works/pearl-print.webp' : '/play/works/night.webp'} draggable={false}/>}
      {nearby && <img loading="lazy" decoding="async" alt={poster ? '同一枚三叶结的网格线稿' : '原稿示例，晴天的花田'}
        src={poster ? '/play/works/pearl-draft.webp' : '/play/works/day.webp'} draggable={false}
        style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }}/>}
      {poster && <div className="poster-key" aria-hidden="true">
        <span style={{ opacity: split < 18 ? 0 : 1 }}>线稿 <small>WIRE</small></span>
        <span style={{ opacity: split > 82 ? 0 : 1 }}><small>PRINT</small> 成图</span>
      </div>}
      <div className="works-wipe" aria-hidden="true" style={{ left: split + '%' }}><span>‹ ›</span></div>
      <input type="range" min={0} max={100} value={split}
        aria-label={poster ? '左右拖动对比线稿和成图' : '左右拖动对比原稿和改稿'}
        aria-valuetext={draftLabel + '占 ' + split + '%'} onChange={event => setSplit(event.currentTarget.valueAsNumber)}/>
    </div>}
    <div className="works-demo-footer">
      <span>{steps ? '生图流程' : poster ? '三叶结 · 左右拖动对比' : '日景改夜景 · 示例'}</span>
      <button className="works-text-action" type="button" aria-expanded={steps}
        onClick={() => setSteps(!steps)}>{steps ? '返回对照' : '看九步'}</button>
    </div>
  </div>
}

const questions = [
  { question: '一节课怎么整理？', answer: '分成实际意义、简练大纲、课程正文和独立补充四层。', source: '课程快速学习法',
    quote: '复习时先看第一句。碰到记不清的地方，再沿着大纲回去看对应段落。' },
  { question: '做日报，先从哪下手？', answer: '先收集动态，再去掉重复项，最后才写摘要、发通知。', source: 'AI 动态监控与日报实验',
    quote: '每天刷不完的 AI 新鲜事，干脆写个小脚本帮我筛掉重复的，只挑值得看的。' },
  { question: '怎样检查桌宠动作？', answer: '回到实际的动作帧，检查食物和气泡有没有遮住表情。', source: '我的做事闭环',
    quote: '沅汽咪吃披萨时，我拿真实动作帧核对食物和气泡会不会挡脸。' },
]

function NotesPreview() {
  const [choice, setChoice] = useState<typeof questions[number]>()
  const [source, setSource] = useState(false)
  return <div className="works-lookup">
    {!choice ? <>
      <span className="works-lookup-title">从花园笔记里找答案</span>
      {questions.map(item => <button key={item.question} type="button" className="works-lookup-question"
        onClick={() => setChoice(item)}>{item.question}<span aria-hidden="true">↗</span></button>)}
    </> : <>
      <div className="works-lookup-result" aria-live="polite">
        <strong>{source ? '《' + choice.source + '》' : choice.question}</strong>
        <p>{source ? '“' + choice.quote + '”' : choice.answer}</p>
      </div>
      <div className="works-demo-footer">
        <button className="works-text-action" type="button" onClick={() => { setChoice(undefined); setSource(false) }}>换个问题</button>
        <button className="works-text-action" type="button" onClick={() => setSource(!source)}>{source ? '返回答案' : '查看原文'}</button>
      </div>
    </>}
  </div>
}

function Notebook() {
  const [index, select] = useState(0)
  const item = questions[index]
  return <div className="stage-notes">
    <div className="stage-notebook">
      <div className="notebook-title">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M10 3c0 6-2 9-8 10 6 1 8 3 8 9 1-6 3-8 9-9-6-1-8-4-9-10Z"/><path d="M19 1v7m-3.5-3.5h7"/>
        </svg>
        问问我的笔记
      </div>
      <div className="notebook-prompts" role="group" aria-label="从花园笔记里找答案">
        {questions.map(({ question }, i) => <button key={question} type="button" aria-pressed={i === index}
          aria-controls="notebook-answer" onClick={() => select(i)}>
          {question}<span aria-hidden="true">↗</span>
        </button>)}
      </div>
      <div id="notebook-answer" aria-live="polite" aria-atomic="true">
        <div key={index}>
          <p>{item.answer}</p>
          <blockquote>“{item.quote}”<cite>原文出自《{item.source}》</cite></blockquote>
        </div>
      </div>
    </div>
  </div>
}

export const previews = { yuanqimi: WorksPlayPet, formlab: LightingPreview, studio: StudioPreview, knowledge: NotesPreview }
export const stagePreviews = { ...previews, formlab: FormlabPreview, studio: ({active}: StageProps) => <StudioPreview active={active} poster/>, knowledge: Notebook }
