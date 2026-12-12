import { lazy, Suspense } from 'react';
import DecryptedText from '../components/fx/DecryptedText/DecryptedText';
import './ThemeEffects.css';

const DotGrid = lazy(() => import('./DotGrid/DotGrid'));
const Grainient = lazy(() => import('./Grainient/Grainient'));
const FaultyTerminal = lazy(() => import('./FaultyTerminal/FaultyTerminal'));
const LiquidChrome = lazy(() => import('./LiquidChrome/LiquidChrome'));
const BlurText = lazy(() => import('./BlurText/BlurText'));
const ScrambledText = lazy(() => import('./ScrambledText/ScrambledText'));
const ShinyText = lazy(() => import('./ShinyText/ShinyText'));
const TargetCursor = lazy(() => import('./TargetCursor/TargetCursor'));

export type Theme = 'A' | 'B' | 'C' | 'D';
type ThemeProps = { theme: Theme; reduced: boolean };
const name = '姜晓雯';
const paperColors = ['#f7f5f2', '#e7dff0', '#f8f5f2', '#ebe7f2'];

function Field({ theme }: { theme: Theme }) {
  switch (theme) {
    case 'A':
      return <DotGrid dotSize={1.75} gap={23} baseColor="#49474e" activeColor="#b8a2ff"
        proximity={140} strength={0.35} stretch={0.12} glow={0.18} swell={0.35}
        clickShock={false} intro={false} dpr={1.25} />;
    case 'B':
      return <Grainient colors={paperColors} angle={-24} speed={0.15} flow={0.42}
        grainAmount={0.035} grainAnimated={false} contrast={1} scale={1.4}
        interactive={false} intro={false} dpr={1} />;
    case 'C':
      return <FaultyTerminal className="terminal-field" tint="#A78BFA" glyphs="characters"
        timeScale={0.28} scanlineIntensity={0.18} glitchAmount={0.2}
        flickerAmount={0.05} noiseAmp={0.08} brightness={1}
        mouseStrength={0.08} pageLoadAnimation={false} clickEffect="none" dpr={1} />;
    case 'D':
      return <LiquidChrome className="silver-field" color="#bdbec2" speed={0.12}
        amplitude={0.55} roughness={0.36} exposure={1.15} detail={3}
        rippleStrength={0.12} intro={false} lightMode maxDevicePixelRatio={1} />;
  }
}

export function Background({ theme, reduced, active, terminal }: ThemeProps & { active: boolean; terminal: boolean }) {
  // In the two poster layouts the artwork owns the moving background.
  const hasOwnField = !terminal && (theme === 'C' || theme === 'D');
  return (
    <div className="theme-backdrop" aria-hidden="true">
      <div key={theme} data-effect-theme={theme} className="theme-layer">
        {active && !reduced && !hasOwnField ? <Suspense fallback={null}><Field theme={theme}/></Suspense> : null}
      </div>
    </div>
  );
}

export function AnimatedName({ theme, reduced }: ThemeProps) {
  if (reduced) return <span>{name}</span>;
  return <Suspense fallback={<span>{name}</span>}><ThemedName theme={theme}/></Suspense>;
}

function ThemedName({ theme }: { theme: Theme }) {
  switch (theme) {
    case 'A':
      return <DecryptedText text={name} speed={45} maxIterations={10} sequential
        animateOn="inViewHover" scrambleColor="#bea9ff" characters="01/XY*+" />;
    case 'B':
      return <BlurText text={name} animateBy="letters" trigger="load" delay={40}
        stepDuration={0.2} blur={6} distance={5} className="inline-effect-name" />;
    case 'C':
      return <ScrambledText duration={0.6} scrambleChars="01/<>"
        scrambleColor="#A78BFA" className="inline-effect-name">{name}</ScrambledText>;
    case 'D':
      return <ShinyText text={name} color="#292a32" shineColor="#7f7699"
        speed={1.9} delay={2.6} shineWidth={31} />;
  }
}

export function Cursor({ theme, reduced, neutral }: ThemeProps & { neutral: boolean }) {
  const finePointer = typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 701px)').matches;
  return theme === 'C' && !reduced && finePointer ? (
    <Suspense fallback={null}><TargetCursor targetSelector="a, button, [data-cursor-target]"
      cursorColor={neutral ? '#dedede' : '#c4b5fd'} cursorColorOnTarget={neutral ? '#ffffff' : '#a78bfa'} size={24}
      cornerSize={6} thickness={1} dotSize={2} padding={4}
      showLabel={false} clickEffect={false} blendMode="normal" /></Suspense>
  ) : null;
}
