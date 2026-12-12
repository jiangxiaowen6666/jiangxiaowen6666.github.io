import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { playEdition } from '../play/edition';
import { makeGreeting } from '../play/greeting';
import type { CSSProperties, PointerEvent as ReactPointer } from 'react';
import { cardAnchorRows } from './anchorRows';
import type { BadgeIssuance, CardAnchorsHandler } from './Lanyard/Lanyard';
import { getArtwork, stocks, viewfinderStock } from './artwork';
import type { Artwork, Theme } from './artwork';
import type { FoilPattern } from './foilPatterns';
import './badge.css';

const Lanyard = lazy(() => import('./Lanyard/Lanyard'));

interface Props { availableHeight: number; theme: Theme; reduced: boolean; active: boolean; viewfinderPortrait?: boolean; foilPattern?: FoilPattern; original?: boolean; anchor?: 'center' | 'right'; issuance?: BadgeIssuance; onAnchors?: CardAnchorsHandler }

// Use the current displayed offset, so reversing the pointer always moves the card immediately.
function dragAxis(value: number, delta: number, min: number, max: number) {
  if (delta === 0) return value;
  const direction = Math.sign(delta);
  const edge = direction > 0 ? max : min;
  const room = Math.max(0, (edge - value) * direction);
  const cushion = Math.min(36, Math.abs(edge) / 2);
  const free = Math.max(0, room - cushion);
  if (Math.abs(delta) <= free) return value + delta;
  if (!cushion) return edge;
  const remaining = Math.min(room, cushion) * Math.exp(-(Math.abs(delta) - free) / cushion);
  return edge - direction * remaining;
}

