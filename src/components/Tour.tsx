import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import type { View } from '../state/store'
import './guide.css'

/**
 * Guided tour: dims the page and lights one section at a time, following the T-A-M-E-N-G
 * order across the three roles. Runs once on the first visit; the Panduan button replays it.
 */

const SEEN_KEY = 'tameng-tour-v1'
export const TOUR_EVENT = 'tameng:tour'
export const PARENT_HOME = 'tameng:parent-home'

type Step = {
  /** data-tour value of the section to light; none = centered card. */
  target?: string
  /** Role that must be on screen. On desktop the phone is always visible. */
  view?: View
  role?: 'ortu' | 'sapa' | 'komdigi' | 'data'
  /** Scroll the section to the top so what follows it is in view too. */
  top?: boolean
  letter?: string
  kicker: string
  title: string
  body: string
}

const STEPS: Step[] = [
  {
    kicker: 'Tur singkat · ±1 menit', title: 'Satu laporan, tiga peran',
    body: 'TAMENG menghubungkan orang tua, petugas SAPA 129 (KemenPPPA), dan Kemkomdigi lewat satu catatan yang sama. Tur ini mengikuti urutan T-A-M-E-N-G. Semua data operasional adalah ilustrasi; angka nyata ada di halaman Tentang & Data.',
  },
  {
    target: 'roles', kicker: 'Navigasi', title: 'Pindah peran di sini',
    body: 'Setiap tab adalah satu peran. Di layar lebar, aplikasi orang tua selalu tampil di kiri, jadi perubahan di ponsel langsung terlihat di dasbor pemerintah di kanan.',
  },
  {
    target: 'phone', view: 'ortu', role: 'ortu', kicker: 'Peran 1 · Orang tua', title: 'Aplikasi orang tua',
    body: 'Ibu Ayu memantau anaknya, Bilqis (9 tahun). Dari sini ia membuktikan usia anak, mengamankan gawai, dan melaporkan kejadian.',
  },
  {
    target: 'badge', view: 'ortu', role: 'ortu', letter: 'T', kicker: 'T · Tentukan Akses', title: 'Lencana Usia',
    body: 'Usia diverifikasi lewat IKD, lalu platform hanya menerima angka umur. Nama, NIK, dan tanggal lahir tidak dibagikan: "buktikan umurnya, bukan identitasnya". Karena Bilqis 9 tahun, platform berisiko tinggi menolaknya dan mengarahkan ke versi anak. Geser kartunya, ketuk untuk melihat sisi belakang.',
  },
  {
    target: 'devices', view: 'ortu', role: 'ortu', letter: 'A', kicker: 'A · Amankan Gawai', title: 'Gawai yang dipakai bersama',
    body: 'HP Bilqis ditandai kuning karena dipakai bersama orang dewasa dan Mode Anak belum aktif. Ini menjawab data BPS 2025: lebih banyak penduduk yang online (77,63%) daripada yang punya HP (70,75%), artinya banyak anak memakai gawai orang tua.',
  },
  {
    target: 'report-btn', view: 'ortu', role: 'ortu', letter: 'M', kicker: 'M · Masukkan Laporan', title: 'Lapor dalam tiga pilihan',
    body: 'Pilih gawai, jenis kejadian, dan platform, lalu kirim. Setiap laporan mendapat nomor LP yang bisa dilacak orang tua, SAPA 129, dan Kemkomdigi.',
  },
  {
    target: 'sapa-tally', view: 'sapa', role: 'sapa', kicker: 'Peran 2 · SAPA 129', title: 'Ringkasan hari ini',
    body: 'Petugas SAPA 129 melihat semua laporan hari ini. Keempat angka dihitung langsung dari antrean; arahkan kursor atau ketuk tanda (i) untuk melihat cara hitungnya.',
  },
  {
    target: 'sapa-queue', view: 'sapa', role: 'sapa', letter: 'E', kicker: 'E · Evaluasi Urgensi', title: 'Urgensi ditentukan jenis kejadian',
    body: 'Konten seksual, grooming, dan ajakan judi online otomatis berstatus Urgen dan diteruskan ke SAPA 129. Antrean diurutkan dari yang paling berbahaya dan belum ditangani.',
  },
  {
    target: 'sapa-trace', view: 'sapa', role: 'sapa', letter: 'N', kicker: 'N · Nyatakan Tindakan', title: 'Laporan yang ditelusuri',
    body: 'Warna oranye menandai satu laporan yang sedang diikuti di ketiga peran. Petugas meneruskannya ke platform atau menandai selesai, dan orang tua langsung melihat statusnya berubah.',
  },
  {
    target: 'komdigi-rapor', view: 'komdigi', role: 'komdigi', letter: 'G', kicker: 'G · Gaungkan Laporan', title: 'Rapor platform',
    body: 'Peran 3, Kemkomdigi: laporan keluarga digabung dengan skor kepatuhan PP TUNAS tiap platform. Platform berstatus Kritis bisa langsung ditegur atau diminta laporan kepatuhannya.',
  },
  {
    target: 'data-zones', view: 'data', role: 'data', top: true, kicker: 'Dasar data', title: 'Prioritas per wilayah',
    body: 'K-means 38 provinsi dari data BPS Susenas 2025 membagi Indonesia menjadi empat zona. Setiap zona menonjolkan langkah TAMENG yang paling dibutuhkan wilayahnya.',
  },
  {
    target: 'tour-btn', kicker: 'Selesai', title: 'Coba sendiri',
    body: 'Kirim laporan dari ponsel dan lihat laporannya terbang ke antrean SAPA 129. Tanda (i) di samping angka menjelaskan asal dan maknanya. Tur bisa diulang kapan saja lewat tombol Panduan ini.',
  },
]

