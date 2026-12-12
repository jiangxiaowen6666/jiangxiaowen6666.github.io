import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import HoldButton from './fx/HoldButton/HoldButton'
import './hold-phone.css'

let revealed: string | null = null
const listeners = new Set<() => void>()

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => { listeners.delete(notify) }
}

export function revealPhone() {
  if (revealed) return
  revealed = atob('MTk4MTcwMTU3NTY=')
  listeners.forEach(notify => notify())
}

export function usePhoneNumber() {
  return useSyncExternalStore(subscribe, () => revealed)
}

export default function HoldPhone({ compact = false }: { compact?: boolean }) {
  const number = usePhoneNumber()
  const [hint, setHint] = useState(false)
  const shouldFocus = useRef(false)
  const link = useRef<HTMLAnchorElement>(null)
  useLayoutEffect(() => {
    if (number && shouldFocus.current) {
      link.current?.focus({ preventScroll: true })
      shouldFocus.current = false
    }
  }, [number])

  return <div className={compact ? 'phone-region phone-region-compact hero-contact-number' : 'phone-region phone-region-full'}>
    {compact && <span className="phone-heading">联系方式</span>}
    {number ? <a ref={link} href={'tel:+86' + number} aria-label={'拨打 ' + number} className="phone-revealed cursor-target"><bdi>{number}</bdi></a> :
      <HoldButton className="phone-hold cursor-target" holdTime={1000} releaseTime={140} resetAfter={0}
        size={compact ? 'sm' : 'md'} radius={999} wave={false} glow={false} pressScale={.985}
        backgroundColor="transparent" fillColor="var(--scan-accent)" textColor="var(--scan-text)" fillTextColor="var(--scan-bg)"
        doneLabel={null} onTap={() => setHint(true)} onHold={() => {
          shouldFocus.current = !!document.activeElement?.matches('.phone-hold:focus-visible')
          revealPhone()
        }}>{hint ? '请按住一秒' : '长按显示手机号'}</HoldButton>}
  </div>
}
