import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import TearTicket from '../components/fx/TearTicket/TearTicket'
import SlideCommit from '../components/fx/SlideCommit/SlideCommit'
import SpecularButton from '../components/fx/SpecularButton/SpecularButton'
import PulseHeart from '../components/fx/PulseHeart/PulseHeart'
import { revealPhone, usePhoneNumber } from '../components/HoldPhone'
import { PearlBurst } from '../play/EndNap'

type ContactProps = {
  active: boolean
  email: string
  github: string
  copy: () => void
  copied: number
  liked: boolean
  onLike: (liked: boolean) => void
}

function PhoneSlider() {
  const number = usePhoneNumber()
  const link = useRef<HTMLAnchorElement>(null)
  const returnFocus = useRef(false)
  useLayoutEffect(() => {
    if (number && returnFocus.current) {
      link.current?.focus({ preventScroll: true })
      returnFocus.current = false
    }
  }, [number])

  if (number) {
    return <a className="contact-call cursor-target" ref={link} href={'tel:+86' + number} aria-label={'拨打 ' + number}>
      <bdi>{number}</bdi><span aria-hidden="true">↗</span>
    </a>
  }

  return <SlideCommit className="contact-slide cursor-target" width={252} height={48}
    label="右滑查看手机号" doneLabel="" errorLabel="请再试一次" trackColor="#1A191E" handleColor="#C4B5FD"
    successColor="#C4B5FD" holdMs={0} returnBounce={.18} onConfirm={() => {
      returnFocus.current = !!document.activeElement?.matches('.contact-slide [role="slider"]:focus-visible')
      revealPhone()
    }}/>
}

export default function ContactActions({ active, email, github, copy, copied, liked, onLike }: ContactProps) {
  const [torn, setTorn] = useState(false)
  useEffect(() => {
    if (!torn) return
    const timer = window.setTimeout(() => setTorn(false), 3200)
    return () => window.clearTimeout(timer)
  }, [torn])

  return <div className="contact-desk">
    <div className="contact-pass">
      <TearTicket className="contact-ticket" width={308} height={110} stubSize={76}
        radius={13} holes={13} holeSize={3.5} notch={6} roughness={.9} tearAngle={23}
        resistance={.26} stretch={13} tilt={active} tiltMax={3.5} parallax={2} rotate={0}
        background="var(--scan-pearl)" stubBackground="#C4B5FD" color="#181521"
        border={false} torn={torn} ariaLabel="撕开约聊入场券，复制邮箱"
        onTear={() => { setTorn(true); copy() }}
        stub={<div className="contact-stub"><span aria-hidden="true">↗</span>撕开</div>}>
        <div className="contact-ticket-info">
          <div><small>JXW / MAIL</small><i aria-hidden="true"/></div>
          <strong>约聊入场券</strong>
          <span>{torn ? email : '撕开票根，复制邮箱'}</span>
        </div>
      </TearTicket>
      {active && copied > 0 && <PearlBurst key={copied}/>}
    </div>
    <div className="contact-channels">
      <PhoneSlider/>
      <div className="contact-social">
        {active ? <SpecularButton className="contact-github cursor-target" href={github} radius={24}
          tint="#C4B5FD" tintOpacity={.07} lineColor="#DDD6FE" baseColor="#535058"
          intensity={.93} idleIntensity={.4} shineSize={18} glow={.5} autoAnimate={false}>
          GitHub <span aria-hidden="true">↗</span>
        </SpecularButton> : <a className="contact-github" href={github} rel="noreferrer" target="_blank">
          GitHub <span aria-hidden="true">↗</span>
        </a>}
        <PulseHeart className="contact-like cursor-target" liked={liked} onChange={onLike}
          label="给沅汽咪点赞" showCount={false} size={23} corner={25} likedColor="#C4B5FD"
          idleColor="#D4D4D8" pillColor="#1A191E" duration={440}/>
      </div>
    </div>
  </div>
}
