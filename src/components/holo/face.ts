/**
 * Paints both faces of the Lencana Usia credential, plus the foil masks that tell the
 * hologram shader where the diffraction film sits. Drawn once into canvases at 2x so the
 * same pixels serve the WebGL card, the CSS fallback and the pre-load placeholder.
 */

export const FACE_W = 1024
export const FACE_H = 646
const R = 44

export type Faces = { front: HTMLCanvasElement; back: HTMLCanvasElement; frontMask: HTMLCanvasElement; backMask: HTMLCanvasElement }
export type FaceData = { age: number; serial: string; verifiedOn: string }

const SANS = '"Archivo Variable", Archivo, system-ui, sans-serif'
const MONO = '"Spline Sans Mono", ui-monospace, monospace'
const SHIELD = 'M16 2 4 6.5v8.2C4 22.3 9.2 28 16 30c6.8-2 12-7.7 12-15.3V6.5Z'

function canvas() {
  const c = document.createElement('canvas')
  c.width = FACE_W
  c.height = FACE_H
  return c
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

type Ctx = CanvasRenderingContext2D

function font(ctx: Ctx, weight: number, size: number, family = SANS, stretch = 'normal', spacing = '0px') {
  ctx.font = `${weight} ${size}px ${family}`
  if ('fontStretch' in ctx) ctx.fontStretch = stretch as CanvasFontStretch
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing
}

/** Interfering sine bands, the same plate used across the app. */
function guilloche(ctx: CanvasRenderingContext2D, lines: number, amp: number, seed: number, stroke: string, width = 1.1) {
  ctx.save()
  ctx.strokeStyle = stroke
  ctx.lineWidth = width
  for (let i = 0; i < lines; i++) {
    const y0 = -40 + ((FACE_H + 80) / (lines - 1)) * i
    ctx.beginPath()
    for (let x = 0; x <= FACE_W; x += 6) {
      const y = y0 + amp * Math.sin(x * 0.0105 + i * 0.42 + seed) + amp * 0.45 * Math.sin(x * 0.027 - i * 0.27 + seed * 2)
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.restore()
}

/** Hypotrochoid rosette, the seal printed on a credential. */
function rosette(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, petals: number, stroke: string, width: number) {
  ctx.save()
  ctx.strokeStyle = stroke
  ctx.lineWidth = width
  ctx.beginPath()
  const Rr = petals
  const r = 1
  const d = petals * 0.62
  const steps = 1600
  for (let s = 0; s <= steps; s++) {
    const t = (s / steps) * Math.PI * 2
    const x = (Rr - r) * Math.cos(t) + d * Math.cos(((Rr - r) / r) * t)
    const y = (Rr - r) * Math.sin(t) - d * Math.sin(((Rr - r) / r) * t)
    const px = cx + (x / (Rr + d)) * scale
    const py = cy + (y / (Rr + d)) * scale
    if (s === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.stroke()
  ctx.restore()
}

function shield(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const p = new Path2D(SHIELD)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 32, size / 32)
  ctx.fillStyle = '#f4f4f4'
  ctx.fill(p)
  ctx.strokeStyle = '#161618'
  ctx.lineWidth = 2.6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(11.5, 15.6); ctx.lineTo(14.7, 18.8); ctx.lineTo(20.7, 12.4)
  ctx.stroke()
  ctx.restore()
}

function tape(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.save()
  rr(ctx, x, y, w, h, 6)
  ctx.fillStyle = '#050505'
  ctx.fill()
  ctx.clip()
  ctx.strokeStyle = 'rgba(255,255,255,0.035)'
  ctx.lineWidth = 2
  for (let i = -h; i < w; i += 14) {
    ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); ctx.stroke()
  }
  font(ctx, 600, 28, MONO, 'normal', '1px')
  ctx.fillStyle = '#8a8a8a'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText('TIDAK DIBAGIKAN', x + 18, y + h / 2 + 1)
  ctx.restore()
}

function cardBase(ctx: CanvasRenderingContext2D, stops: [string, string, string]) {
  rr(ctx, 0, 0, FACE_W, FACE_H, R)
  ctx.clip()
  const g = ctx.createLinearGradient(0, 0, FACE_W, FACE_H)
  g.addColorStop(0, stops[0]); g.addColorStop(0.5, stops[1]); g.addColorStop(1, stops[2])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, FACE_W, FACE_H)
  // Raking light from the top-left corner.
  const l = ctx.createRadialGradient(120, -80, 40, 120, -80, 900)
  l.addColorStop(0, 'rgba(255,255,255,0.10)')
  l.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = l
  ctx.fillRect(0, 0, FACE_W, FACE_H)
}

function maskBase(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, FACE_W, FACE_H)
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 7
  rr(ctx, 14, 14, FACE_W - 28, FACE_H - 28, R - 12)
  ctx.stroke()
}

const EMBLEM = { x: 478, y: 470, r: 58 }

function emblem(ctx: CanvasRenderingContext2D, color: string, alpha: number) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  ctx.beginPath(); ctx.arc(EMBLEM.x, EMBLEM.y, EMBLEM.r, 0, Math.PI * 2); ctx.stroke()
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.arc(EMBLEM.x, EMBLEM.y, EMBLEM.r - 9, 0, Math.PI * 2); ctx.stroke()
  rosette(ctx, EMBLEM.x, EMBLEM.y, EMBLEM.r - 14, 13, color, 1.6)
  ctx.restore()
}