function FlatBadge({ theme, reduced, active, art, availableHeight, viewfinderPortrait, foilPattern, issuance, onAnchors }: Props & { art: Artwork }) {
  const [reversed, setReversed] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const [grabbing, setGrabbing] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const previousIssuance = useRef<BadgeIssuance>(undefined);
  const dropAnimation = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    if (issuance === 'drop' && previousIssuance.current === 'waiting' && !reduced) {
      dropAnimation.current = stageRef.current!.animate([
        { transform: 'translateY(-104%) rotate(-2deg)', easing: 'cubic-bezier(.45,0,.87,.65)' },
        { transform: 'translateY(3%) rotate(1deg)', offset: .59, easing: 'ease-out' },
        { transform: 'translateY(-1%) rotate(-.4deg)', offset: .81, easing: 'ease-in-out' },
        { transform: 'none' },
      ], { duration: 800 });
    } else if (reduced || issuance === 'waiting' || issuance === 'skipped') {
      dropAnimation.current?.cancel();
    }
    previousIssuance.current = issuance;
  }, [issuance, reduced]);
  useEffect(() => () => dropAnimation.current?.cancel(), []);

  const updateAnchors = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    if (!onAnchors || !active) return;
    const stage = stageRef.current!;
    const card = cardRef.current!;
    const edges = Array.from(card.querySelectorAll<HTMLElement>('.flat-edge-point'));
    const points = edges.map(() => ({ x: 0, y: 0 }));
    const desktop = matchMedia(playEdition ? 'all' : '(min-width: 1101px)');
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!desktop.matches) return;
      const origin = stage.getBoundingClientRect();
      for (let i = 0; i < edges.length; i++) {
        const edge = edges[i].getBoundingClientRect();
        points[i].x = edge.left - origin.left;
        points[i].y = edge.top - origin.top;
      }
      onAnchors(points);
      // Follow the CSS return swing and flip, including their last painted frame.
      if (stage.getAnimations({ subtree: true }).some(a => a.playState === 'running')) {
        frame = requestAnimationFrame(measure);
      }
    };
    const enqueue = () => { if (!frame && desktop.matches) frame = requestAnimationFrame(measure); };
    updateAnchors.current = enqueue;
    const observer = new ResizeObserver(enqueue);
    observer.observe(stage);
    observer.observe(card);
    stage.addEventListener('transitionrun', enqueue);
    desktop.addEventListener('change', enqueue);
    enqueue();
    return () => {
      updateAnchors.current = undefined;
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener('transitionrun', enqueue);
      desktop.removeEventListener('change', enqueue);
    };
  }, [onAnchors, active]);
  useLayoutEffect(() => {
    updateAnchors.current?.();
  }, [offset, reversed, availableHeight, grabbing, issuance]);
  useEffect(() => {
    if (foilPattern !== 'pearl' || reduced || !active) return;
    const card = cardRef.current!;
    let frame = 0, previous = 0, phase = 0;
    let lit = false, aimX = 0, aimY = 0, shiftX = 0, shiftY = 0;

    function paint(now: number) {
      const dt = previous ? Math.min((now - previous) / 1000, .05) : 1 / 60;
      previous = now;
      if (lit) phase += dt;
      const x = lit ? aimX * 26 + 13 * Math.sin(phase * 1.6) : 0;
      const y = lit ? aimY * 22 + 10 * Math.cos(phase * 1.3) : 0;
      const follow = 1 - Math.exp(-dt * (lit ? 10 : 6));
      shiftX += (x - shiftX) * follow;
      shiftY += (y - shiftY) * follow;
      if (!lit && Math.abs(shiftX) + Math.abs(shiftY) < .1) {
        frame = previous = phase = shiftX = shiftY = 0;
        card.style.removeProperty('--pearl-shift-x');
        card.style.removeProperty('--pearl-shift-y');
        return;
      }
      card.style.setProperty('--pearl-shift-x', shiftX.toFixed(2) + 'px');
      card.style.setProperty('--pearl-shift-y', shiftY.toFixed(2) + 'px');
      frame = requestAnimationFrame(paint);
    }
    function track(e: PointerEvent) {
      if (!e.isPrimary || (e.pointerType === 'touch' && !e.buttons)) return;
      const rect = card.getBoundingClientRect();
      aimX = Math.max(-1, Math.min(1, 2 * (e.clientX - rect.left) / rect.width - 1));
      aimY = Math.max(-1, Math.min(1, 2 * (e.clientY - rect.top) / rect.height - 1));
      lit = true;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function end(e: PointerEvent) {
      if (!e.isPrimary) return;
      if (e.type === 'pointerleave' && card.hasPointerCapture(e.pointerId)) return;
      if (e.type === 'pointerup' && e.pointerType !== 'touch' &&
          card.contains(document.elementFromPoint(e.clientX, e.clientY))) return;
      lit = false;
    }
    const blur = () => { lit = false; };
    const startEvents = ['pointerenter', 'pointermove', 'pointerdown'] as const;
    const endEvents = ['pointerleave', 'pointerup', 'pointercancel'] as const;
    for (const event of startEvents) card.addEventListener(event, track);
    for (const event of endEvents) card.addEventListener(event, end);
    window.addEventListener('blur', blur);
    return () => {
      for (const event of startEvents) card.removeEventListener(event, track);
      for (const event of endEvents) card.removeEventListener(event, end);
      window.removeEventListener('blur', blur);
      cancelAnimationFrame(frame);
      card.style.removeProperty('--pearl-shift-x');
      card.style.removeProperty('--pearl-shift-y');
    };
  }, [foilPattern, reduced, active]);
  const travel = useRef({ x: 100, up: -60, down: 0 });
  const restY = useRef(0);
  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const rig = rigRef.current!;
    function updateDropLimit() {
      const height = availableHeight || stage.clientHeight;
      // The older rigs rotate around the ceiling. The viewfinder card stays under the pointer.
      const extent = viewfinderPortrait ? rig.offsetHeight : Math.hypot(rig.offsetHeight, rig.offsetWidth / 2);
      const remaining = height - extent - 6;
      restY.current = Math.min(0, remaining);
      rig.style.setProperty('--badge-rest-y', restY.current + 'px');
      const card = cardRef.current!;
      const bottom = rig.offsetHeight + restY.current;
      // Leave a handle near either side, and keep the entire portrait in view vertically.
      const x = viewfinderPortrait ? Math.max(0, stage.clientWidth / 2 - Math.min(56, card.offsetWidth / 2)) : 100;
      const up = viewfinderPortrait ? Math.min(0, card.offsetHeight + 18 - bottom) : -60; // Includes the 12px clip.
      const down = Math.max(0, remaining);
      travel.current = { x, up, down };
      setOffset(previous => {
        const nextX = Math.max(-x, Math.min(x, previous.x));
        const nextY = Math.max(up, Math.min(down, previous.y));
        return nextX === previous.x && nextY === previous.y ? previous : { x: nextX, y: nextY };
      });
    }
    updateDropLimit();
    const observer = new ResizeObserver(updateDropLimit);
    observer.observe(stage);
    observer.observe(rig);
    return () => observer.disconnect();
  }, [availableHeight, viewfinderPortrait]);

  function grab(e: ReactPointer<HTMLButtonElement>) {
    if (e.button !== 0 || drag.current) return;
    // Catch a moving card at its visible position, including during the return transition.
    const pose = new DOMMatrixReadOnly(getComputedStyle(rigRef.current!).transform);
    setOffset({ x: pose.m41, y: pose.m42 - restY.current });
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    ignoreClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    setGrabbing(true);
  }

  function move(e: ReactPointer<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const x = e.clientX - start.x, y = e.clientY - start.y;
    if (Math.hypot(x, y) > (viewfinderPortrait ? 3 : 6)) start.moved = true;
    if (!start.moved) return;
    start.x = e.clientX;
    start.y = e.clientY;
    const limit = travel.current;
    setOffset(previous => viewfinderPortrait ? {
      x: Math.max(-limit.x, Math.min(limit.x, previous.x + x)),
      y: Math.max(limit.up, Math.min(limit.down, previous.y + y)),
    } : {
      x: dragAxis(previous.x, x, -limit.x, limit.x),
      y: dragAxis(previous.y, y, limit.up, limit.down),
    });
  }

  function release(e: ReactPointer<HTMLButtonElement>) {
    if (drag.current?.id !== e.pointerId) return;
    ignoreClick.current = drag.current.moved || e.type === 'pointercancel';
    drag.current = null;
    setOffset({ x: 0, y: 0 });
    setGrabbing(false);
  }

  const stock = stocks[theme];
  const style = {
    '--badge-strap': theme === 'D' ? 'linear-gradient(90deg,#eebac7,#ecdbad,#b7d6ce,#b9b8e3)' : stock.strap,
    '--badge-x': offset.x + 'px',
    '--badge-y': offset.y + 'px',
    '--badge-turn': (offset.x * -.15) + 'deg',
  } as CSSProperties;

  return <div className="flat-lanyard" ref={stageRef} style={style} data-grab={grabbing} data-reduced={reduced} data-active={active}>
    <div className="flat-rig" ref={rigRef}>
      <div className="flat-strap" aria-hidden="true" />
      <div className="flat-clip" aria-hidden="true" />
      <button ref={cardRef} type="button" className="flat-card" aria-pressed={reversed}
        aria-label="姜晓雯的工牌，拖动可晃动，轻点或按回车翻面"
        onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
        onLostPointerCapture={release}
        onClick={e => { if (e.detail === 0 || !ignoreClick.current) setReversed(face => !face); }}>
        <span className="flat-faces">
          <img src={art.front} alt="" draggable={false} />
          <img className="flat-back" src={art.back} alt="" draggable={false} />
          {onAnchors && [0, 100].flatMap(side => cardAnchorRows.map(row =>
            <i key={side + ':' + row} aria-hidden="true" className="flat-edge-point"
              style={{ left: side + '%', top: row * 100 + '%' }} />))}
        </span>
      </button>
    </div>
  </div>;
}

