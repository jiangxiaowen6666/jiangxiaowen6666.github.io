// The greeting and the jump share a 4 × 3 atlas of original desktop-pet poses.
export const jumpAtlas = '/play/jump.webp'

export function makeGreeting() {
  const image = new Image()
  image.src = jumpAtlas
  const poses = [2, 3, 0, 1, 0, 1, 0]
  let previous = -1
  return (canvas: HTMLCanvasElement, elapsed: number) => {
    if (!image.naturalWidth || elapsed < 250) return false
    const index = Math.min(poses.length - 1, Math.floor((elapsed - 250) / 140))
    if (index === previous) return false
    const ctx = canvas.getContext('2d')
    if (!ctx) return false
    previous = index
    const size = image.naturalWidth / 4
    ctx.save()
    ctx.scale(canvas.width / 640, canvas.height / 900)
    ctx.fillStyle = '#f4f4f5'
    ctx.fillRect(45, 128, 550, 585)
    ctx.drawImage(image, poses[index] * size, 0, size, size, 70, 175, 500, 500)
    ctx.restore()
    return true
  }
}
