/// <reference types="vite/client" />
import type { LanyardProps } from './Lanyard/Lanyard';
import viewfinderPortraitUrl from './viewfinder-portrait.jpg';
import yuanqimiPawsUrl from './yuanqimi-paws.png';

export type Theme = 'A' | 'B' | 'C' | 'D';

interface CardStock {
  base: string;
  ink: string;
  accent: string;
  secondary: string;
  strap: string;
  finish: NonNullable<LanyardProps['finish']>;
}

export const stocks: Record<Theme, CardStock> = {
  A: { base: '#15141b', ink: '#f2eff6', accent: '#c8affd', secondary: '#b3aebf', strap: '#1b1b20', finish: 'holographic' },
  B: { base: '#f3d9e8', ink: '#30252e', accent: '#845d82', secondary: '#5e4a59', strap: '#c4abde', finish: 'glossy' },
  C: { base: '#15111f', ink: '#c4b5fd', accent: '#b99bff', secondary: '#b8a7d8', strap: '#a78bfa', finish: 'matte' },
  D: { base: '#c9cbd0', ink: '#151a24', accent: '#3d4c62', secondary: '#374354', strap: '#b2c5dd', finish: 'metallic' },
};

export const viewfinderStock: CardStock = {
  ...stocks.C, base: '#F4F4F5', ink: '#27272A', secondary: '#27272A', accent: '#FFFFFF', finish: 'holographic',
};

const W = 640;
const H = 900;
const sans = 'Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
const mono = '"JetBrains Mono", "SFMono-Regular", Menlo, monospace';
const imageRequests = new Map<string, Promise<HTMLImageElement | null>>();

