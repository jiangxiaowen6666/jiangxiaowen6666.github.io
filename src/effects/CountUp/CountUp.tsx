import { animate } from 'motion/react';
import { useLayoutEffect, useRef } from 'react';

// Workbench CountUp's count / load path, with fixed-width digits and a shared intro clock.
interface CountUpProps {
  from: number;
  to: number;
  duration: number;
  startedAt: number;
  digits: number;
  className?: string;
}

export default function CountUp({ from, to, duration, startedAt, digits, className }: CountUpProps) {
  const textRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node) return;
    const render = (value: number) => {
      node.textContent = Math.round(value).toString().padStart(digits, '0');
    };
    const elapsed = Math.max(0, (performance.now() - startedAt) / 1000);
    if (elapsed >= duration || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      render(to);
      return;
    }

    const controls = animate(from, to, { duration, ease: 'linear', onUpdate: render });
    controls.time = elapsed;
    return () => controls.stop();
  }, [from, to, duration, startedAt, digits]);

  return <span aria-hidden="true" className={className} ref={textRef}>{String(from).padStart(digits, '0')}</span>;
}
