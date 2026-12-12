import { useEffect, useState } from 'react'
import { animate } from 'motion'
import { ShieldAlert, Send } from 'lucide-react'

/**
 * The report flight: when a parent sends a report, a copy of the record lifts out of the
 * phone and lands where SAPA 129 will see it (the trace strip on desktop, the SAPA tab on
 * a phone). It is the one moment that shows the three roles share a single record.
 */

type FlightSpec = { id: string; label: string; urgent: boolean; from: DOMRect }
const EVENT = 'tameng:flight'
export const LANDED = 'tameng:landed'

export function launchFlight(spec: FlightSpec) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  dispatchEvent(new CustomEvent<FlightSpec>(EVENT, { detail: spec }))
}

function targetRect(): DOMRect | null {
  const strip = document.querySelector<HTMLElement>('.tracestrip')
  if (strip && strip.offsetParent !== null) {
    const r = strip.getBoundingClientRect()
    if (r.bottom > 0 && r.top < innerHeight) return r
  }
  const tab = document.querySelector<HTMLElement>('[data-tab="sapa"]')
  return tab ? tab.getBoundingClientRect() : null
}

export function FlightLayer() {
  const [flights, setFlights] = useState<(FlightSpec & { key: number })[]>([])

  useEffect(() => {
    const on = (e: Event) => {
      const spec = (e as CustomEvent<FlightSpec>).detail
      setFlights((f) => [...f, { ...spec, key: performance.now() }])
    }
    addEventListener(EVENT, on)
    return () => removeEventListener(EVENT, on)
  }, [])

  return (
    <>
      {flights.map((f) => (
        <FlightCard key={f.key} spec={f} done={() => setFlights((all) => all.filter((x) => x.key !== f.key))} />
      ))}
    </>
  )
}

function waitForScroll(): Promise<void> {
  return new Promise((resolve) => {
    let settled = false
    const finish = () => { if (settled) return; settled = true; removeEventListener('scrollend', finish); resolve() }
    addEventListener('scrollend', finish, { once: true })
    // Browsers without scrollend, or a scroll that was already at rest.
    window.setTimeout(finish, 700)
  })
}

function FlightCard({ spec, done }: { spec: FlightSpec; done: () => void }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!el) return
    let cancelled = false
    let stop = () => {}
    const run = async () => {
      // If SAPA 129's trace strip is on the page but scrolled away, bring it into view first.
      const strip = document.querySelector<HTMLElement>('.tracestrip')
      if (strip && strip.offsetParent !== null && strip.getBoundingClientRect().top < 64) {
        scrollTo({ top: 0, behavior: 'smooth' })
        await waitForScroll()
      }
      await new Promise((r) => requestAnimationFrame(r))
      if (cancelled) return
      const me = el.getBoundingClientRect()
      const x0 = spec.from.left + spec.from.width / 2 - me.width / 2
      const y0 = spec.from.top + spec.from.height / 2 - me.height / 2
      // One spring drives progress along a quadratic arc; the target is measured every frame,
      // so a late layout shift or scroll still lands the card on the strip.
      const ctrl = animate(0, 1, {
        type: 'spring', stiffness: 70, damping: 15, mass: 1, restDelta: 0.002,
        onUpdate: (p) => {
          const to = targetRect()
          const x1 = to ? to.left + Math.min(to.width, 280) / 2 - me.width / 2 : x0
          const y1 = to ? to.top + to.height / 2 - me.height / 2 : y0 - 200
          const lift = Math.min(170, Math.abs(x1 - x0) * 0.25 + 70)
          const cx = x0 + (x1 - x0) * 0.4, cy = Math.min(y0, y1) - lift
          const q = Math.min(1, p), u = 1 - q
          const x = u * u * x0 + 2 * u * q * cx + q * q * x1
          const y = u * u * y0 + 2 * u * q * cy + q * q * y1
          const scale = 0.94 + Math.sin(q * Math.PI) * 0.1 - q * (to ? 0.1 : 0.25)
          const opacity = q < 0.1 ? q / 0.1 : q > 0.9 ? Math.max(0, (1 - q) / 0.1) : 1
          el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(-4 * Math.sin(q * Math.PI)).toFixed(2)}deg) scale(${scale.toFixed(3)})`
          el.style.opacity = opacity.toFixed(3)
        },
      })
      stop = () => ctrl.stop()
      await ctrl.finished
      if (cancelled) return
      dispatchEvent(new CustomEvent(LANDED, { detail: spec.id }))
      done()
    }
    run()
    return () => { cancelled = true; stop() }
  }, [el])

  return (
    <div ref={setEl} className="flight" style={{ left: 0, top: 0, opacity: 0 }} aria-hidden="true">
      {spec.urgent ? <ShieldAlert width={16} height={16} color="var(--urgent-ink)" /> : <Send width={16} height={16} color="var(--ink-2)" />}
      <span className="serial">{spec.id}</span>
      <span>{spec.label}</span>
    </div>
  )
}
