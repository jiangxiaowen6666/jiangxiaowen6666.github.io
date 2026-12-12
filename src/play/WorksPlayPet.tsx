import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { watchScrollActivity } from '../scrollActivity'
import useNearbyMedia from '../useNearbyMedia'

const assets = '/play/works/'
const pizzaSheet = '/works/yuanqimi-feeding.webp'
const pettingSheet = assets + 'petting.webp'
const offerSheet = assets + 'offer.webp'
const snacks = [
  { name: '披萨', icon: 'pizza', sheet: pizzaSheet, reply: '芝士拉丝啦！' },
  { name: '草莓蛋糕', icon: 'strawberry-cake', sheet: assets + 'eat-strawberry-cake.webp', reply: '草莓留到最后吃。' },
  { name: '火鸡面', icon: 'turkey-noodles', sheet: assets + 'eat-turkey-noodles.webp', reply: '好辣，再来一口！' },
  { name: '巧克力雪糕', icon: 'chocolate-popsicle', sheet: assets + 'eat-chocolate-popsicle.webp', reply: '冰到胡子啦。' },
  { name: '白香果饮料', icon: 'white-passion-fruit-drink', sheet: assets + 'drink-white-passion-fruit.webp', reply: '咕噜咕噜，喝完了。' },
]
type Snack = typeof snacks[number]
type Drag = { id: number; x: number; y: number; moved: boolean }

// The original pizza atlas also contains the six shared chewing frames in rows 3–4.
function sprite(snack: Snack | undefined, frame: number) {
  const sheet = frame >= 8 ? pizzaSheet : snack?.sheet ?? pettingSheet
  const rows = sheet === pizzaSheet ? 4 : 2
  return {
    backgroundImage: 'url(' + sheet + ')',
    backgroundSize: '400% ' + rows * 100 + '%',
    backgroundPosition: (frame % 4) * 100 / 3 + '% ' + Math.floor(frame / 4) * 100 / (rows - 1) + '%',
  }
}

