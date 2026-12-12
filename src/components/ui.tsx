import { useEffect, useMemo, useRef } from 'react'
import { animate } from 'motion'
import { AlertTriangle, CheckCircle2, CircleDot, Info, Octagon, Search, ShieldAlert, ShieldCheck } from 'lucide-react'
import type { PlatformStatus, Status, Urgency } from '../data/model'

/* ── Guilloche linework ─────────────────────────────────── */

/** Banknote-style interfering sine bands; seeded so every card prints the same plate. */
export function GuillocheField({ lines = 22, amp = 9, opacity = 0.16, seed = 1 }: { lines?: number; amp?: number; opacity?: number; seed?: number }) {
  const paths = useMemo(() => {
    const out: string[] = []
    const W = 400
    const H = 240
    for (let i = 0; i < lines; i++) {
      const y0 = (H / (lines - 1)) * i
      let d = ''
      for (let x = 0; x <= W; x += 4) {
        const y = y0 + amp * Math.sin(x * 0.031 + i * 0.42 + seed) + amp * 0.45 * Math.sin(x * 0.083 - i * 0.27 + seed * 2)
        d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`
      }
      out.push(d)
    }
    return out
  }, [lines, amp, seed])
  return (
    <svg className="guilloche" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true" style={{ opacity }}>
      {paths.map((d, i) => <path key={i} d={d} strokeWidth={0.75} />)}
    </svg>
  )
}

/** Hypotrochoid rosette, the seal printed on a credential. */
function rosette(cx: number, cy: number, R: number, r: number, d: number, turns: number) {
  let path = ''
  const steps = 720 * turns
  for (let s = 0; s <= steps; s++) {
    const t = (s / steps) * Math.PI * 2 * turns
    const x = cx + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t)
    const y = cy + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t)
    path += `${s === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }
  return path
}

/**
 * Compliance seal for Rapor Platform: a foil rosette. Its petal count grows with the score,
 * so a weak platform's seal prints visibly thinner than a strong one; the outer ring carries
 * the status colour, and the score is printed in the centre.
 */
export function ComplianceSeal({ score, status, size = 64 }: { score: number; status: PlatformStatus; size?: number }) {
  const petals = Math.max(5, Math.round(5 + score * 19))
  const d = useMemo(() => rosette(50, 50, petals, 1, 34 - petals * 0.3, 1), [petals])
  const color = status === 'Kritis' ? 'var(--urgent)' : status === 'Waspada' ? 'var(--alert)' : 'var(--ok)'
  return (
    <svg className="seal" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Skor kepatuhan ${Math.round(score * 100)} persen`}>
      <circle cx="50" cy="50" r="48" fill="#0c0c0c" stroke={color} strokeWidth="2" />
      <path d={d} fill="none" stroke="rgb(255 255 255 / 0.32)" strokeWidth="0.8" />
      <circle cx="50" cy="50" r="20" fill="#0c0c0c" stroke={color} strokeWidth="1.2" />
      <text x="50" y="56.5" textAnchor="middle" fontSize="18" fontWeight="640" fill="#f4f4f4" fontFamily="var(--font)">
        {Math.round(score * 100)}
      </text>
    </svg>
  )
}

/** A figure that rolls to its new value, so a change in one role is seen landing in another. */
export function Roll({ value, format = (n: number) => n.toLocaleString('id-ID') }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const prev = useRef<number | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const from = prev.current ?? Math.round(value * 0.6)
    prev.current = value
    if (from === value || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = format(value); return }
    const c = animate(from, value, { duration: 0.9, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { el.textContent = format(Math.round(v)) } })
    return () => c.stop()
  }, [value])
  return <span ref={ref} className="roll">{format(value)}</span>
}

/* ── Tags ───────────────────────────────────────────────── */

export function UrgencyTag({ urgency }: { urgency: Urgency }) {
  const Icon = urgency === 'Urgen' ? ShieldAlert : urgency === 'Waspada' ? AlertTriangle : Info
  return <span className={`tag tag-${urgency.toLowerCase()}`}><Icon aria-hidden="true" />{urgency}</span>
}

export function PlatformTag({ status }: { status: PlatformStatus }) {
  const Icon = status === 'Kritis' ? Octagon : status === 'Waspada' ? AlertTriangle : ShieldCheck
  return <span className={`tag tag-${status === 'Waspada' ? 'waspada' : status.toLowerCase()}`}><Icon aria-hidden="true" />{status}</span>
}

export function StatusLabel({ status }: { status: Status }) {
  if (status === 'Selesai') return <span className="status status-selesai"><CheckCircle2 aria-hidden="true" />Selesai</span>
  if (status === 'Ditinjau platform') return <span className="status status-ditinjau"><Search aria-hidden="true" />Ditinjau platform</span>
  return <span className="status status-dilaporkan"><CircleDot aria-hidden="true" />Dilaporkan</span>
}

export function TraceTag() {
  return <span className="tag tag-trace">Ditelusuri</span>
}

/** The T-A-M-E-N-G step a block implements. */
export function Step({ letter, title }: { letter: string; title: string }) {
  return <span className="step" title={title} aria-label={`Langkah ${title}`}>{letter}</span>
}