const ROLE_HUE: Record<string, string> = { ortu: 'var(--ortu)', sapa: 'var(--sapa)', komdigi: 'var(--komdigi)', data: 'var(--ink-2)' }

/** Scroll only as much as needed: inside the phone's own scroller, else the page under the sticky top bar. */
function reveal(el: HTMLElement, toTop = false) {
  const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const sc = el.closest<HTMLElement>('.papp-scroll')
  if (sc && getComputedStyle(sc).overflowY !== 'visible' && sc.scrollHeight > sc.clientHeight + 1) {
    const r = el.getBoundingClientRect(), c = sc.getBoundingClientRect()
    if (r.top < c.top + 8 || r.bottom > c.bottom - 8) sc.scrollBy({ top: r.top - c.top - 16, behavior })
    return
  }
  const bar = document.querySelector('.topbar')?.getBoundingClientRect().height ?? 64
  const r = el.getBoundingClientRect()
  if (!toTop && r.top >= bar + 12 && r.bottom <= innerHeight - 12) return
  const room = innerHeight - bar
  const top = toTop || r.height > room * 0.7 ? r.top - bar - 16 : r.top - bar - (room - r.height) / 2
  scrollTo({ top: scrollY + top, behavior })
}

export function startTour() { dispatchEvent(new Event(TOUR_EVENT)) }

type Rect = { top: number; left: number; width: number; height: number }

