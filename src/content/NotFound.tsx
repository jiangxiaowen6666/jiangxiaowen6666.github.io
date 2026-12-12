import { useEffect, useRef, type ReactNode } from 'react'
import FuzzyText from '../components/fx/FuzzyText/FuzzyText'
import './connect.css'

export default function NotFound({ reduced, onHome, glow }: { reduced: boolean; onHome: () => void; glow: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const home = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const node = dialog.current
    if (!node) return
    if (!node.open) node.showModal()
    home.current?.focus({ preventScroll: true })
    return () => node.close()
  }, [])
  return <dialog ref={dialog} className="archive-not-found" aria-labelledby="missing-id"
    onCancel={event => { event.preventDefault(); onHome() }}>
    <div className="not-found-inner">
      <h1 id="missing-id" aria-label="404">
        {reduced ? '404' : <FuzzyText fontFamily="Inter, sans-serif" fontSize="clamp(88px, 22vw, 264px)" fontWeight={700}
          color="#F4F4F5" baseIntensity={.09} hoverIntensity={.27} fuzzRange={15} fps={24} colorSplit={0}>404</FuzzyText>}
      </h1>
      <p>ID NOT FOUND</p>
      <button ref={home} onClick={onHome} className="connect-action cursor-target">返回首页 <span aria-hidden="true">↗</span></button>
    </div>
    {glow}
  </dialog>
}
