import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { playEdition } from '../play/edition';
import { makeGreeting } from '../play/greeting';
import type { CSSProperties, PointerEvent as ReactPointer } from 'react';
import { cardAnchorRows } from './anchorRows';
import type { BadgeIssuance, CardAnchorsHandler } from './Lanyard/Lanyard';
import { getArtwork, stocks, viewfinderStock } from './artwork';
import type { Artwork, Theme } from './artwork';
import type { FoilPattern } from './foilPatterns';
import viewfinderPortraitUrl from './viewfinder-portrait.jpg';
import mobilePortraitUrl from './viewfinder-portrait-mobile.webp';
import yuanqimiPawsUrl from './yuanqimi-paws.png';
import mobilePawsUrl from './yuanqimi-paws-mobile.webp';
import usePhone from '../usePhone';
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

function FlatBadge({ theme, reduced, active, art, availableHeight, viewfinderPortrait, foilPattern, issuance, onAnchors, instantDom }: Props & { art: Artwork | null; instantDom?: boolean }) {
  const [reversed, setReversed] = useState(false);
  const phone = usePhone();
  const [backRequested, setBackRequested] = useState(false);
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean; lastTime: number } | null>(null);
  const ignoreClick = useRef(false);
  const [grabbing, setGrabbing] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const previousIssuance = useRef<BadgeIssuance>(undefined);
  const dropAnimation = useRef<Animation | null>(null);
  const travel = useRef({ x: 100, up: -60, down: 0 });
  const restY = useRef(0);
  const sim = useRef({ x: 0, y: 0, vx: 0, vy: 0, turn: 0, vturn: 0, raf: 0, last: 0 });

  const updateAnchors = useRef<(() => void) | undefined>(undefined);

  const applyPose = useCallback(() => {
    const rig = rigRef.current;
    const strap = rig?.querySelector<HTMLElement>('.flat-strap');
    if (!rig) return;
    const s = sim.current;
    const y = restY.current + s.y;
    rig.style.transform = `translate3d(${s.x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${s.turn.toFixed(2)}deg)`;
    if (strap) strap.style.transform = `rotate(${(s.x * -0.14).toFixed(2)}deg)`;
  }, []);

  const stepSpring = useCallback((now: number) => {
    const s = sim.current;
    const dt = s.last ? Math.min((now - s.last) / 1000, 0.032) : 1 / 60;
    s.last = now;

    if (!drag.current) {
      // Underdamped pendulum-like spring return so releasing feels snappy and lively.
      const k = 175, c = 12.5;
      const ax = -k * s.x - c * s.vx;
      const ay = -k * s.y - c * s.vy;
      s.vx += ax * dt;
      s.vy += ay * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const targetTurn = Math.max(-24, Math.min(24, -s.x * 0.14 - s.vx * 0.018));
      const at = 140 * (targetTurn - s.turn) - 11 * s.vturn;
      s.vturn += at * dt;
      s.turn += s.vturn * dt;

      applyPose();
      const energy = Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) * 0.04 + Math.abs(s.vy) * 0.04 + Math.abs(s.turn) * 0.4 + Math.abs(s.vturn) * 0.02;
      if (energy < 0.15) {
        s.x = s.y = s.vx = s.vy = s.turn = s.vturn = s.raf = s.last = 0;
        applyPose();
        updateAnchors.current?.();
        return;
      }
      s.raf = requestAnimationFrame(stepSpring);
    } else {
      // Smoothly chase target tilt while dragging.
      const targetTurn = Math.max(-24, Math.min(24, -s.x * 0.12 - s.vx * 0.015));
      s.turn += (targetTurn - s.turn) * (1 - Math.exp(-dt * 18));
      s.vx *= Math.exp(-dt * 10);
      s.vy *= Math.exp(-dt * 10);
      applyPose();
      s.raf = requestAnimationFrame(stepSpring);
    }
  }, [applyPose]);

  const startSpring = useCallback(() => {
    if (reduced) {
      sim.current.x = sim.current.y = sim.current.vx = sim.current.vy = sim.current.turn = sim.current.vturn = 0;
      applyPose();
      return;
    }
    if (!sim.current.raf) {
      sim.current.last = 0;
      sim.current.raf = requestAnimationFrame(stepSpring);
    }
  }, [reduced, applyPose, stepSpring]);

  useEffect(() => () => { if (sim.current.raf) cancelAnimationFrame(sim.current.raf); }, []);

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
  }, [reversed, availableHeight, grabbing, issuance]);

  // Keep pearl shimmer static on coarse/mobile pointers to avoid per-frame background repaints in WebView.
  useEffect(() => {
    if (foilPattern !== 'pearl' || reduced || !active) return;
    if (matchMedia('(pointer: coarse), (max-width: 700px)').matches) return;
    const card = cardRef.current!;
    let frame = 0, previous = 0, phase = 0;
    let lit = false, aimX = 0, aimY = 0, shiftX = 0, shiftY = 0;

    function paint(now: number) {
      const dt = previous ? Math.min((now - previous) / 1000, .05) : 1 / 60;
      previous = now;
      phase += dt;
      const dragBoostX = sim.current.x * 0.25;
      const dragBoostY = sim.current.y * 0.2;
      const x = (lit ? aimX * 26 : 0) + 15 * Math.sin(phase * 1.15) + dragBoostX;
      const y = (lit ? aimY * 22 : 0) + 12 * Math.cos(phase * 0.92) + dragBoostY;
      const follow = 1 - Math.exp(-dt * (lit ? 10 : 5));
      shiftX += (x - shiftX) * follow;
      shiftY += (y - shiftY) * follow;
      card.style.setProperty('--pearl-shift-x', shiftX.toFixed(2) + 'px');
      card.style.setProperty('--pearl-shift-y', shiftY.toFixed(2) + 'px');
      frame = requestAnimationFrame(paint);
    }
    function track(e: PointerEvent) {
      if (!e.isPrimary) return;
      const rect = card.getBoundingClientRect();
      aimX = Math.max(-1, Math.min(1, 2 * (e.clientX - rect.left) / rect.width - 1));
      aimY = Math.max(-1, Math.min(1, 2 * (e.clientY - rect.top) / rect.height - 1));
      lit = true;
    }
    function end(e: PointerEvent) {
      if (!e.isPrimary) return;
      if (e.type === 'pointerleave' && card.hasPointerCapture(e.pointerId)) return;
      lit = false;
    }
    const blur = () => { lit = false; };
    const startEvents = ['pointerenter', 'pointermove', 'pointerdown'] as const;
    const endEvents = ['pointerleave', 'pointerup', 'pointercancel'] as const;
    for (const event of startEvents) card.addEventListener(event, track);
    for (const event of endEvents) card.addEventListener(event, end);
    window.addEventListener('blur', blur);
    frame = requestAnimationFrame(paint);
    return () => {
      for (const event of startEvents) card.removeEventListener(event, track);
      for (const event of endEvents) card.removeEventListener(event, end);
      window.removeEventListener('blur', blur);
      cancelAnimationFrame(frame);
      card.style.removeProperty('--pearl-shift-x');
      card.style.removeProperty('--pearl-shift-y');
    };
  }, [foilPattern, reduced, active]);

  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const rig = rigRef.current!;
    function updateDropLimit() {
      const height = availableHeight || stage.clientHeight;
      const extent = viewfinderPortrait ? rig.offsetHeight : Math.hypot(rig.offsetHeight, rig.offsetWidth / 2);
      const remaining = height - extent - 6;
      restY.current = Math.min(0, remaining);
      rig.style.setProperty('--badge-rest-y', restY.current + 'px');
      const card = cardRef.current!;
      const bottom = rig.offsetHeight + restY.current;
      const x = viewfinderPortrait ? Math.max(60, stage.clientWidth / 2 - Math.min(48, card.offsetWidth / 2)) : 100;
      const up = viewfinderPortrait ? Math.min(-24, card.offsetHeight + 18 - bottom) : -60;
      const down = Math.max(40, remaining);
      travel.current = { x, up, down };
      sim.current.x = Math.max(-x, Math.min(x, sim.current.x));
      sim.current.y = Math.max(up, Math.min(down, sim.current.y));
      applyPose();
    }
    updateDropLimit();
    const observer = new ResizeObserver(updateDropLimit);
    observer.observe(stage);
    observer.observe(rig);
    return () => observer.disconnect();
  }, [availableHeight, viewfinderPortrait, applyPose]);

  function grab(e: ReactPointer<HTMLButtonElement>) {
    if (e.button !== 0 || drag.current) return;
    if (phone && instantDom) setBackRequested(true);
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, lastTime: performance.now() };
    ignoreClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    setGrabbing(true);
    startSpring();
  }

  function move(e: ReactPointer<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 4) start.moved = true;
    if (!start.moved) return;
    const now = performance.now();
    const dt = Math.max(0.008, (now - start.lastTime) / 1000);
    start.x = e.clientX;
    start.y = e.clientY;
    start.lastTime = now;
    const limit = travel.current;
    const s = sim.current;
    s.x = dragAxis(s.x, dx, -limit.x, limit.x);
    s.y = dragAxis(s.y, dy, limit.up, limit.down);
    s.vx = Math.max(-1600, Math.min(1600, dx / dt));
    s.vy = Math.max(-1600, Math.min(1600, dy / dt));
    applyPose();
  }

  function release(e: ReactPointer<HTMLButtonElement>) {
    if (drag.current?.id !== e.pointerId) return;
    ignoreClick.current = drag.current.moved || e.type === 'pointercancel';
    drag.current = null;
    setGrabbing(false);
    startSpring();
  }

  const stock = stocks[theme];
  const style = {
    '--badge-strap': theme === 'D' ? 'linear-gradient(90deg,#eebac7,#ecdbad,#b7d6ce,#b9b8e3)' : stock.strap,
  } as CSSProperties;

  return <div className="flat-lanyard" ref={stageRef} style={style} data-grab={grabbing} data-reduced={reduced} data-active={active}>
    <div className="flat-rig" ref={rigRef}>
      <div className="flat-strap" aria-hidden="true" />
      <div className="flat-clasp" aria-hidden="true" />
      <div className="flat-clip" aria-hidden="true" />
      <button ref={cardRef} type="button" className="flat-card" aria-pressed={reversed}
        aria-label="姜晓雯的工牌，拖动可晃动，轻点或按回车翻面"
        onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
        onLostPointerCapture={release}
        onClick={e => {
          if (e.detail === 0 || !ignoreClick.current) {
            setReversed(face => !face);
            if (!reduced) {
              sim.current.vturn += 160;
              startSpring();
            }
          }
        }}>
        <span className="flat-faces">
          {instantDom ? <>
            <span className="dom-card-face dom-card-front">
              <span className="dom-card-slot" aria-hidden="true" />
              <span className="dom-card-top">
                <span className="dom-card-id">ID · 2026</span>
                <span className="dom-card-mark">JXW</span>
              </span>
              <span className="dom-card-photo">
                <img src={phone ? mobilePortraitUrl : viewfinderPortraitUrl} alt="姜晓雯" draggable={false}
                  loading="eager" decoding="async" fetchPriority="high" />
              </span>
              <span className="dom-card-bottom">
                <span className="dom-card-barcode" aria-hidden="true" />
                <span className="dom-card-access">ACCESS: ALL AREAS</span>
              </span>
            </span>
            <span className="dom-card-face dom-card-back flat-back">
              <span className="dom-card-slot" aria-hidden="true" />
              {(!phone || backRequested || reversed) && <img src={phone ? mobilePawsUrl : yuanqimiPawsUrl}
                alt="沅汽咪" width="384" height="384" draggable={false} decoding="async" loading="lazy" />}
              <span className="dom-card-back-note">翻过来了？那你一定很好奇。</span>
            </span>
          </> : art && <>
            <img src={art.front} alt="" draggable={false} loading="lazy" />
            <img className="flat-back" src={art.back} alt="" draggable={false} loading="lazy" />
          </>}
          {onAnchors && [0, 100].flatMap(side => cardAnchorRows.map(row =>
            <i key={side + ':' + row} aria-hidden="true" className="flat-edge-point"
              style={{ left: side + '%', top: row * 100 + '%' }} />))}
        </span>
      </button>
    </div>
  </div>;
}