export function Tour({ open }: { open: (v: View) => void }) {
  const [i, setI] = useState<number | null>(null)
  const [rect, setRect] = useState<Rect | null>(null)
  const [cardPos, setCardPos] = useState<{ top: number; left: number } | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const targetEl = useRef<HTMLElement | null>(null)

  const step = i == null ? null : STEPS[i]
  const close = useCallback(() => { setI(null); localStorage.setItem(SEEN_KEY, 'done') }, [])

  // First visit: start on its own. Later: only from the Panduan button.
  useEffect(() => {
    const on = () => setI(0)
    addEventListener(TOUR_EVENT, on)
    let t = 0
    if (!localStorage.getItem(SEEN_KEY)) t = window.setTimeout(on, 1100)
    return () => { removeEventListener(TOUR_EVENT, on); clearTimeout(t) }
  }, [])

  // Move to the step's role, then find, scroll to and follow its section.
  useEffect(() => {
    if (!step) { targetEl.current = null; setRect(null); return }
    let cancelled = false
    targetEl.current = null
    setRect(null)
    const needView = !!step.view && step.view !== location.hash.slice(1)
    if (step.view === 'ortu') dispatchEvent(new Event(PARENT_HOME))
    if (step.view && needView) open(step.view)
    if (!step.target) return
    const started = performance.now()
    const find = () => {
      if (cancelled) return
      const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`)
      if (el && el.getClientRects().length) {
        targetEl.current = el
        reveal(el, step.top)
        return
      }
      if (performance.now() - started < 2000) window.setTimeout(find, 80)
    }
    window.setTimeout(find, needView ? 480 : 40)
    return () => { cancelled = true }
  }, [step, open])

  // Follow the lit section while it scrolls or the layout moves.
  useEffect(() => {
    if (i == null) return
    let raf = 0
    const loop = () => {
      const el = targetEl.current
      if (el) {
        const r = el.getBoundingClientRect()
        const pad = 8
        const top = Math.max(6, r.top - pad), left = Math.max(6, r.left - pad)
        const bottom = Math.min(innerHeight - 6, r.bottom + pad), right = Math.min(innerWidth - 6, r.right + pad)
        const next = { top, left, width: Math.max(0, right - left), height: Math.max(0, bottom - top) }
        setRect((p) => (p && Math.abs(p.top - next.top) < 0.5 && Math.abs(p.left - next.left) < 0.5 && Math.abs(p.width - next.width) < 0.5 && Math.abs(p.height - next.height) < 0.5 ? p : next))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [i])

  // Place the card beside the lit section, or dock it on narrow screens.
  useLayoutEffect(() => {
    const c = card.current
    if (!c || i == null) return
    const w = c.offsetWidth, h = c.offsetHeight, gap = 14, m = 12
    if (!rect) { setCardPos({ top: (innerHeight - h) / 2, left: (innerWidth - w) / 2 }); return }
    if (innerWidth < 720) {
      const lower = rect.top + rect.height / 2 > innerHeight / 2
      setCardPos({ top: lower ? m + 56 : innerHeight - h - m, left: (innerWidth - w) / 2 })
      return
    }
    const clampX = (x: number) => Math.min(Math.max(m, x), innerWidth - w - m)
    const clampY = (y: number) => Math.min(Math.max(m, y), innerHeight - h - m)
    const spaceR = innerWidth - (rect.left + rect.width), spaceL = rect.left
    const spaceB = innerHeight - (rect.top + rect.height), spaceT = rect.top
    const narrow = rect.width < innerWidth * 0.4
    if (narrow && spaceR >= w + gap) setCardPos({ top: clampY(rect.top), left: rect.left + rect.width + gap })
    else if (spaceB >= h + gap) setCardPos({ top: rect.top + rect.height + gap, left: clampX(rect.left) })
    else if (spaceR >= w + gap) setCardPos({ top: clampY(rect.top), left: rect.left + rect.width + gap })
    else if (spaceT >= h + gap) setCardPos({ top: rect.top - h - gap, left: clampX(rect.left) })
    else if (spaceL >= w + gap) setCardPos({ top: clampY(rect.top), left: rect.left - w - gap })
    else setCardPos({ top: innerHeight - h - m, left: clampX(rect.left + rect.width / 2 - w / 2) })
  }, [rect, i])

  // Keyboard: arrows step, Escape leaves. Focus goes to the card for screen readers.
  useEffect(() => {
    if (i == null) return
    card.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') setI((n) => (n == null ? n : n < STEPS.length - 1 ? n + 1 : (close(), null)))
      else if (e.key === 'ArrowLeft') setI((n) => (n ? n - 1 : n))
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [i, close])

  const last = i === STEPS.length - 1
  const hue = step?.role ? ROLE_HUE[step.role] : 'var(--ink)'

  return (
    <AnimatePresence>
      {step && (
        <motion.div key="tour" className="tour" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }}>
          <div className="tour-catch" onClick={(e) => e.stopPropagation()} />
          {rect
            ? <div className="tour-spot" style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }} />
            : <div className="tour-dim" />}
          <div ref={card} className="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body"
            tabIndex={-1} style={cardPos ? { top: cardPos.top, left: cardPos.left } : { visibility: 'hidden' }}>
            <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}>
              <div className="tour-top">
                <span className="tour-kicker" style={{ ['--hue' as string]: hue }}>
                  {step.letter ? <span className="tour-letter">{step.letter}</span> : <span className="tour-dot" />}
                  {step.kicker}
                </span>
                <button className="tour-x" onClick={close} aria-label="Tutup tur"><X aria-hidden="true" /></button>
              </div>
              <h2 id="tour-title" className="tour-title">{step.title}</h2>
              <p id="tour-body" className="tour-body">{step.body}</p>
              <div className="tour-foot">
                <span className="tour-count" aria-live="polite">{i! + 1} dari {STEPS.length}</span>
                <div className="tour-btns">
                  {i === 0
                    ? <button className="btn btn-sm btn-ghost" onClick={close}>Lewati</button>
                    : <button className="btn btn-sm" onClick={() => setI(i! - 1)}><ArrowLeft aria-hidden="true" />Kembali</button>}
                  <button className="btn btn-sm btn-primary" onClick={() => (last ? close() : setI(i! + 1))}>
                    {i === 0 ? 'Mulai tur' : last ? 'Selesai' : 'Lanjut'}{!last && <ArrowRight aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <div className="tour-progress" aria-hidden="true">
                {STEPS.map((_, n) => <span key={n} className={n <= i! ? 'is-on' : ''} />)}
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
