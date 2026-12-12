import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, ChevronDown, Search, Send } from 'lucide-react'
import {
  childById, children, clock, shortCategory, STATUS_ORDER, URGENCY_ORDER, type Report, type Status, type Urgency,
} from '../data/model'
import { useStore } from '../state/store'
import { RecordCard } from '../components/RecordCard'
import { Roll, Step, StatusLabel, TraceTag, UrgencyTag } from '../components/ui'
import { LANDED } from '../components/Flight'
import { InfoTip } from '../components/InfoTip'
import './dash.css'

type SortKey = 'priority' | 'time' | 'status'
type Dir = 'asc' | 'desc'

const PAGE = 20

/** Default queue order: most dangerous and least handled first, then newest. */
function priority(a: Report, b: Report) {
  return URGENCY_ORDER.indexOf(a.urgency) - URGENCY_ORDER.indexOf(b.urgency)
    || STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
    || b.time.localeCompare(a.time)
}

export function SapaView() {
  const { reports, trace, traceId, setTrace, dispatch } = useStore()
  const [urgency, setUrgency] = useState<'all' | Urgency>('all')
  const [status, setStatus] = useState<'all' | Status>('all')
  const [child, setChild] = useState('all')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: Dir }>({ key: 'priority', dir: 'asc' })
  const [limit, setLimit] = useState(PAGE)
  const [flash, setFlash] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [landed, setLanded] = useState(0)
  const traceRef = useRef<HTMLDivElement>(null)

  const done = reports.filter((r) => r.status === 'Selesai').length
  const urgentOpen = reports.filter((r) => r.urgency === 'Urgen' && r.status !== 'Selesai').length
  const reviewing = reports.filter((r) => r.status === 'Ditinjau platform').length
  const urgentAll = reports.filter((r) => r.urgency === 'Urgen').length
  const bySource = (s: string) => reports.filter((r) => r.source === s).length

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = reports.filter((r) =>
      (urgency === 'all' || r.urgency === urgency)
      && (status === 'all' || r.status === status)
      && (child === 'all' || r.childId === child)
      && (!needle || r.id.toLowerCase().includes(needle) || r.category.toLowerCase().includes(needle) || (childById(r.childId)?.nickname.toLowerCase().includes(needle) ?? false)))
    const cmp = sort.key === 'priority' ? priority
      : sort.key === 'time' ? (a: Report, b: Report) => a.time.localeCompare(b.time)
      : (a: Report, b: Report) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || priority(a, b)
    const sorted = list.slice().sort(cmp)
    const ordered = sort.dir === 'desc' ? sorted.reverse() : sorted
    // The traced report is pinned to the top of the queue so it never hides on page 3.
    const i = ordered.findIndex((r) => r.id === traceId)
    if (i > 0) ordered.unshift(...ordered.splice(i, 1))
    return ordered
  }, [reports, urgency, status, child, q, sort, traceId])

  // When the trace changes (from any role), stamp the record and flash its row.
  useEffect(() => { setFlash((f) => f + 1) }, [traceId])
  useEffect(() => { if (trace?.unseen) dispatch({ type: 'seen', id: trace.id }) }, [trace, dispatch])
  // The report flight from the phone lands here: pulse the strip once it arrives.
  useEffect(() => {
    let t = 0
    const on = () => { setLanded((n) => n + 1); clearTimeout(t); t = window.setTimeout(() => setLanded(0), 950) }
    addEventListener(LANDED, on)
    return () => { removeEventListener(LANDED, on); clearTimeout(t) }
  }, [])

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'time' ? 'desc' : 'asc' }))
  const ariaSort = (key: SortKey) => (sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none')
  const SortIcon = ({ k }: { k: SortKey }) => (sort.key !== k ? <ArrowUpDown aria-hidden="true" /> : sort.dir === 'asc' ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />)

  const open = (id: string) => {
    setTrace(id)
    traceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const filtered = urgency !== 'all' || status !== 'all' || child !== 'all' || q.trim() !== ''

  return (
    <div className="dash" style={{ ['--role' as string]: 'var(--sapa)' }}>
      <header className="view-head">
        <div>
          <h1>Pusat Pelaporan SAPA 129</h1>
          <p>Semua laporan hari ini, diurutkan dari yang paling berbahaya dan belum ditangani. Kategori urgen masuk otomatis dari aplikasi orang tua.</p>
        </div>
      </header>

      <div className="tally" data-tour="sapa-tally">
        <div><span className="lbl"><span>Laporan masuk<InfoTip label="Laporan masuk" rows={[
          ['Apa ini', 'Semua laporan hari ini (11 Desember 2026) di antrean SAPA 129.'],
          ['Cara hitung', <>{reports.length} = {bySource('Aplikasi')} dari aplikasi orang tua + {bySource('SAPA 129')} lewat telepon SAPA 129 + {bySource('Deteksi otomatis')} deteksi otomatis.</>],
          ['Satuan', 'Laporan, bukan anak. Satu anak bisa punya beberapa laporan.'],
          ['Sumber', 'Data ilustrasi prototipe (sheet Laporan), bertambah saat laporan baru dikirim.'],
        ]} /></span></span><b><Roll value={reports.length} /></b><small>11 Desember 2026</small></div>
        <div><span className="lbl"><span>Urgen belum selesai<InfoTip label="Urgen belum selesai" rows={[
          ['Apa ini', 'Laporan berurgensi Urgen yang statusnya belum Selesai: beban kerja paling mendesak bagi petugas.'],
          ['Cara hitung', <>{urgentOpen} = {urgentAll} laporan Urgen − {urgentAll - urgentOpen} yang sudah selesai.</>],
          ['Kapan Urgen', 'Konten eksplisit/seksual, grooming (orang asing meminta foto), atau ajakan judi online. Ketiganya diteruskan otomatis ke SAPA 129.'],
          ['Sumber', 'Aturan sheet Kategori; data ilustrasi.'],
        ]} /></span></span><b className="t-urgent"><Roll value={urgentOpen} /></b><small>diteruskan ke SAPA 129</small></div>
        <div><span className="lbl"><span>Ditinjau platform<InfoTip label="Ditinjau platform" rows={[
          ['Apa ini', 'Laporan yang sudah diteruskan petugas ke platform dan menunggu tindakannya, misalnya menurunkan konten atau membatasi akun.'],
          ['Cara hitung', <>Jumlah laporan berstatus Ditinjau platform: {reviewing}.</>],
          ['Artinya', 'Bila angka ini menumpuk di satu platform, Kemkomdigi bisa menindaklanjutinya di rapor platform.'],
        ]} /></span></span><b><Roll value={reviewing} /></b><small>menunggu tindakan platform</small></div>
        <div><span className="lbl"><span>Selesai<InfoTip label="Selesai" rows={[
          ['Apa ini', 'Laporan yang sudah ditutup petugas. Orang tua mendapat pemberitahuan di aplikasi.'],
          ['Cara hitung', <>{done} dari {reports.length} laporan ({Math.round((done / Math.max(1, reports.length)) * 100)}%) berstatus Selesai.</>],
        ]} /></span></span><b><Roll value={done} /></b><small>orang tua sudah diberi tahu</small></div>
      </div>

      {trace && (
        <section className={`tracebox${landed ? ' is-landed' : ''}`} ref={traceRef} aria-labelledby="trace-title" data-tour="sapa-trace">
          <div key={`${trace.id}-${flash}`} className="tracestrip stamp-in">
            <div className="tracestrip-id">
              <h2 id="trace-title" className="lbl"><Step letter="E" title="Evaluasi Urgensi" />Ditelusuri</h2>
              <span className="serial">{trace.id}</span>
            </div>
            <div className="tracestrip-main">
              <p className="tracestrip-title">{trace.category}</p>
              <p className="tracestrip-sub">
                {childById(trace.childId)?.nickname}, {childById(trace.childId)?.age} th · {trace.platform} · {clock(trace.time)}
              </p>
            </div>
            <div className="tracestrip-state">
              <UrgencyTag urgency={trace.urgency} />
              <StatusLabel status={trace.status} />
            </div>
            <div className="tracestrip-actions" role="group" aria-label="Tindakan petugas">
              <Step letter="N" title="Nyatakan Tindakan" />
              {trace.status === 'Dilaporkan' && (
                <button className="btn btn-sm btn-primary" style={{ ['--accent' as string]: 'var(--sapa)' }}
                  onClick={() => dispatch({ type: 'status', id: trace.id, status: 'Ditinjau platform', who: 'SAPA 129' })}>
                  <Send aria-hidden="true" />Teruskan ke {trace.platform}
                </button>
              )}
              {trace.status !== 'Selesai' && (
                <button className="btn btn-sm" onClick={() => dispatch({ type: 'status', id: trace.id, status: 'Selesai', who: 'SAPA 129' })}>
                  <CheckCircle2 aria-hidden="true" />Tandai selesai
                </button>
              )}
              {trace.status === 'Selesai' && (
                <button className="btn btn-sm" onClick={() => dispatch({ type: 'status', id: trace.id, status: 'Dilaporkan', who: 'SAPA 129' })}>Buka kembali</button>
              )}
              <button className="btn btn-sm btn-ghost tracestrip-toggle" aria-expanded={expanded} aria-controls="trace-record"
                onClick={() => setExpanded((e) => !e)}>
                {expanded ? 'Tutup berkas' : 'Buka berkas'}<ChevronDown aria-hidden="true" />
              </button>
            </div>
          </div>
          {expanded && <div id="trace-record" className="tracebox-record"><RecordCard report={trace} traced /></div>}
        </section>
      )}

      <section aria-labelledby="queue-title">
        <div className="section-head">
          <div>
            <h2 id="queue-title"><Step letter="M" title="Masukkan Laporan" />Antrean laporan<InfoTip label="Cara antrean diurutkan" rows={[
              ['Urutan bawaan', 'Urgensi dulu (Urgen, Waspada, Rendah), lalu status (yang belum ditangani di atas), lalu waktu terbaru.'],
              ['Urgensi', 'Ditentukan jenis kejadian. Urgen: konten seksual, grooming, judi online. Waspada: perundungan, nomor asing, penipuan, konten kekerasan. Rendah: konten tidak sesuai usia lainnya.'],
              ['Disematkan', 'Laporan yang ditelusuri (oranye) selalu berada di baris pertama.'],
            ]} /></h2>
            <p>{rows.length} dari {reports.length} laporan{filtered ? ' sesuai saringan' : ''}. Pilih baris untuk menelusurinya di ketiga peran.</p>
          </div>
        </div>

        <div className="filters" role="group" aria-label="Saring antrean" data-tour="sapa-queue">
          <div className="seg-d" role="radiogroup" aria-label="Urgensi">
            {(['all', ...URGENCY_ORDER] as const).map((u) => (
              <button key={u} role="radio" aria-checked={urgency === u} onClick={() => { setUrgency(u); setLimit(PAGE) }}>
                {u === 'all' ? 'Semua' : u}
                <span className="seg-n">{u === 'all' ? reports.length : reports.filter((r) => r.urgency === u).length}</span>
              </button>
            ))}
          </div>
          <label className="select">
            <span className="sr-only">Status</span>
            <select value={status} onChange={(e) => { setStatus(e.target.value as Status | 'all'); setLimit(PAGE) }}>
              <option value="all">Semua status</option>
              {STATUS_ORDER.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="select">
            <span className="sr-only">Anak</span>
            <select value={child} onChange={(e) => { setChild(e.target.value); setLimit(PAGE) }}>
              <option value="all">Semua anak</option>
              {children.map((c) => <option key={c.id} value={c.id}>{c.nickname}, {c.age} th</option>)}
            </select>
          </label>
          <label className="search">
            <Search aria-hidden="true" />
            <span className="sr-only">Cari</span>
            <input type="search" placeholder="Cari nomor, anak, kejadian" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} />
          </label>
        </div>

        <div className="table-wrap">
          <table className="data queue">
            <thead>
              <tr>
                <th><span>No.</span></th>
                <th aria-sort={ariaSort('time')}><button onClick={() => toggleSort('time')}>Waktu<SortIcon k="time" /></button></th>
                <th><span>Anak</span></th>
                <th><span>Kejadian</span></th>
                <th className="hide-sm"><span>Platform</span></th>
                <th className="hide-sm"><span>Sumber</span></th>
                <th aria-sort={ariaSort('priority')}><button onClick={() => toggleSort('priority')}>Urgensi<SortIcon k="priority" /></button></th>
                <th aria-sort={ariaSort('status')}><button onClick={() => toggleSort('status')}>Status<SortIcon k="status" /></button></th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, limit).map((r) => {
                const c = childById(r.childId)
                const isTrace = r.id === traceId
                return (
                  <tr key={isTrace ? `${r.id}-${flash}` : r.id}
                    className={`clickable${isTrace ? ' is-trace flash' : ''}`}
                    onClick={() => open(r.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(r.id) } }}
                    tabIndex={0}
                    aria-label={`Telusuri ${r.id}`}>
                    <td className="c-id"><span className="serial">{r.id}</span>{r.unseen && <span className="tag tag-new row-new">Baru</span>}</td>
                    <td className="c-time serial muted">{clock(r.time)}</td>
                    <td className="c-child">{c?.nickname} <span className="muted">{c?.age} th</span></td>
                    <td className="c-cat">{shortCategory[r.category] ?? r.category}</td>
                    <td className="hide-sm">{r.platform.replace('Platform ', '')}</td>
                    <td className="hide-sm muted">{r.source}</td>
                    <td className="c-urg"><UrgencyTag urgency={r.urgency} /></td>
                    <td className="c-status"><span className="status-cell"><StatusLabel status={r.status} />{isTrace && <TraceTag />}</span></td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="empty">
                  Tidak ada laporan yang cocok. <button className="linkbtn" onClick={() => { setUrgency('all'); setStatus('all'); setChild('all'); setQ('') }}>Hapus saringan</button>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        {rows.length > limit && (
          <button className="btn btn-block more" onClick={() => setLimit((l) => l + 40)}>Tampilkan {Math.min(40, rows.length - limit)} laporan lagi</button>
        )}
      </section>
    </div>
  )
}