export default function Badge({ theme, reduced, active, availableHeight, viewfinderPortrait = false, foilPattern = 'stripe', original = false, anchor = 'center', issuance, onAnchors }: Props) {
  const small = usePhone();
  const [coarse] = useState(() => matchMedia('(pointer: coarse)').matches);
  const [art, setArt] = useState<Artwork | null>(null);
  const [failed, setFailed] = useState(false);
  const unavailable = useCallback(() => setFailed(true), []);
  // Nominal resting card widths keep the printed photo corners near 8 CSS px at either size.
  const portraitDisplayWidth = viewfinderPortrait ? (small ? 255 : 356) : undefined;
  const useFlat = failed || reduced || small || coarse;
  // Only the 3D card draws the animated greeting on its back.
  const greeting = useMemo(() => playEdition && viewfinderPortrait && !useFlat ? makeGreeting() : undefined,
    [viewfinderPortrait, useFlat]);
  const instantDom = useFlat && viewfinderPortrait;
  useEffect(() => {
    if (!active || instantDom) return;
    let current = true;
    getArtwork(theme, portraitDisplayWidth)
      .then(next => { if (current) setArt(next); })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [active, theme, portraitDisplayWidth, instantDom]);
  if (!instantDom && !art) return null;
  const { base, strap, finish } = viewfinderPortrait ? viewfinderStock : stocks[theme];
  const size = viewfinderPortrait ? (small ? 1.33 : 1.29) : (small ? .8 : 1.05);
  const strapLength = small ? (viewfinderPortrait ? .77 : .49) : .64;
  const dimensions = original ? { size: .61, strapLength: .27 } : { size, strapLength };
  return <div className="identity-badge" data-finish={finish} data-anchor={anchor} data-viewfinder-portrait={viewfinderPortrait || undefined}
    data-foil-pattern={viewfinderPortrait ? foilPattern : undefined} data-issuance={reduced ? undefined : issuance}>
    {useFlat ? <FlatBadge availableHeight={availableHeight} theme={theme} active={active} reduced={reduced} art={art} instantDom={instantDom}
      issuance={issuance} viewfinderPortrait={viewfinderPortrait} foilPattern={viewfinderPortrait ? foilPattern : undefined} onAnchors={onAnchors} /> :
      <Suspense fallback={null}><Lanyard availableHeight={availableHeight} frontImage={art!.front} backImage={art!.back} strapImage={art!.strap}
        cardColor={base} strapColor={strap} finish={finish} portraitLaminate={viewfinderPortrait} foilPattern={foilPattern} metal="silver"
        drawGreeting={greeting}
        orientation="portrait" cornerRadius={.37} anchor={anchor} framing={original ? 'stage' : 'poster'} {...dimensions}
        strapWidth={.62} gravity={.72} damping={.79} elasticity={.46}
        breeze={0} interactive intro={false} active={active} issuance={issuance} onAnchors={onAnchors} onUnavailable={unavailable} /></Suspense>}
  </div>;
}

