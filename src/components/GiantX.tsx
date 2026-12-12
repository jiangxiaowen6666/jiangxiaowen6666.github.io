import TechText from './TechText/TechText'
import MetallicPaint from './MetallicPaint/MetallicPaint'
import './GiantX.css'

type Props = { theme: 'C' | 'D'; active: boolean; reduced: boolean }
const family = '"Arial Black", "Helvetica Neue", Arial, sans-serif'

export default function GiantX({ theme, active, reduced }: Props) {
  return (
    <div className="giant-x" data-ink={theme} aria-hidden="true">
      <svg className="giant-x-placeholder" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <defs>
          <linearGradient id="x-silver-ink" x1="0" y1="0" x2="1" y2=".85" gradientUnits="objectBoundingBox">
            <stop stopColor="#626469" /><stop offset=".18" stopColor="#fafaff" />
            <stop offset=".35" stopColor="#73777d" /><stop offset=".52" stopColor="#d9dade" />
            <stop offset=".65" stopColor="#50545a" /><stop offset=".79" stopColor="#f5f6fa" />
            <stop offset="1" stopColor="#999ca4" />
          </linearGradient>
        </defs>
        <text x="50%" y="98.5%" textAnchor="middle" textLength="98%" lengthAdjust="spacingAndGlyphs"
          fontFamily={family} fontWeight="900" fontSize="1360" fill={theme === 'D' ? 'url(#x-silver-ink)' : '#a78bfa14'}
          stroke={theme === 'C' ? '#a888e7' : 'none'} strokeDasharray="7 5" strokeWidth="1.7"
          vectorEffect="non-scaling-stroke">X</text>
      </svg>
      {active && !reduced && (theme === 'C'
        ? <TechText text="X" poster fontFamily={family} fontWeight={900} fontSize={2000} letterSpacing={0}
            color="#ab85ee" accentColor="#f2e8ff" reach={180} softness={0.46} lineStyle="dashed"
            dashLength={7} dashGap={5} strokeWidth={1.65} reveal="area" selection={false}
            guides={false} specks={0} labels={false} draggable={false} clickKick={false} sweep={false} />
        : <MetallicPaint fitPoster text="X" fontFamily={family} fontWeight={900} color="#e8e8f0"
            density={2.5} softness={0.12} distortion={0.11} edgeBend={0.65} dispersion={0.035}
            scale={1} angle={-28} speed={0.22} mouseTilt={0} lightMode intro={false} dpr={1.25} />)}
      <span className="giant-x-credit">X — XIAOWEN / 2026</span>
    </div>
  )
}
