import { useEffect, useRef, useState } from 'react'
import { drawFaces, type FaceData, type Faces } from './face'
import type { HoloScene } from './holoScene'
import './holo.css'

type DOE = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> }

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const REST = { x: -0.08, y: 0.18 }

/**
 * Lencana Usia as a holographic credential. The card is painted once into canvases, shown
 * immediately as a CSS 3D card, then upgraded to a WebGL card with a real diffraction foil
 * once Three.js has loaded. Pointer, device tilt and tap-to-flip drive both renderings.
 */
export function HoloCredential({ data, label }: { data: FaceData; label: string }) {
  const wrap = useRef<HTMLButtonElement>(null)
  const gl = useRef<HTMLCanvasElement>(null)
  const frontHost = useRef<HTMLDivElement>(null)
  const backHost = useRef<HTMLDivElement>(null)
  const [faces, setFaces] = useState<Faces | null>(null)
  const [mode, setMode] = useState<'css' | 'webgl'>('css')
  const [flipped, setFlipped] = useState(false)
  const flipRef = useRef(false)
  const askedGyro = useRef(false)
  const dragged = useRef(false)

  // Paint the faces once.
  useEffect(() => {
    let live = true
    drawFaces(data).then((f) => { if (live) setFaces(f) })
    return () => { live = false }
  }, [data.age, data.serial, data.verifiedOn])

  // Mount the painted faces into the CSS card (placeholder and fallback).
  useEffect(() => {
    if (!faces) return
    const put = (host: HTMLDivElement | null, c: HTMLCanvasElement, mask: HTMLCanvasElement) => {
      if (!host) return
      host.replaceChildren(c)
      host.style.setProperty('--foil-mask', `url(${mask.toDataURL('image/png')})`)
    }
    put(frontHost.current, faces.front, faces.frontMask)
    put(backHost.current, faces.back, faces.backMask)
  }, [faces])

  // Motion loop: one spring-damped rotation shared by the CSS card and the WebGL card.
  useEffect(() => {
    const node = wrap.current
    if (!node || !faces) return
    const el: HTMLButtonElement = node
    const still = reduceMotion()
    let scene: HoloScene | null = null
    let disposed = false
    let raf = 0
    let visible = true
    let last = performance.now()
    let lastInput = 0
    const start = performance.now()
    const cur = { ...REST }
    const vel = { x: 0, y: 0 }
    const target = { ...REST }
    let flip = 0
    let flipVel = 0
    let foil = 0
    let gyroBase: number | null = null

    // Upgrade to WebGL when the browser can do it.
    if (gl.current && !!document.createElement('canvas').getContext('webgl2')) {
      import('./holoScene').then(({ createHoloScene }) => {
        if (disposed || !gl.current) return
        try {
          scene = createHoloScene(gl.current, faces)
          const r = el.getBoundingClientRect()
          scene.resize(r.width, r.height)
          setMode('webgl')
        } catch { scene = null }
      }).catch(() => { /* keep the CSS card */ })
    }

    const ro = new ResizeObserver(([e]) => { scene?.resize(e.contentRect.width, e.contentRect.height) })
    ro.observe(el)

    // Reduced motion: the card never moves; the pointer only shifts the foil's hue.
    const sheen = { x: 0, y: 0 }
    const aim = (nx: number, ny: number) => {
      const ty = Math.max(-0.5, Math.min(0.5, nx * 0.9))
      const tx = Math.max(-0.4, Math.min(0.4, -ny * 0.7))
      if (still) { sheen.x = tx; sheen.y = ty; if (scene) scene.render(REST.x, REST.y, flipRef.current ? Math.PI : 0, 0, 1, [sheen.x, sheen.y]); return }
      target.y = ty; target.x = tx
      lastInput = performance.now()
      wake()
    }
    // Touch: a horizontal drag tilts the card, vertical movement stays page scroll.
    let drag: { id: number; x: number; y: number; on: boolean } | null = null
    const onDown = (e: PointerEvent) => {
      dragged.current = false
      if (e.pointerType === 'touch') drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }
    }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (e.pointerType === 'touch') {
        if (!drag || drag.id !== e.pointerId) return
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y
        if (!drag.on) {
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return
          drag.on = true
          dragged.current = true
          try { el.setPointerCapture(e.pointerId) } catch { /* not capturable */ }
        }
        aim((dx / r.width) * 1.1, (dy / r.height) * 0.9)
        return
      }
      aim((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
    }
    const onUp = (e: PointerEvent) => {
      if (drag && drag.id === e.pointerId) {
        if (drag.on) { lastInput = performance.now() - 800; target.x = REST.x; target.y = REST.y; wake() }
        drag = null
      }
    }
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      if (still) { aim(0, 0); return }
      lastInput = 0; target.x = REST.x; target.y = REST.y; wake()
    }
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return
      if (gyroBase == null) gyroBase = e.beta
      target.y = Math.max(-0.45, Math.min(0.45, (e.gamma / 40) * 0.45))
      target.x = Math.max(-0.35, Math.min(0.35, -((e.beta - gyroBase) / 40) * 0.35))
      lastInput = performance.now()
      wake()
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('pointerleave', onLeave)
    if (!still) addEventListener('deviceorientation', onTilt)

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() })
    io.observe(el)
    const onVis = () => wake()
    document.addEventListener('visibilitychange', onVis)

    function wake() {
      if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick) }
    }

    function tick(now: number) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = (now - start) / 1000

      // Idle sway when nobody is holding the card.
      if (!still && now - lastInput > 1800) {
        target.y = 0.18 + Math.sin(t * 0.55) * 0.16
        target.x = -0.08 + Math.sin(t * 0.42 + 1) * 0.07
      }
      // Critically damped-ish spring toward the target.
      const k = 60, d = 13
      vel.x += ((target.x - cur.x) * k - vel.x * d) * dt
      vel.y += ((target.y - cur.y) * k - vel.y * d) * dt
      cur.x += vel.x * dt
      cur.y += vel.y * dt

      const flipTarget = flipRef.current ? Math.PI : 0
      if (still) flip = flipTarget
      else {
        flipVel += ((flipTarget - flip) * 90 - flipVel * 14) * dt
        flip += flipVel * dt
      }
      foil = still ? 1 : Math.min(1, foil + dt * 0.9)

      if (scene) scene.render(cur.x, cur.y, flip, still ? 0 : t, foil, still ? [sheen.x, sheen.y] : undefined)
      el.style.setProperty('--rx', `${(cur.x * 57.3).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${((cur.y + flip) * 57.3).toFixed(2)}deg`)
      el.style.setProperty('--tilt', (cur.y * 2).toFixed(3))

      const settling = Math.abs(vel.x) + Math.abs(vel.y) + Math.abs(flipVel) > 0.0005 || foil < 1
      const swaying = !still && now - lastInput > 1800
      if (visible && !document.hidden && (settling || swaying || now - lastInput < 1800)) raf = requestAnimationFrame(tick)
    }
    wake()

    ;(el as HTMLButtonElement & { __wake?: () => void }).__wake = wake

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerleave', onLeave)
      removeEventListener('deviceorientation', onTilt)
      document.removeEventListener('visibilitychange', onVis)
      scene?.dispose()
    }
  }, [faces])

  const toggle = async () => {
    // A drag that tilted the card is not a tap.
    if (dragged.current) { dragged.current = false; return }
    // iOS asks for motion permission only inside a user gesture.
    const D = (window as unknown as { DeviceOrientationEvent?: DOE }).DeviceOrientationEvent
    if (!askedGyro.current && D?.requestPermission) {
      askedGyro.current = true
      try { await D.requestPermission() } catch { /* drag still works */ }
    }
    flipRef.current = !flipRef.current
    setFlipped(flipRef.current)
    ;(wrap.current as (HTMLButtonElement & { __wake?: () => void }) | null)?.__wake?.()
  }

  return (
    <div className="holo">
      <button ref={wrap} type="button" className={`holo-stage is-${mode}`} onClick={toggle}
        aria-pressed={flipped} aria-label={`${label}. Ketuk untuk melihat sisi ${flipped ? 'depan' : 'belakang'}.`}>
        <span className="holo-shadow" aria-hidden="true" />
        <span className="holo-card" aria-hidden="true">
          <span className="holo-face holo-front"><span className="holo-paint" ref={frontHost} /><span className="holo-foil foil" /></span>
          <span className="holo-face holo-back"><span className="holo-paint" ref={backHost} /><span className="holo-foil foil" /></span>
        </span>
        <canvas ref={gl} className="holo-gl" aria-hidden="true" />
      </button>
    </div>
  )
}
