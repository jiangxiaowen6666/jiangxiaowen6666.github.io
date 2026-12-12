import TextPressure from './TextPressure/TextPressure'
import ScrollVelocity from './ScrollVelocity/ScrollVelocity'
import './editorial-art.css'

type Props = {
  variant: 2 | 4
  theme: 'C' | 'D'
  reduced: boolean
  active: boolean
}

const coverLines = ['JIANG', 'XIAO', 'WEN']
const runningLine = 'JIANG XIAOWEN — MARKETING × AI BUILDER —'

export default function EditorialArt({ variant, theme, reduced, active }: Props) {
  const outline = theme === 'C'
  const paused = reduced || !active

  if (variant === 2) {
    return <div className="editorial-cover" data-ink={theme} aria-hidden="true">
      {coverLines.map(word => <div className="editorial-word" key={word}>
        <TextPressure text={word} fontFamily="Roboto Flex" width weight
          italic={false} scale stroke={outline} strokeWidth={2}
          strokeColor="#c6a7ff" textColor={outline ? 'transparent' : '#15151a'}
          smoothing={0.32} radius={0.43} clickRipple={false} paused={paused} />
      </div>)}
    </div>
  }

  return <div className="editorial-tape" data-ink={theme} aria-hidden="true">
    {paused
      ? <div className="editorial-tape-type">{runningLine}</div>
      : <ScrollVelocity texts={[runningLine]} velocity={-70} numCopies={3} gap={20}
          velocityMapping={{input: [0, 850], output: [0, 3]}}
          fontSize="var(--tape-size)" fontWeight={780} scrollerClassName="editorial-tape-type"
          parallaxClassName="editorial-tape-window" />}
  </div>
}
