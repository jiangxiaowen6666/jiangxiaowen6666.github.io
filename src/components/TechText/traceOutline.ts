export type FontContours = {
  unitsPerEm: number
  glyphs: Record<string, ReadonlyArray<{ length: number; d: string }>>
}

export type OutlineTrace = {
  font: FontContours
  startsAt: number
  duration: number
}

const paths = new Map<string, Path2D>()

// Follow the font's actual pen path. A thick stroke forms a reveal mask for the
// original dashed sprites, including separate contours such as the counter in A.
export function paintTraceMask(
  mask: CanvasRenderingContext2D, glyphs: ReadonlyArray<{ char: string; x: number }>,
  font: FontContours, fraction: number, size: number, baseline: number, dpr: number, strokeWidth: number,
) {
  mask.resetTransform()
  mask.clearRect(0, 0, mask.canvas.width, mask.canvas.height)
  const total = glyphs.reduce((sum, glyph) =>
    (font.glyphs[glyph.char] || []).reduce((n, part) => n + part.length, sum), 0)
  let remaining = total * fraction
  const scale = dpr * size / font.unitsPerEm
  mask.lineWidth = (strokeWidth + 4) * dpr / scale
  mask.lineCap = 'round'
  mask.lineJoin = 'round'
  mask.strokeStyle = '#fff'
  for (const glyph of glyphs) {
    mask.setTransform(scale, 0, 0, -scale, glyph.x * dpr, baseline * dpr)
    for (const part of font.glyphs[glyph.char] || []) {
      if (remaining <= 0) return
      let path = paths.get(part.d)
      if (!path) {
        path = new Path2D(part.d)
        paths.set(part.d, path)
      }
      mask.setLineDash(remaining >= part.length ? [] : [remaining, part.length + 1])
      mask.stroke(path)
      remaining -= part.length
    }
  }
}
