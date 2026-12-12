import { useMemo, type CSSProperties } from 'react';
import DecryptedText from './fx/DecryptedText/DecryptedText';
import CountUp from '../effects/CountUp/CountUp';
import './issuance-overlay.css';

export const issueStageStart = { verify: 0, scan: 800, trace: 1600, drop: 2400, reveal: 3200 } as const;
export type IssueStage = keyof typeof issueStageStart;
export const issueEnd = 3500;

interface IssuanceOverlayProps {
  stage: IssueStage;
  startedAt: number;
  onSkip: () => void;
}

export default function IssuanceOverlay({ stage, startedAt, onSkip }: IssuanceOverlayProps) {
  const style = useMemo(() => {
    const lateBy = Math.max(0, performance.now() - startedAt - issueStageStart[stage]);
    return { '--issue-phase-delay': `-${lateBy}ms` } as CSSProperties;
  }, [stage, startedAt]);

  return (
    <div className="issuance-overlay" data-issue-stage={stage} style={style} onClick={onSkip}>
      {stage === 'verify' && (
        <div className="issuance-verify">
          <DecryptedText
            text="VERIFYING IDENTITY…"
            animateOn="view"
            sequential
            speed={24}
            characters="ABCDEF0123456789"
            scrambleColor="#C4B5FD"
          />
          <CountUp from={0} to={100} duration={0.65} startedAt={startedAt} digits={3} className="issuance-count" />
        </div>
      )}
      {stage === 'scan' && <div className="issuance-scan" aria-hidden="true" />}
      {stage === 'drop' && (
        <>
          <div className="issuance-flash" aria-hidden="true" />
          <span className="issuance-granted">ACCESS GRANTED</span>
        </>
      )}
      <button type="button" className="issuance-skip" aria-label="跳过开屏动画">SKIP →</button>
    </div>
  );
}
