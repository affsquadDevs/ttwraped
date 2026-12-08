export type WrapShareCard = {
  title: string
  stats: { label: string; value: string }[]
  rank?: { label: string; title: string }
}

const WIDTH = 1080
const HEIGHT = 1920
const INSET = 116
const CONTENT_WIDTH = WIDTH - 2 * INSET
const CENTER = WIDTH / 2
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'
const LAVENDER = '#f5ecff'
const MUTED = '#c9bad9'
const GOLD = '#ffc68e'

type TextBlock = { lines: string[]; font: string; lineHeight: number }

function wrapText(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > width) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  size: number,
  weight: number,
  maxLines = 1,
): TextBlock {
  const minimum = Math.min(size, maxLines === 1 ? 28 : 32)
  let lines: string[]
  for (let fontSize = size; fontSize >= minimum; fontSize--) {
    ctx.font = `${weight} ${fontSize}px ${FONT}`
    // Keep locale-specific punctuation and spacing intact when the value fits.
    lines = ctx.measureText(text).width <= width ? [text] : wrapText(ctx, text, width)
    if (lines.length <= maxLines && lines.every((line) => ctx.measureText(line).width <= width)) {
      return { lines, font: ctx.font, lineHeight: Math.ceil(fontSize * 1.16) }
    }
  }

  // An unusually long unbroken label still stays inside the card.
  const fitted = wrapText(ctx, text, width).slice(0, maxLines).map((line, index) => {
    if (ctx.measureText(line).width <= width && index < maxLines - 1) return line
    const characters = Array.from(line)
    while (characters.length && ctx.measureText(`${characters.join('')}…`).width > width) characters.pop()
    return `${characters.join('').trimEnd()}…`
  })
  return { lines: fitted, font: ctx.font, lineHeight: Math.ceil(minimum * 1.16) }
}