export async function drawFaces({ age, serial, verifiedOn }: FaceData): Promise<Faces> {
  try {
    await Promise.all([
      document.fonts.load(`800 120px ${SANS}`),
      document.fonts.load(`520 30px ${SANS}`),
      document.fonts.load(`600 24px ${MONO}`),
      document.fonts.load(`500 24px ${MONO}`),
    ])
  } catch { /* fall back to whatever is loaded */ }

  /* ── Front ── */
  const front = canvas()
  const f = front.getContext('2d') as Ctx
  cardBase(f, ['#2a2a2d', '#141416', '#202023'])
  guilloche(f, 30, 26, 1.3, 'rgba(255,255,255,0.07)')
  rosette(f, 900, 140, 190, 17, 'rgba(255,255,255,0.07)', 1.2)

  shield(f, 52, 46, 54)
  font(f, 760, 40, SANS, 'expanded', '3px')
  f.fillStyle = '#f4f4f4'
  f.textBaseline = 'alphabetic'
  f.fillText('TAMENG', 122, 84)
  font(f, 520, 30, SANS, 'normal', '0px')
  f.fillStyle = '#a8a8a8'
  f.fillText('Lencana Usia', 123, 120)

  font(f, 600, 32, MONO, 'normal', '1px')
  f.fillStyle = '#d6d6d6'
  f.textAlign = 'right'
  f.fillText(serial, FACE_W - 52, 84)
  f.textAlign = 'left'

  f.fillStyle = 'rgba(255,255,255,0.09)'
  f.fillRect(52, 150, FACE_W - 104, 2)

  const fields = ['NAMA', 'NIK', 'TANGGAL LAHIR']
  fields.forEach((label, i) => {
    const y = 206 + i * 112
    font(f, 640, 29, SANS, 'normal', '2px')
    f.fillStyle = '#9a9a9a'
    f.fillText(label, 52, y)
    tape(f, 52, y + 14, 360, 56)
  })

  emblem(f, 'rgba(244,244,244,1)', 0.10)

  font(f, 640, 29, SANS, 'normal', '2px')
  f.fillStyle = '#9a9a9a'
  f.textAlign = 'right'
  f.fillText('USIA', FACE_W - 52, 206)
  font(f, 700, 66, SANS, 'normal', '0px')
  f.fillStyle = '#f4f4f4'
  f.fillText('th', FACE_W - 52, 474)
  const thW = f.measureText('th').width
  font(f, 800, 300, SANS, 'expanded', '-8px')
  f.fillText(String(age), FACE_W - 52 - thW - 16, 474)
  f.textAlign = 'left'

  f.fillStyle = 'rgba(255,255,255,0.09)'
  f.fillRect(52, 532, FACE_W - 104, 2)
  font(f, 500, 30, MONO, 'normal', '0px')
  f.fillStyle = '#b4b4b4'
  f.fillText(`IKD · ${verifiedOn}`, 52, 592)
  font(f, 600, 28, MONO, 'normal', '1.5px')
  f.fillStyle = '#f6c453'
  f.textAlign = 'right'
  f.fillText('ILUSTRASI', FACE_W - 52, 592)
  f.textAlign = 'left'

  const frontMask = canvas()
  const fm = frontMask.getContext('2d') as Ctx
  maskBase(fm)
  guilloche(fm, 30, 26, 1.3, 'rgba(255,255,255,0.30)', 1.4)
  fm.fillStyle = 'rgba(255,255,255,0.16)'
  fm.beginPath(); fm.arc(EMBLEM.x, EMBLEM.y, EMBLEM.r, 0, Math.PI * 2); fm.fill()
  emblem(fm, '#fff', 1)
  fm.globalAlpha = 0.32
  font(fm, 800, 300, SANS, 'expanded', '-8px')
  fm.textAlign = 'right'
  fm.fillText(String(age), FACE_W - 52 - thW - 16, 474)
  fm.globalAlpha = 1

  /* ── Back ── */
  const back = canvas()
  const b = back.getContext('2d') as Ctx
  cardBase(b, ['#232326', '#121214', '#1c1c1f'])
  guilloche(b, 44, 18, 2.4, 'rgba(255,255,255,0.05)')

  font(b, 640, 29, SANS, 'normal', '2px')
  b.fillStyle = '#9a9a9a'
  b.fillText('YANG DITERIMA PLATFORM', 52, 98)
  font(b, 700, 52, SANS, 'normal', '-0.5px')
  b.fillStyle = '#f4f4f4'
  b.fillText('Bukti umur, bukan identitas.', 52, 166)

  const rows: [boolean, string][] = [
    [true, `Usia terverifikasi: ${age} tahun`],
    [false, 'Nama, NIK, tanggal lahir: tidak dikirim'],
    [true, 'Dicek lewat IKD, hanya statusnya'],
  ]
  rows.forEach(([ok, text], i) => {
    const y = 268 + i * 82
    b.save()
    b.beginPath(); b.arc(74, y - 11, 22, 0, Math.PI * 2)
    b.fillStyle = ok ? 'rgba(69,209,139,0.16)' : 'rgba(255,93,114,0.16)'
    b.fill()
    b.strokeStyle = ok ? '#7fe3ae' : '#ff95a3'
    b.lineWidth = 3.6
    b.lineCap = 'round'
    b.beginPath()
    if (ok) { b.moveTo(64, y - 11); b.lineTo(71, y - 3); b.lineTo(84, y - 19) } else { b.moveTo(66, y - 19); b.lineTo(82, y - 3); b.moveTo(82, y - 19); b.lineTo(66, y - 3) }
    b.stroke()
    b.restore()
    font(b, 520, 33, SANS, 'normal', '0px')
    b.fillStyle = '#dedede'
    b.fillText(text, 116, y)
  })

  b.fillStyle = 'rgba(255,255,255,0.09)'
  b.fillRect(52, 532, FACE_W - 104, 2)
  font(b, 500, 28, MONO, 'normal', '0px')
  b.fillStyle = '#b4b4b4'
  b.fillText('Konsep · bukan layanan resmi', 52, 592)
  font(b, 600, 28, MONO, 'normal', '1.5px')
  b.fillStyle = '#f6c453'
  b.textAlign = 'right'
  b.fillText('ILUSTRASI', FACE_W - 52, 592)

  const backMask = canvas()
  const bm = backMask.getContext('2d') as Ctx
  maskBase(bm)
  guilloche(bm, 44, 18, 2.4, 'rgba(255,255,255,0.22)', 1.2)

  return { front, back, frontMask, backMask }
}
