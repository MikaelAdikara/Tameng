import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { FlightLayer } from './components/Flight'
import { startTour, Tour } from './components/Tour'
import { Compass } from 'lucide-react'
import { parents, PARENT_ID } from './data/model'
import { useStore, type View } from './state/store'
import { ParentApp } from './views/ParentApp'
import { SapaView } from './views/SapaView'
import { KomdigiView } from './views/KomdigiView'
import { DataView } from './views/DataView'

const tabs: { id: View; label: string; short?: string; role: string; mobileOnly?: boolean }[] = [
  { id: 'ortu', label: 'Orang Tua', role: 'var(--ortu)', mobileOnly: true },
  { id: 'sapa', label: 'SAPA 129', role: 'var(--sapa)' },
  { id: 'komdigi', label: 'Kemkomdigi', role: 'var(--komdigi)' },
  { id: 'data', label: 'Tentang & Data', short: 'Tentang', role: 'var(--ink-2)' },
]

const DESKTOP = '(min-width: 1180px)'
const parent = parents.find((p) => p.id === PARENT_ID)!

function readHash(): View {
  const h = location.hash.replace('#', '') as View
  return tabs.some((t) => t.id === h) ? h : 'ortu'
}

export function App() {
  const { reports } = useStore()
  const [view, setView] = useState<View>(readHash)
  const [desktop, setDesktop] = useState(() => matchMedia(DESKTOP).matches)

  useEffect(() => {
    const mq = matchMedia(DESKTOP)
    const on = () => setDesktop(mq.matches)
    mq.addEventListener('change', on)
    const onHash = () => { setView(readHash()); scrollTo({ top: 0 }) }
    addEventListener('hashchange', onHash)
    return () => { mq.removeEventListener('change', on); removeEventListener('hashchange', onHash) }
  }, [])

  const open = useCallback((v: View) => {
    setView(v)
    history.replaceState(null, '', `#${v}`)
    scrollTo({ top: 0 })
  }, [])

  // On desktop the phone is always on screen, so the work area shows a government role.
  const work = view === 'ortu' ? 'sapa' : view
  const unseen = reports.filter((r) => r.unseen).length

  return (
    <MotionConfig reducedMotion="user">
    <div className="shell">
      <header className="topbar">
        <a className="wordmark" href="#ortu" onClick={(e) => { e.preventDefault(); open('ortu') }} aria-label="TAMENG, ke aplikasi orang tua">
          <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 4 6.5v8.2C4 22.3 9.2 28 16 30c6.8-2 12-7.7 12-15.3V6.5Z" fill="#f4f4f4"/><path d="m11.5 15.6 3.2 3.2 6-6.4" fill="none" stroke="#000" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span>
            <span className="wordmark-name">TAMENG</span>
            <span className="wordmark-sub">Tanggap Lindungi Generasi Muda</span>
          </span>
        </a>
        <nav className="roles" role="tablist" aria-label="Peran" data-tour="roles">
          {tabs.map((t) => {
            const selected = desktop ? work === t.id : view === t.id
            return (
              <button key={t.id} role="tab" aria-selected={selected} data-tab={t.id}
                className={`role-tab${t.mobileOnly ? ' is-ortu-only' : ''}`}
                style={{ ['--role' as string]: t.role }}
                onClick={() => open(t.id)}>
                {selected && <motion.span layoutId="role-pill" className="role-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                <span className="role-dot" aria-hidden="true" />
                {t.short ? <><span className="role-label-long">{t.label}</span><span className="role-label-short">{t.short}</span></> : t.label}
                {t.id === 'sapa' && unseen > 0 && <span className="count" aria-label={`${unseen} laporan baru`}>{unseen}</span>}
              </button>
            )
          })}
        </nav>
        <button className="btn btn-sm btn-ghost tour-btn" onClick={startTour} data-tour="tour-btn" aria-label="Panduan: ulangi tur">
          <Compass aria-hidden="true" /><span className="tour-btn-label">Panduan</span>
        </button>
        <span className="stamp" title="Konsep usulan. Semua data operasional adalah ilustrasi."><span className="role-label-long">Prototipe · </span>ilustrasi</span>
      </header>

      <main className="stage" data-view={view}>
        <div className="device-col" data-tour="phone">
          <div className="device-caption">
            <span className="lbl">Aplikasi orang tua</span>
            <span className="muted" style={{ fontSize: 13 }}>{parent.name} · {parent.province}</span>
          </div>
          <div className="phone">
            <div className="phone-screen">
              <div className="phone-status" aria-hidden="true"><span>16.06</span><span className="phone-island" /><span className="serial" style={{ fontSize: 11 }}>TAMENG</span></div>
              <ParentApp onOpenView={open} />
            </div>
          </div>
        </div>
        <div className="work">
          {/* On phones the government views mount only when opened, so "Baru" badges stay until seen. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={work}
              initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.16 } }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}>
              {(desktop || view !== 'ortu') && work === 'sapa' && <SapaView />}
              {work === 'komdigi' && <KomdigiView />}
              {work === 'data' && <DataView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <FlightLayer />
      <Tour open={open} />
    </div>
    </MotionConfig>
  )
}