export default function WorksPlayPet({ active, reduced }: { active: boolean; reduced: boolean }) {
  const pet = useRef<HTMLButtonElement>(null)
  const nearby = useNearbyMedia(pet)
  const drag = useRef<Drag | null>(null)
  const [action, setAction] = useState<{ snack?: Snack; frame: number } | null>(null)
  const [lastSnack, setLastSnack] = useState<Snack>()
  const [review, setReview] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [near, setNear] = useState(false)
  const [offered, setOffered] = useState<Snack>()
  const [direction, setDirection] = useState(0)
  const preloaded = useRef(false)

  useEffect(() => {
    if (!nearby || !active || preloaded.current) return
    // Let the landing animation finish before warming the optional food sprites.
    const warm = () => {
      preloaded.current = true
      for (const sheet of [offerSheet, ...snacks.map(snack => snack.sheet)]) {
        const image = new Image()
        image.decoding = 'async'
        image.fetchPriority = 'low'
        image.src = sheet
      }
    }
    let timer = 0
    const unwatch = watchScrollActivity(moving => {
      clearTimeout(timer)
      if (!moving && !preloaded.current) timer = window.setTimeout(warm, 100)
    })
    return () => {
      unwatch()
      clearTimeout(timer)
    }
  }, [active, nearby])

  useEffect(() => {
    if (!action) return
    const { frame, snack } = action
    function finish() {
      if (snack) setLastSnack(snack)
      setMessage(snack ? snack.reply : '呼噜呼噜…')
      setAction(null)
    }
    if (reduced || !active) return finish()
    const lastFrame = snack ? 13 : 7
    const delay = !snack ? 110 : frame < 8 ? 150 : 120
    const timer = window.setTimeout(() => {
      if (frame === lastFrame) finish()
      else setAction({ snack, frame: frame + 1 })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [active, action, reduced])

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 2300)
    return () => window.clearTimeout(timer)
  }, [message])

  function play(snack?: Snack) {
    if (action || drag.current) return
    setMessage('')
    setReview(null)
    setAction({ snack, frame: 0 })
  }

  function pick(event: PointerEvent<HTMLButtonElement>, snack: Snack) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return
    const { pointerId: id, clientX: x, clientY: y } = event
    drag.current = { id, x, y, moved: false }
    event.currentTarget.setPointerCapture(id)
    setOffered(snack)
    followFood(x, y)
  }

  function followFood(x: number, y: number) {
    const bounds = pet.current!.getBoundingClientRect()
    const dx = x - bounds.left - bounds.width / 2
    const distance = Math.hypot(dx, y - bounds.top - bounds.height / 2)
    setDirection(Math.abs(dx) < bounds.width * .15 ? 0 : Math.sign(dx))
    setNear(distance < bounds.width * .48)
    return distance < bounds.width * .48
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!start.moved && Math.hypot(dx, dy) < 5) return
    start.moved = true
    const img = event.currentTarget.querySelector('img')!
    img.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(1.15)'
    followFood(event.clientX, event.clientY)
  }

  function release(event: PointerEvent<HTMLButtonElement>, snack: Snack) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    drag.current = null
    event.currentTarget.querySelector('img')!.style.removeProperty('transform')
    const accepted = event.type === 'pointerup' && (!start.moved || followFood(event.clientX, event.clientY))
    setOffered(undefined)
    setNear(false)
    if (accepted) play(snack)
  }

  const frame = action?.frame ?? review ?? 1
  const snack = review !== null ? lastSnack : action?.snack
  const pose = offered && !reduced ? {
    backgroundImage: 'url(' + offerSheet + ')',
    backgroundSize: '300% 100%',
    backgroundPosition: direction === 0 ? '100% 0' : near ? '50% 0' : '0 0',
    transform: direction < 0 ? 'scaleX(-1)' : undefined,
  } : sprite(snack, frame)
  let hint = message || '摸摸头，或把食物拖给我'
  if (action) hint = action.snack ? '正在吃' + action.snack.name + '…' : '再摸一下～'
  if (offered) hint = near ? '松手，开饭！' : '把' + offered.name + '拖到我嘴边'
  if (review !== null) hint = lastSnack!.name + ' · 第 ' + (review + 1) + ' / 14 帧'

  return <div className="works-pet-demo" data-near={near}
    data-interacting={!!(action || offered || review !== null || message)}>
    <div className="works-pet-head">
      <span role="status">{hint}</span>
      {lastSnack && !action && !offered && <button type="button" className="works-text-action"
        onClick={() => setReview(review === null ? 3 : null)}>{review === null ? '逐帧看' : '继续喂'}</button>}
    </div>
    <button type="button" className="works-pet-face" data-pet-landing="" aria-label="摸摸沅汽咪的头"
      ref={pet} onClick={() => play()} disabled={!!action}>
      <span style={nearby ? pose : undefined}/>
    </button>
    {review !== null ? <div className="works-pet-review">
      <input type="range" aria-label="逐帧查看喂食动作" className="works-range" min={0} max={13}
        value={review} onChange={event => setReview(event.currentTarget.valueAsNumber)}/>
    </div> : <div className="works-snacks">
      {snacks.map(food => <button key={food.icon} type="button" disabled={!!action}
        aria-label={'喂一口' + food.name} title={'喂' + food.name} data-offered={food === offered}
        onPointerDown={event => pick(event, food)} onPointerMove={move}
        onPointerUp={event => release(event, food)} onPointerCancel={event => release(event, food)}
        onLostPointerCapture={event => release(event, food)}
        onClick={event => { if (event.detail === 0) play(food) }}>
        <img src={nearby ? assets + food.icon + '.webp' : undefined} loading="lazy" decoding="async" alt="" draggable={false}/>
      </button>)}
    </div>}
  </div>
}
