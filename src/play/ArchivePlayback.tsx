import { useEffect, useState, type CSSProperties } from 'react'
import './ArchivePlayback.css'

const frames = [
  '两只前爪一起托住披萨，留出嘴巴的位置。',
  '抬起披萨，让尖角刚好碰到嘴边。',
  '咬住尖角，前爪还托着饼边。',
  '前爪往下一拉，嘴边牵出细细的芝士丝。',
  '芝士断开，手里的披萨也缺了一角。',
  '再咬一口，露出剩下的小块饼边。',
  '只剩最后一口，两只爪子靠拢。',
  '披萨吃完了，前爪还停在胸前。',
  '亮出爪垫，轻轻捧住脸。',
  '合上小嘴，慢慢嚼一下。',
  '再张开嘴，爪垫依然朝外。',
  '咀嚼时嘴角收起，眼睛依然眯着。',
  '吃饱了，先放下两只前爪。',
  '抿着嘴笑，停在满足的表情上。',
]
const cheese = 3
const last = frames.length - 1

export default function ArchivePlayback({ reduced, visible }: { reduced: boolean; visible: boolean }) {
  const [frame, setFrame] = useState(0)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing || !visible || reduced) return
    const timer = window.setTimeout(() => {
      setFrame(frame + 1)
      if (frame + 1 === last) setPlaying(false)
    }, frame < 8 ? 132 : 148)
    return () => window.clearTimeout(timer)
  }, [frame, playing, reduced, visible])

  function seek(index: number) {
    setPlaying(false)
    setFrame(index)
  }

  function toggle() {
    if (reduced) {
      seek((frame + 1) % frames.length)
      return
    }
    if (frame === last) setFrame(0)
    setPlaying(!playing)
  }

  const label = reduced ? '单步' : playing ? '暂停' : frame === last ? '重播' : '播放'
  return <figure className="archive-playback">
    <div className="archive-cel-stage">
      <span className="archive-cel-count" aria-hidden="true">
        <b>{String(frame + 1).padStart(2, '0')}</b> / {frames.length}
      </span>
      <button className="archive-cheese" type="button" onClick={() => seek(cheese)}>
        定格拉丝
      </button>
      <button className="archive-step" type="button" aria-label="上一帧" disabled={!frame}
        onClick={() => seek(frame - 1)}>‹</button>
      <span className="archive-cel" role="img" aria-label={'沅汽咪吃披萨，第 ' + (frame + 1) + ' 帧'}
        style={{ backgroundPosition: `${frame % 4 * 100 / 3}% ${Math.floor(frame / 4) * 100 / 3}%` }}/>
      <button className="archive-step" type="button" aria-label="下一帧" disabled={frame === last}
        onClick={() => seek(frame + 1)}>›</button>
    </div>
    <div className="archive-timeline">
      <button type="button" onClick={toggle}>{label}</button>
      <input type="range" min="1" max={frames.length} step="1" value={frame + 1}
        style={{ '--archive-position': frame / last, '--archive-steps': last } as CSSProperties}
        aria-label="拖动查看喂食动画" aria-valuetext={`第 ${frame + 1} 帧，${frames[frame]}`}
        onPointerDown={() => setPlaying(false)} onChange={event => seek(event.currentTarget.valueAsNumber - 1)}/>
    </div>
    <figcaption>{frames[frame]}</figcaption>
  </figure>
}
