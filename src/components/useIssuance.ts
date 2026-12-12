import { useCallback, useLayoutEffect, useState } from 'react'
import { issueEnd, issueStageStart, type IssueStage } from './IssuanceOverlay'

const sessionKey = 'jxw-pearl-id-issued'
let issuedOnPage = false
const stages = Object.keys(issueStageStart) as IssueStage[]
type Issuance = { stage: IssueStage; startedAt: number }

export default function useIssuance(eligible: boolean, reduced: boolean) {
  const [run, setRun] = useState<Issuance | null>(null)
  const [skipped, setSkipped] = useState(false)
  const skip = useCallback(() => {
    setSkipped(true)
    setRun(null)
  }, [])

  useLayoutEffect(() => {
    if (!eligible) {
      setRun(null)
      setSkipped(false)
      return
    }
    const url = new URL(location.href)
    const forced = url.searchParams.get('intro') === '1'
    if (forced) {
      url.searchParams.delete('intro')
      history.replaceState(history.state, '', url)
    }
    let seen = issuedOnPage
    try {
      seen ||= sessionStorage.getItem(sessionKey) === '1'
      sessionStorage.setItem(sessionKey, '1')
    } catch { /* Same-page visits still share the in-memory flag. */ }
    issuedOnPage = true
    if (reduced || (seen && !forced)) {
      setRun(null)
      return
    }
    setSkipped(false)
    setRun({ stage: 'verify', startedAt: performance.now() })
  }, [eligible, reduced])

  const startedAt = run?.startedAt
  useLayoutEffect(() => {
    if (startedAt === undefined) return
    let timer: number
    const advance = () => {
      const elapsed = performance.now() - startedAt
      if (elapsed >= issueEnd) {
        setRun(null)
        return
      }
      const next = stages.findIndex(stage => issueStageStart[stage] > elapsed)
      const stage = stages[next === -1 ? stages.length - 1 : Math.max(0, next - 1)]
      setRun(current => current && current.stage !== stage ? { startedAt, stage } : current)
      timer = window.setTimeout(advance, (next === -1 ? issueEnd : issueStageStart[stages[next]]) - elapsed)
    }
    advance()
    const dismiss = (event: Event) => {
      event.preventDefault()
      event.stopImmediatePropagation()
      skip()
    }
    const inputs = ['keydown', 'wheel', 'touchmove'] as const
    for (const input of inputs) window.addEventListener(input, dismiss, { capture: true, passive: false })
    return () => {
      window.clearTimeout(timer)
      for (const input of inputs) window.removeEventListener(input, dismiss, true)
    }
  }, [startedAt, skip])

  return { run, skipped, skip }
}
