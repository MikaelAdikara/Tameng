import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Info } from 'lucide-react'
import './guide.css'

export type InfoRow = [label: string, text: ReactNode]

/**
 * A small (i) beside a figure. Hover or focus shows where the number comes from, how it is
 * computed and what it means; a tap pins it open on touch screens.
 */
export function InfoTip({ label, rows }: { label: string; rows: InfoRow[] }) {
  const id = useId()
  const btn = useRef<HTMLButtonElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [pos, setPos] = useState<{ x: number; y: number; below: boolean } | null>(null)
  const hoverTimer = useRef(0)

  const show = () => setOpen(true)
  const hide = () => { setOpen(false); setPinned(false) }

  useLayoutEffect(() => {
    if (!open || !btn.current || !tip.current) return
    const b = btn.current.getBoundingClientRect()
    const t = tip.current.getBoundingClientRect()
    const below = b.top < t.height + 16
    const x = Math.min(Math.max(12, b.left + b.width / 2 - t.width / 2), innerWidth - t.width - 12)
    const y = below ? b.bottom + 8 : b.top - t.height - 8
    setPos({ x, y, below })
  }, [open])

  useEffect(() => {
    if (!open) { setPos(null); return }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { hide(); btn.current?.focus() } }
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node
      if (!btn.current?.contains(n) && !tip.current?.contains(n)) hide()
    }
    const onScroll = () => hide()
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    addEventListener('scroll', onScroll, true)
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
      removeEventListener('scroll', onScroll, true)
      removeEventListener('resize', onScroll)
    }
  }, [open])

  const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches

  return (
    <>
      <button ref={btn} type="button" className={`info${open ? ' is-open' : ''}`}
        aria-label={`Penjelasan: ${label}`} aria-expanded={open} aria-describedby={open ? id : undefined}
        onClick={(e) => { e.stopPropagation(); if (pinned) hide(); else { setPinned(true); show() } }}
        onMouseEnter={() => { if (!fine()) return; clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(show, 90) }}
        onMouseLeave={() => { clearTimeout(hoverTimer.current); if (!pinned) hoverTimer.current = window.setTimeout(() => setOpen(false), 140) }}
        onFocus={() => { if (fine()) show() }}
        onBlur={(e) => { if (!tip.current?.contains(e.relatedTarget as Node)) hide() }}>
        <Info aria-hidden="true" />
      </button>
      {open && createPortal(
        <div ref={tip} id={id} role="tooltip" className={`infotip${pos ? ' is-placed' : ''}${pos?.below ? ' is-below' : ''}`}
          style={pos ? { left: pos.x, top: pos.y } : { left: -9999, top: 0 }}
          onMouseEnter={() => clearTimeout(hoverTimer.current)}
          onMouseLeave={() => { if (!pinned) setOpen(false) }}>
          <p className="infotip-title">{label}</p>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>,
        document.body,
      )}
    </>
  )
}