function paintText(ctx: CanvasRenderingContext2D, block: TextBlock, x: number, y: number, color: string) {
  ctx.fillStyle = color
  ctx.font = block.font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  block.lines.forEach((line, index) => ctx.fillText(line, x, y + index * block.lineHeight))
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
  background.addColorStop(0, '#24112e')
  background.addColorStop(0.52, '#130d23')
  background.addColorStop(1, '#0f0a1a')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glow = ctx.createRadialGradient(960, 240, 16, 960, 240, 680)
  glow.addColorStop(0, 'rgba(126, 67, 161, 0.30)')
  glow.addColorStop(1, 'rgba(126, 67, 161, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(213, 173, 246, 0.14)'
  for (const radius of [272, 330, 388]) {
    ctx.beginPath()
    ctx.arc(1004, 176, radius, 0, Math.PI * 2)
    ctx.stroke()
  }

  // The bleed shapes keep the open space above and below the Story-safe area intentional.
  const wash = ctx.createLinearGradient(0, HEIGHT, 420, HEIGHT - 330)
  wash.addColorStop(0, 'rgba(169, 96, 120, 0.29)')
  wash.addColorStop(1, 'rgba(169, 96, 120, 0)')
  ctx.fillStyle = wash
  ctx.beginPath()
  ctx.moveTo(0, 1570)
  ctx.bezierCurveTo(340, 1530, 330, 1790, 730, HEIGHT)
  ctx.lineTo(0, HEIGHT)
  ctx.closePath()
  ctx.fill()
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  type: 'hero' | 'stat' | 'rank',
) {
  const panel = ctx.createLinearGradient(x, y, x + width * 0.65, y + height)
  panel.addColorStop(0, type === 'hero' ? '#3d254f' : type === 'rank' ? '#322039' : '#2c1c3c')
  panel.addColorStop(1, type === 'hero' ? '#21162f' : '#1d142a')
  roundedRect(ctx, x, y, width, height, type === 'hero' ? 42 : 30)
  ctx.fillStyle = panel
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = type === 'rank' ? 'rgba(255, 198, 142, 0.39)' : 'rgba(227, 195, 249, 0.24)'
  ctx.stroke()

  if (type === 'hero') {
    ctx.save()
    ctx.clip()
    ctx.strokeStyle = 'rgba(227, 195, 249, 0.08)'
    ctx.lineWidth = 2
    for (const radius of [158, 194, 230]) {
      ctx.beginPath()
      ctx.arc(x + width + 15, y + height + 10, radius, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
  }
}

function drawMetric(
  ctx: CanvasRenderingContext2D,
  metric: WrapShareCard['stats'][number],
  x: number,
  y: number,
  width: number,
  height: number,
  hero = false,
) {
  drawPanel(ctx, x, y, width, height, hero ? 'hero' : 'stat')
  const textWidth = width - (hero ? 110 : 58)
  const value = fitText(ctx, metric.value, textWidth, hero ? 158 : 76, 850)
  const label = fitText(ctx, metric.label, textWidth, hero ? 43 : 32, 550, 2)
  const space = hero ? 26 : 15
  const valueHeight = value.lines.length * value.lineHeight
  const labelHeight = label.lines.length * label.lineHeight
  const top = y + (height - valueHeight - labelHeight - space) / 2
  const center = x + width / 2
  paintText(ctx, value, center, top, LAVENDER)
  paintText(ctx, label, center, top + valueHeight + space, MUTED)
}

function drawRank(ctx: CanvasRenderingContext2D, rank: NonNullable<WrapShareCard['rank']>, y: number, height: number) {
  drawPanel(ctx, INSET, y, CONTENT_WIDTH, height, 'rank')
  const label = fitText(ctx, rank.label, CONTENT_WIDTH - 100, 31, 650, 2)
  const title = fitText(ctx, rank.title, CONTENT_WIDTH - 100, 56, 750, 2)
  const labelHeight = label.lines.length * label.lineHeight
  const titleHeight = title.lines.length * title.lineHeight
  const top = y + (height - labelHeight - titleHeight - 13) / 2
  paintText(ctx, label, CENTER, top, GOLD)
  paintText(ctx, title, CENTER, top + labelHeight + 13, LAVENDER)
}

export async function renderWrapShareCard(card: WrapShareCard): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Unable to render the share card')

  drawBackground(ctx)

  roundedRect(ctx, CENTER - 41, 254, 82, 7, 3.5)
  ctx.fillStyle = GOLD
  ctx.fill()
  const heading = fitText(ctx, card.title, CONTENT_WIDTH, 77, 800, 2)
  paintText(ctx, heading, CENTER, 294, LAVENDER)

  const [hero, ...secondary] = card.stats.slice(0, 3)
  const full = secondary.length > 0 && Boolean(card.rank)
  const headingBottom = 294 + heading.lines.length * heading.lineHeight
  const start = Math.max(458, headingBottom + 44)
  let next = start
  if (hero) {
    const heroHeight = full ? 420 : secondary.length || card.rank ? 500 : 646
    drawMetric(ctx, hero, INSET, next, CONTENT_WIDTH, heroHeight, true)
    next += heroHeight + 30
  }

  if (secondary.length) {
    const gap = 22
    const tileWidth = (CONTENT_WIDTH - gap * (secondary.length - 1)) / secondary.length
    const height = full ? 225 : 260
    secondary.forEach((metric, index) => drawMetric(ctx, metric, INSET + index * (tileWidth + gap), next, tileWidth, height))
    next += height + 30
  }

  if (card.rank) drawRank(ctx, card.rank, hero ? next : start + 210, full ? 214 : 250)

  // Keep the address above the lower Story controls.
  const site = fitText(ctx, 'ttwrapper.com', CONTENT_WIDTH, 34, 650)
  paintText(ctx, site, CENTER, 1520, MUTED)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === 'image/jpeg') resolve(blob)
      else reject(new Error('Unable to export the share card as JPEG'))
    }, 'image/jpeg', 0.94)
  })
}
