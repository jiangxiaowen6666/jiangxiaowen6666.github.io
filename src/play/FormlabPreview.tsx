import { lazy, Suspense, useState, type CSSProperties } from 'react'
import type { StageProps } from './StageDemos'
import './FormlabPreview.css'

const Orb = lazy(() => import('../components/fx/Orb/Orb'))

const palettes = [
  { name: '贝母', colors: ['#ffabda', '#83eeff', '#9464fa'] },
  { name: '日落', colors: ['#ffb36c', '#fe71b5', '#b63872'] },
  { name: '极光', colors: ['#69ffdb', '#82afff', '#275dd4'] },
]

const sliders = [
  { key: 'tilt', name: '倾角', min: -55, max: 55, step: 1, format: (n: number) => n + '°' },
  { key: 'speed', name: '流速', min: 0, max: 2, step: .05, format: (n: number) => n.toFixed(2) + '×' },
  { key: 'glow', name: '辉光', min: 10, max: 200, step: 5, format: (n: number) => n + '%' },
] as const

export default function FormlabPreview({ active, reduced }: StageProps) {
  const [palette, setPalette] = useState(palettes[0])
  const [settings, setSettings] = useState({ tilt: 0, speed: .75, glow: 100 })
  const strength = settings.glow / 100
  const [pink, cyan, violet] = palette.colors
  return <div className="formlab-demo" style={{
    '--orb-start': pink, '--orb-end': cyan, '--orb-halo': violet,
    '--orb-tilt': settings.tilt + 'deg', '--orb-light': strength,
  } as CSSProperties}>
    <div className="formlab-scene">
      <div className="formlab-lens">
        <div className="formlab-halo" aria-hidden="true"/>
        {active && <Suspense fallback={null}>
          <Orb colors={palette.colors} size={.94} glow={1.5 * strength} bleed={1.2 + strength}
            highlight={.87 * strength} opacity={Math.min(1, .42 + strength * .58)}
            speed={settings.speed} tiltY={settings.tilt} wobble={2.4} trail={1.2}
            followCursor rotateOnHover hoverIntensity={1.35} clickPulse intro={false}
            paused={reduced} dpr={Math.min(window.devicePixelRatio, 1.6)}/>
        </Suspense>}
        <div className="formlab-sign">
          <svg viewBox="0 0 32 38" fill="currentColor" aria-hidden="true">
            <rect x="2" y="3" width="28" height="9" rx="2"/>
            <rect x="2" y="15" width="21" height="9" rx="2"/>
            <rect x="2" y="27" width="11" height="9" rx="2"/>
          </svg>
          Formlab
        </div>
      </div>
    </div>
    <div className="formlab-top">
      <span>{reduced ? '试试换个配色' : '沿着光环移动，点一下试试'}</span>
      <div role="group" aria-label="光球配色">
        {palettes.map(item => <button key={item.name} type="button" aria-label={item.name}
          title={item.name} aria-pressed={palette === item} onClick={() => setPalette(item)}>
          <span style={{ background: 'linear-gradient(135deg,' + item.colors.join(',') + ')' }}/>
        </button>)}
      </div>
    </div>
    <div className="formlab-controls" role="group" aria-label="调节光球">
      {sliders.map(param => {
        const disabled = reduced && param.key === 'speed'
        const value = disabled ? 0 : settings[param.key]
        const reading = disabled ? '静止' : param.format(value)
        return <label key={param.key}>
          {param.name}<output>{reading}</output>
          <input type="range" className="works-range" aria-label={'光球' + param.name}
            min={param.min} max={param.max} step={param.step} disabled={disabled}
            value={value} aria-valuetext={reading}
            onChange={event => setSettings({ ...settings, [param.key]: event.currentTarget.valueAsNumber })}/>
        </label>
      })}
    </div>
  </div>
}