function loadImage(src: string) {
  let request = imageRequests.get(src);
  if (!request) {
    request = new Promise<HTMLImageElement | null>(resolve => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = src;
    });
    imageRequests.set(src, request);
  }
  return request;
}

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function cardBase(theme: Theme, viewfinder = false) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const stock = viewfinder ? viewfinderStock : stocks[theme];
  ctx.fillStyle = stock.base;
  ctx.fillRect(0, 0, W, H);
  if (theme === 'A' || theme === 'D') {
    const gradient = ctx.createLinearGradient(0, 0, W, H);
    const colors = theme === 'A'
      ? ['#393444', '#191720', '#24212d', '#16151c']
      : ['#e2e6eb', '#b2b4bd', '#e1e3e8', '#a2acb9'];
    colors.forEach((color, index) => gradient.addColorStop(index / 3, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.strokeStyle = viewfinder ? '#FFFFFF' : stock.secondary;
  ctx.globalAlpha = viewfinder ? .4 : .38;
  ctx.lineWidth = 1.5;
  roundedRectPath(ctx, 10, 10, W - 20, H - 20, 28);
  ctx.stroke();
  ctx.globalAlpha = 1;
  return { canvas, ctx, stock };
}

function mark(ctx: CanvasRenderingContext2D, stock: CardStock) {
  ctx.fillStyle = stock.ink;
  ctx.font = '500 23px ' + mono;
  ctx.fillText('ID · 2026', 42, 96);
  ctx.strokeStyle = stock.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(566, 86, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 16px ' + sans;
  ctx.textAlign = 'center';
  ctx.fillText('JXW', 566, 92);
  ctx.textAlign = 'left';
}

function fingerprint(ctx: CanvasRenderingContext2D, x: number, y: number, stroke: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.45);
  ctx.scale(1.22, .65);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    for (let j = 0; j <= 180; j++) {
      const angle = j * Math.PI / 90;
      const radius = (38 + i * 1.7) * (1 + .21 * Math.cos(3 * angle + i / 17));
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle);
      if (!j) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function portrait(ctx: CanvasRenderingContext2D, image: HTMLImageElement | null, theme: Theme) {
  const x = 42, y = 146, width = 556, height = 384;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  if (image) {
    const scale = Math.max(width / image.width, height / image.height);
    ctx.drawImage(image, (width - image.width * scale) / 2,
      (height - image.height * scale) * .36, image.width * scale, image.height * scale);
  } else {
    // An engraved, anonymous silhouette fills the portrait aperture until photo.jpg exists.
    const tint = theme === 'C' ? ['#615b72', '#aaa5b4', '#5a5269'] :
      theme === 'B' ? ['#b0a4aa', '#ddd6d6', '#ada1a7'] : ['#73727f', '#cccbd0', '#888691'];
    const paper = ctx.createLinearGradient(0, 0, width, height);
    tint.forEach((color, index) => paper.addColorStop(index / 2, color));
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width * .55, height * .51);
    ctx.rotate(-.27);
    ctx.strokeStyle = 'rgba(255,255,255,.47)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 112 + i * 5.5, 154 + i * 4.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    const outline = new Path2D('M49 390 C75 346 132 331 190 305 C218 292 230 274 231 245 C206 232 185 203 183 166 C179 107 201 63 245 46 C280 28 332 37 354 61 C368 75 371 86 373 103 C377 122 372 138 375 148 L397 179 Q400 185 391 187 L378 191 L379 202 Q377 208 370 209 Q378 214 373 220 L367 225 Q367 252 350 257 Q331 262 310 257 Q308 284 330 301 C363 331 445 345 480 390 Z');
    const silver = ctx.createLinearGradient(150, 90, 390, 316);
    silver.addColorStop(0, '#22232c');
    silver.addColorStop(.6, '#575861');
    silver.addColorStop(1, '#30313a');
    ctx.fillStyle = silver;
    ctx.fill(outline);
    ctx.save();
    ctx.clip(outline);
    ctx.strokeStyle = 'rgba(227,229,236,.34)';
    for (let i = 0; i < 85; i++) {
      ctx.beginPath();
      ctx.moveTo(-120, i * 7.5 - 65);
      ctx.bezierCurveTo(185, i * 4.7 + 65, 261, i * 5 - 55, 590, i * 7.6 + 68);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (theme === 'C') {
    ctx.fillStyle = 'rgba(24,11,50,.22)';
    for (let i = 0; i < height; i += 5) ctx.fillRect(0, i, width, 2);
  }
  ctx.restore();
}

function drawBars(ctx: CanvasRenderingContext2D, x: number, y: number, height: number) {
  for (let i = 0; i < 53; i++) {
    const line = [2, 6, 3, 2, 5, 2, 4, 8, 2, 3, 2][i % 11];
    ctx.fillRect(x, y, line, height);
    x += line + (i % 3 === 0 ? 5 : 3);
  }
}

function barcode(ctx: CanvasRenderingContext2D, stock: CardStock) {
  ctx.fillStyle = stock.ink;
  drawBars(ctx, 43, 783, 47);
  ctx.font = '18px ' + mono;
  ctx.fillText('ACCESS: ALL AREAS', 42, 861);
}

function warmPortrait({ data }: ImageData) {
  // Gently lift midtones, keeping the original black and white points.
  const lift = (weight: number) => Array.from({ length: 256 }, (_, v) => v + weight * v * (1 - v / 255));
  const red = lift(.12), green = lift(.085), blue = lift(.055);
  let seed = 42;
  for (let i = 0; i < data.length; i += 4) {
    // The same faint, stationary grain in each channel keeps skin tones intact.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = ((seed >>> 24) / 255 - .5) * 4;
    data[i] = red[data[i]] + grain;
    data[i + 1] = green[data[i + 1]] + grain;
    data[i + 2] = blue[data[i + 2]] + grain;
  }
}

function viewfinderFront(photo: HTMLImageElement | null, displayWidth: number) {
  const density = displayWidth <= 280 ? 1.5 : 2;
  const inset = Math.round(W * .06), top = 128;
  const photoWidth = W - 2 * inset, photoHeight = Math.round(H * .7);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * density);
  canvas.height = Math.round(H * density);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(density, density);
  ctx.fillStyle = viewfinderStock.base;
  ctx.fillRect(0, 0, W, H);
  // Artwork is 640 units wide; the desktop card displays at about 290px.
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = 'rgba(255,255,255,.4)';
  roundedRectPath(ctx, 7, 7, W - 14, H - 14, 30);
  ctx.stroke();

  ctx.fillStyle = viewfinderStock.ink;
  ctx.font = '500 19px ' + mono;
  ctx.textBaseline = 'middle';
  ctx.fillText('ID · 2026', inset, 84);
  ctx.strokeStyle = viewfinderStock.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(W - inset - 19, 84, 19, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '600 13px ' + sans;
  ctx.fillText('JXW', W - inset - 19, 84);

  drawBars(ctx, inset, 810, 35);
  ctx.textAlign = 'right';
  ctx.font = '500 16px ' + mono;
  ctx.fillText('ACCESS: ALL AREAS', W - inset, 828);
  if (!photo) return canvas;

  const tile = document.createElement('canvas');
  tile.width = Math.round(photoWidth * density);
  tile.height = Math.round(photoHeight * density);
  const portraitCtx = tile.getContext('2d', { willReadFrequently: true })!;
  const scale = Math.max(tile.width / photo.naturalWidth, tile.height / photo.naturalHeight);
  const width = photo.naturalWidth * scale, height = photo.naturalHeight * scale;
  portraitCtx.imageSmoothingQuality = 'high';
  portraitCtx.drawImage(photo, (tile.width - width) / 2, (tile.height - height) * .35, width, height);

  if (displayWidth > 280) {
    try {
      const pixels = portraitCtx.getImageData(0, 0, tile.width, tile.height);
      warmPortrait(pixels);
      portraitCtx.putImageData(pixels, 0, 0);
    } catch { /* Keep the original photo if pixel readback is blocked in a restricted WebView. */ }
  }
  ctx.save();
  roundedRectPath(ctx, inset, top, photoWidth, photoHeight, Math.round(8 * W / displayWidth));
  ctx.clip();
  ctx.drawImage(tile, inset, top, photoWidth, photoHeight);
  ctx.restore();
  return canvas;
}

export interface Artwork { front: string; back: string; strap?: string }
const cached = new Map<string, Promise<Artwork>>();

function rainbowRibbon() {
  const canvas = document.createElement('canvas');
  canvas.width = 336;
  canvas.height = 90;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  ['#f6b1c5', '#ffcfab', '#f0e7ba', '#b1dbc6', '#a7cafa', '#c5aeea'].forEach((color, i) => gradient.addColorStop(i / 5, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#303649';
  ctx.font = '600 23px ' + mono;
  ctx.fillText('JIANG XIAOWEN', 38, 55);
  return canvas.toDataURL();
}

function standardFront(theme: Theme, photo: HTMLImageElement | null) {
  const { canvas, ctx, stock } = cardBase(theme);
  mark(ctx, stock);
  portrait(ctx, photo, theme);
  ctx.fillStyle = stock.ink;
  ctx.font = '600 79px ' + sans;
  ctx.fillText('姜晓雯', 39, 625);
  ctx.font = '500 25px ' + mono;
  ctx.fillText('JIANG XIAOWEN', 44, 672);
  ctx.fillStyle = stock.secondary;
  ctx.font = '29px ' + sans;
  ctx.fillText('Marketing × AI Builder', 42, 733);
  ctx.fillRect(42, 755, 556, 1);
  barcode(ctx, stock);
  fingerprint(ctx, 524, 807, stock.accent);
  return canvas;
}

export function getArtwork(theme: Theme, portraitDisplayWidth?: number) {
  const viewfinderPortrait = portraitDisplayWidth !== undefined;
  const key = viewfinderPortrait ? `viewfinder-C-${portraitDisplayWidth}` : theme;
  let request = cached.get(key);
  if (!request) {
    const photoUrl = viewfinderPortrait ? viewfinderPortraitUrl : import.meta.env.BASE_URL + 'photo.jpg';
    request = Promise.all([
      loadImage(photoUrl),
      loadImage(viewfinderPortrait ? yuanqimiPawsUrl : import.meta.env.BASE_URL + 'badge/yuanqimi.png'),
    ]).then(([photo, cat]) => {
      const front = viewfinderPortrait ? viewfinderFront(photo, portraitDisplayWidth) : standardFront(theme, photo);
      const back = cardBase(theme, viewfinderPortrait);
      if (cat) {
        const scale = Math.min(485 / cat.width, 530 / cat.height);
        const w = cat.width * scale, h = cat.height * scale;
        back.ctx.drawImage(cat, (W - w) / 2, (H - h) / 2 - 25, w, h);
      }
      back.ctx.textAlign = 'center';
      back.ctx.font = '500 30px ' + sans;
      back.ctx.fillStyle = back.stock.ink;
      back.ctx.fillText('翻过来了？那你一定很好奇。', W / 2, 766);
      const mime = portraitDisplayWidth !== undefined && portraitDisplayWidth <= 280 ? 'image/jpeg' : 'image/png';
      return { front: front.toDataURL(mime, 0.9), back: back.canvas.toDataURL(mime, 0.9), strap: theme === 'D' ? rainbowRibbon() : undefined };
    });
    cached.set(key, request);
  }
  return request;
}