export default function Badge({ theme, reduced, active, availableHeight, viewfinderPortrait = false, foilPattern = 'stripe', original = false, anchor = 'center', issuance, onAnchors }: Props) {
  const [small, setSmall] = useState(() => matchMedia('(max-width: 700px)').matches);
  const [coarse] = useState(() => matchMedia('(pointer: coarse)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 700px)');
    const resize = () => setSmall(media.matches);
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, []);
  const [art, setArt] = useState<Artwork | null>(null);
  const greeting = useMemo(() => playEdition && viewfinderPortrait && !reduced ? makeGreeting() : undefined,
    [viewfinderPortrait, reduced]);
  const [failed, setFailed] = useState(false);
  const unavailable = useCallback(() => setFailed(true), []);
  // Nominal resting card widths keep the printed photo corners near 8 CSS px at either size.
  const portraitDisplayWidth = viewfinderPortrait ? (small ? 255 : 356) : undefined;
  useEffect(() => {
    if (!active) return;
    let current = true;
    getArtwork(theme, portraitDisplayWidth)
      .then(next => { if (current) setArt(next); })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [active, theme, portraitDisplayWidth]);
  if (!art) return null;
  const { base, strap, finish } = viewfinderPortrait ? viewfinderStock : stocks[theme];
  const size = viewfinderPortrait ? (small ? 1.33 : 1.29) : (small ? .8 : 1.05);
  const strapLength = small ? (viewfinderPortrait ? .77 : .49) : .64;
  const dimensions = original ? { size: .61, strapLength: .27 } : { size, strapLength };
  const useFlat = failed || reduced || small || coarse;
  return <div className="identity-badge" data-finish={finish} data-anchor={anchor} data-viewfinder-portrait={viewfinderPortrait || undefined}
    data-foil-pattern={viewfinderPortrait ? foilPattern : undefined} data-issuance={reduced ? undefined : issuance}>
    {useFlat ? <FlatBadge availableHeight={availableHeight} theme={theme} active={active} reduced={reduced} art={art}
      issuance={issuance} viewfinderPortrait={viewfinderPortrait} foilPattern={viewfinderPortrait ? foilPattern : undefined} onAnchors={onAnchors} /> :
      <Suspense fallback={null}><Lanyard availableHeight={availableHeight} frontImage={art.front} backImage={art.back} strapImage={art.strap}
        cardColor={base} strapColor={strap} finish={finish} portraitLaminate={viewfinderPortrait} foilPattern={foilPattern} metal="silver"
        drawGreeting={greeting}
        orientation="portrait" cornerRadius={.37} anchor={anchor} framing={original ? 'stage' : 'poster'} {...dimensions}
        strapWidth={.62} gravity={.72} damping={.79} elasticity={.46}
        breeze={0} interactive intro={false} active={active} issuance={issuance} onAnchors={onAnchors} onUnavailable={unavailable} /></Suspense>}
  </div>;
}

