import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle, BadgeCheck, ChevronLeft, ChevronRight, FileWarning, History, Home, Lock, LockOpen, PhoneCall,
  Plus, Send, ShieldAlert, Smartphone, Tablet, X,
} from 'lucide-react'
import {
  accessRule, categories, childById, children, clock, evaluateUrgency, formatMinutes, parentGuidance, parents,
  PARENT_ID, platformBase, type Report,
} from '../data/model'
import { useStore, type View } from '../state/store'
import { RecordCard } from '../components/RecordCard'
import { Step, StatusLabel, TraceTag, UrgencyTag } from '../components/ui'
import { HoloCredential } from '../components/holo/HoloCredential'
import { launchFlight } from '../components/Flight'
import { PARENT_HOME } from '../components/Tour'
import { InfoTip } from '../components/InfoTip'
import './parent.css'

type Screen = { name: 'home' } | { name: 'reports' } | { name: 'detail'; id: string } | { name: 'new' } | { name: 'done'; id: string }

const parent = parents.find((p) => p.id === PARENT_ID)!
const kids = children.filter((c) => c.parentId === PARENT_ID)

export function ParentApp({ onOpenView }: { onOpenView: (v: View) => void }) {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [sheet, setSheet] = useState<null | 'sapa' | { endChildMode: string }>(null)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => { scroller.current?.scrollTo({ top: 0 }) }, [screen])
  // The guided tour points at the home screen, so it brings the app back there.
  useEffect(() => {
    const on = () => { setScreen({ name: 'home' }); setSheet(null) }
    addEventListener(PARENT_HOME, on)
    return () => removeEventListener(PARENT_HOME, on)
  }, [])

  const go = (s: Screen) => setScreen(s)
  const tab = screen.name === 'home' ? 'home' : screen.name === 'new' || screen.name === 'done' ? 'new' : 'reports'

  return (
    <div className="papp">
      <div className="papp-scroll" ref={scroller}>
        {screen.name === 'home' && <HomeScreen go={go} openSapa={() => setSheet('sapa')} askEnd={(id) => setSheet({ endChildMode: id })} />}
        {screen.name === 'reports' && <ReportsScreen go={go} />}
        {screen.name === 'detail' && <DetailScreen id={screen.id} go={go} openSapa={() => setSheet('sapa')} onOpenView={onOpenView} />}
        {screen.name === 'new' && <NewReportScreen go={go} />}
        {screen.name === 'done' && <DoneScreen id={screen.id} go={go} onOpenView={onOpenView} />}
      </div>

      <nav className="papp-nav" aria-label="Navigasi aplikasi orang tua">
        <button aria-current={tab === 'home' ? 'page' : undefined} onClick={() => go({ name: 'home' })}><Home aria-hidden="true" />Beranda</button>
        <button className="papp-nav-report" data-tour="report-btn" aria-current={tab === 'new' ? 'page' : undefined} onClick={() => go({ name: 'new' })}><Plus aria-hidden="true" />Laporkan</button>
        <button aria-current={tab === 'reports' ? 'page' : undefined} onClick={() => go({ name: 'reports' })}><History aria-hidden="true" />Riwayat</button>
      </nav>

      {sheet && (
        <div className="sheet-scrim" onClick={() => setSheet(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onClick={(e) => e.stopPropagation()}>
            {sheet === 'sapa' ? <SapaSheet close={() => setSheet(null)} /> : <EndChildModeSheet deviceId={sheet.endChildMode} close={() => setSheet(null)} />}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Home ──────────────────────────────────────────────── */

function HomeScreen({ go, openSapa, askEnd }: { go: (s: Screen) => void; openSapa: () => void; askEnd: (deviceId: string) => void }) {
  const { devices, reports, traceId, dispatch } = useStore()
  const kid = kids[0]
  const myDevices = devices.filter((d) => kids.some((k) => k.id === d.childId))
  const mine = reports.filter((r) => r.childId === kid.id).sort((a, b) => b.time.localeCompare(a.time))
  const rule = accessRule(kid.age)
  const badgeData = useMemo(() => ({ age: kid.age, serial: `LU-${kid.id.replace('-', '')}`, verifiedOn: '11.12.2026' }), [kid.age, kid.id])

  return (
    <div className="pscreen">
      <header className="phello">
        <h1><span className="muted">Halo, </span>{parent.name}</h1>
        <span className="pchip"><BadgeCheck aria-hidden="true" />Terverifikasi IKD</span>
      </header>

      {/* T · Tentukan Akses: the platform receives age, never identity. */}
      <section className="badge" aria-labelledby="badge-title" data-tour="badge">
        <div className="badge-top">
          <h2 id="badge-title"><Step letter="T" title="Tentukan Akses" />Lencana Usia {kid.nickname}</h2>
          <span className="serial badge-serial">LU-{kid.id.replace('-', '')}</span>
        </div>
        <HoloCredential data={badgeData} label={`Lencana Usia ${kid.nickname}: usia terverifikasi ${kid.age} tahun; nama, NIK, dan tanggal lahir tidak dibagikan ke platform`} />
        <p className="badge-rule"><ShieldAlert aria-hidden="true" /><span><b>Platform berisiko tinggi:</b> {rule.high}.
          <InfoTip label="Aturan akses menurut usia" rows={[
            ['Apa ini', 'Keputusan otomatis saat anak membuka platform berisiko tinggi. Yang dipakai hanya usia terverifikasi.'],
            ['Aturannya', <>Di bawah 13 th: ditolak, diarahkan ke versi anak · 13–15 th: ditolak atau dinonaktifkan · 16–17 th: boleh dengan izin orang tua dan pengaturan aman · 18 th ke atas: boleh.</>],
            ['Sumber', 'Aturan usulan TAMENG yang mengacu pada PP 17/2025 (PP TUNAS).'],
            ['Artinya', `Bilqis ${kid.age} tahun, jadi ia diarahkan ke versi anak tanpa platform tahu nama atau NIK-nya.`],
          ]} /></span></p>
        <p className="badge-hint">Geser atau miringkan kartu. Ketuk untuk melihat sisi belakang.</p>
      </section>

      {/* A · Amankan Gawai */}
      <section aria-labelledby="dev-title" data-tour="devices">
        <div className="phead">
          <h2 id="dev-title"><Step letter="A" title="Amankan Gawai" />{myDevices.length} perangkat terhubung
            <InfoTip label="Kenapa gawai bersama ditandai" rows={[
              ['Aturan', 'Gawai ditandai kuning bila dipakai bersama orang dewasa dan Mode Anak belum aktif.'],
              ['Data', <>Nasional 2025: <b>77,63%</b> penduduk 5+ mengakses internet dalam 3 bulan terakhir, tetapi hanya <b>70,75%</b> yang memiliki atau menguasai HP. Selisihnya <b>6,88 poin</b>; tertinggi di Lampung (11,92 poin).</>],
              ['Sumber', 'BPS, Susenas 2025, olahan tim.'],
              ['Artinya', 'Selisih ini proksi, bukan ukuran langsung: banyak orang online memakai gawai milik orang lain, termasuk anak yang memakai HP orang tua.'],
            ]} /></h2>
        </div>
        <div className="devices">
          {myDevices.map((d) => {
            const count = reports.filter((r) => r.deviceId === d.id).length
            const risky = d.shared && !d.childMode
            const Icon = d.kind === 'Tablet' ? Tablet : Smartphone
            return (
              <article key={d.id} className={`device${risky ? ' is-risky' : ''}`}>
                <Icon className="device-icon" aria-hidden="true" />
                <div className="device-info">
                  <h3>{d.name} <span className="device-meta">{formatMinutes(d.screenMinutes)} · {count} laporan</span></h3>
                  <p className={`device-mode${d.childMode ? ' on' : ''}`}>
                    {d.childMode ? <Lock aria-hidden="true" /> : <LockOpen aria-hidden="true" />}
                    {d.childMode ? 'Mode Anak aktif' : 'Mode Anak mati'}
                  </p>
                  {risky && <p className="device-warn"><AlertTriangle aria-hidden="true" />Gawai bersama tanpa Mode Anak</p>}
                </div>
                {d.childMode
                  ? <button className="btn btn-sm" onClick={() => askEnd(d.id)}>Akhiri</button>
                  : <button className="btn btn-sm btn-primary" style={{ ['--accent' as string]: 'var(--ortu)' }} onClick={() => dispatch({ type: 'childMode', deviceId: d.id, on: true })}>Aktifkan</button>}
              </article>
            )
          })}
        </div>
      </section>

      {/* M · Masukkan Laporan + E · Evaluasi Urgensi */}
      <section aria-labelledby="recent-title">
        <div className="phead">
          <h2 id="recent-title"><Step letter="M" title="Masukkan Laporan" />Laporan terkini</h2>
          <button className="linkbtn" onClick={() => go({ name: 'reports' })}>Semua ({mine.length})</button>
        </div>
        <ul className="plist">
          {mine.slice(0, 3).map((r) => <ReportRow key={r.id} r={r} traced={r.id === traceId} onOpen={() => go({ name: 'detail', id: r.id })} />)}
        </ul>
      </section>

      <section className="hotline" aria-labelledby="hotline-title">
        <div>
          <h2 id="hotline-title">Hotline resmi SAPA 129</h2>
          <p>Laporkan bahaya digital pada anak.</p>
          <p className="serial hotline-num">129 · 08111-129-129</p>
        </div>
        <button className="btn btn-primary" style={{ ['--accent' as string]: 'var(--sapa)' }} onClick={openSapa}><PhoneCall aria-hidden="true" />Hubungi</button>
      </section>
    </div>
  )
}

function ReportRow({ r, traced, onOpen }: { r: Report; traced: boolean; onOpen: () => void }) {
  const { devices } = useStore()
  const device = devices.find((d) => d.id === r.deviceId)
  return (
    <li>
      <button className={`prow${traced ? ' is-trace' : ''}`} onClick={onOpen}>
        <span className="prow-main">
          <span className="prow-title">{r.category}</span>
          <span className="prow-sub">{device?.name} · {clock(r.time)} · <StatusLabel status={r.status} /></span>
        </span>
        <span className="prow-side">
          <UrgencyTag urgency={r.urgency} />
          {traced && <TraceTag />}
        </span>
        <ChevronRight className="prow-chev" aria-hidden="true" />
      </button>
    </li>
  )
}

/* ── Reports list ──────────────────────────────────────── */

function ReportsScreen({ go }: { go: (s: Screen) => void }) {
  const { reports, devices, traceId } = useStore()
  const kid = kids[0]
  const myDevices = devices.filter((d) => d.childId === kid.id)
  const [device, setDevice] = useState<string>('all')
  const list = useMemo(
    () => reports.filter((r) => r.childId === kid.id && (device === 'all' || r.deviceId === device)).sort((a, b) => b.time.localeCompare(a.time)),
    [reports, device, kid.id],
  )
  return (
    <div className="pscreen">
      <header className="pbar"><h1>Riwayat laporan {kid.nickname}</h1></header>
      <div className="seg" role="radiogroup" aria-label="Saring menurut gawai">
        <button role="radio" aria-checked={device === 'all'} onClick={() => setDevice('all')}>Semua</button>
        {myDevices.map((d) => <button key={d.id} role="radio" aria-checked={device === d.id} onClick={() => setDevice(d.id)}>{d.name}</button>)}
      </div>
      <p className="muted pcount">{list.length} laporan hari ini</p>
      <ul className="plist">
        {list.map((r) => <ReportRow key={r.id} r={r} traced={r.id === traceId} onOpen={() => go({ name: 'detail', id: r.id })} />)}
      </ul>
    </div>
  )
}

/* ── Detail ────────────────────────────────────────────── */

function DetailScreen({ id, go, openSapa, onOpenView }: { id: string; go: (s: Screen) => void; openSapa: () => void; onOpenView: (v: View) => void }) {
  const { reports, traceId, dispatch, setTrace } = useStore()
  const r = reports.find((x) => x.id === id)
  if (!r) return null
  const traced = r.id === traceId
  const forwarded = evaluateUrgency(r.category).forwardToSapa
  return (
    <div className="pscreen">
      <header className="pbar">
        <button className="backbtn" onClick={() => go({ name: 'reports' })} aria-label="Kembali ke riwayat"><ChevronLeft aria-hidden="true" /></button>
        <h1>Detail laporan</h1>
      </header>
      <RecordCard report={r} compact traced={traced} />
      <p className="pnote">
        <Step letter="E" title="Evaluasi Urgensi" />
        {forwarded ? 'Kategori ini otomatis diteruskan ke SAPA 129.' : 'Kategori ini ditangani platform; SAPA 129 tetap bisa dihubungi.'}
      </p>

      <section aria-labelledby="todo-title" className="todo">
        <h2 id="todo-title"><Step letter="N" title="Nyatakan Tindakan" />Yang bisa Ibu lakukan sekarang</h2>
        <ol>{(parentGuidance[r.category] ?? []).map((g) => <li key={g}>{g}</li>)}</ol>
      </section>

      <div className="pactions">
        {!r.evidence && <button className="btn btn-block" onClick={() => dispatch({ type: 'evidence', id: r.id })}><FileWarning aria-hidden="true" />Simpan bukti</button>}
        <button className="btn btn-block btn-primary" style={{ ['--accent' as string]: 'var(--sapa)' }} onClick={openSapa}><PhoneCall aria-hidden="true" />Hubungi SAPA 129</button>
        <button className="btn btn-block" onClick={() => { setTrace(r.id); onOpenView('sapa') }}>
          {traced ? 'Lihat di dasbor SAPA 129' : 'Telusuri laporan ini di dasbor'}
        </button>
      </div>
    </div>
  )
}

/* ── New report ────────────────────────────────────────── */

function NewReportScreen({ go }: { go: (s: Screen) => void }) {
  const { devices, dispatch, reports } = useStore()
  const kid = kids[0]
  const myDevices = devices.filter((d) => d.childId === kid.id)
  const [deviceId, setDeviceId] = useState('')
  const [category, setCategory] = useState('')
  const [platform, setPlatform] = useState(platformBase[0].name)
  const [evidence, setEvidence] = useState(true)
  const [tried, setTried] = useState(false)
  const verdict = category ? evaluateUrgency(category) : null
  const submitRef = useRef<HTMLButtonElement>(null)

  const submit = () => {
    setTried(true)
    if (!deviceId || !category) return
    // The store assigns one past the highest serial; compute it here to open the new record.
    const max = reports.reduce((n, r) => Math.max(n, Number(r.id.slice(3))), 0)
    const id = `LP-${String(max + 1).padStart(4, '0')}`
    const from = submitRef.current?.getBoundingClientRect()
    dispatch({ type: 'submit', report: { childId: kid.id, deviceId, source: 'Aplikasi', platform, category, evidence } })
    if (from) launchFlight({ id, label: category, urgent: evaluateUrgency(category).urgency === 'Urgen', from })
    go({ name: 'done', id })
  }

  return (
    <div className="pscreen">
      <header className="pbar"><h1><Step letter="M" title="Masukkan Laporan" />Laporkan kejadian</h1></header>

      <fieldset className="pfield">
        <legend>Di gawai mana?</legend>
        <div className="choice-row">
          {myDevices.map((d) => (
            <label key={d.id} className="choice">
              <input type="radio" name="device" value={d.id} checked={deviceId === d.id} onChange={() => setDeviceId(d.id)} />
              <span>{d.kind === 'Tablet' ? <Tablet aria-hidden="true" /> : <Smartphone aria-hidden="true" />}{d.name}</span>
            </label>
          ))}
        </div>
        {tried && !deviceId && <p className="perror" role="alert">Pilih gawai tempat kejadian terjadi.</p>}
      </fieldset>

      <fieldset className="pfield">
        <legend>Apa yang terjadi?</legend>
        <div className="choice-list">
          {categories.map((c) => (
            <label key={c.name} className="choice choice-wide">
              <input type="radio" name="category" value={c.name} checked={category === c.name} onChange={() => setCategory(c.name)} />
              <span><span className="choice-text">{c.name}</span><UrgencyTag urgency={c.urgency} /></span>
            </label>
          ))}
        </div>
        {tried && !category && <p className="perror" role="alert">Pilih jenis kejadian agar urgensinya bisa dinilai.</p>}
      </fieldset>

      <fieldset className="pfield">
        <legend>Di platform apa?</legend>
        <div className="seg" role="radiogroup" aria-label="Platform">
          {platformBase.map((p) => <button key={p.name} type="button" role="radio" aria-checked={platform === p.name} onClick={() => setPlatform(p.name)}>{p.name}</button>)}
        </div>
      </fieldset>

      <label className="pcheck">
        <input type="checkbox" checked={evidence} onChange={(e) => setEvidence(e.target.checked)} />
        <span>Tautan dan tangkapan layar teks sudah disimpan sebagai bukti</span>
      </label>

      <div className={`verdict${verdict ? ` is-${verdict.urgency.toLowerCase()}` : ''}`} aria-live="polite">
        <Step letter="E" title="Evaluasi Urgensi" />
        {verdict
          ? <span><b>Urgensi: {verdict.urgency}.</b> {verdict.forwardToSapa ? 'Laporan langsung diteruskan ke SAPA 129.' : 'Laporan diteruskan ke platform untuk ditinjau.'}</span>
          : <span>Urgensi dinilai otomatis dari jenis kejadian.</span>}
      </div>

      <button ref={submitRef} className="btn btn-block btn-primary psubmit" style={{ ['--accent' as string]: 'var(--ortu)' }} onClick={submit}>
        <Send aria-hidden="true" />Kirim laporan
      </button>
    </div>
  )
}

function DoneScreen({ id, go, onOpenView }: { id: string; go: (s: Screen) => void; onOpenView: (v: View) => void }) {
  const { reports } = useStore()
  const r = reports.find((x) => x.id === id)
  if (!r) return null
  const child = childById(r.childId)
  return (
    <div className="pscreen">
      <header className="pbar"><h1>Laporan terkirim</h1></header>
      <div className="stamp-in"><RecordCard report={r} compact traced /></div>
      <p className="pnote">
        Nomor <span className="serial">{r.id}</span> bisa dilacak. Ibu akan diberi tahu setiap kali statusnya berubah
        {child ? `, dan laporan tetap terhubung ke profil ${child.nickname}` : ''}.
      </p>
      <div className="pactions">
        <button className="btn btn-block btn-primary" style={{ ['--accent' as string]: 'var(--sapa)' }} onClick={() => onOpenView('sapa')}>Lihat di dasbor SAPA 129</button>
        <button className="btn btn-block" onClick={() => go({ name: 'home' })}>Kembali ke beranda</button>
      </div>
    </div>
  )
}

/* ── Sheets ────────────────────────────────────────────── */

function SapaSheet({ close }: { close: () => void }) {
  return (
    <>
      <div className="sheet-head">
        <h2 id="sheet-title">Hubungi SAPA 129</h2>
        <button className="backbtn" onClick={close} aria-label="Tutup"><X aria-hidden="true" /></button>
      </div>
      <p>Layanan Sahabat Perempuan dan Anak dari Kemen PPPA, terbuka 24 jam.</p>
      <dl className="sheet-nums">
        <div><dt className="lbl">Telepon</dt><dd className="serial">129</dd></div>
        <div><dt className="lbl">WhatsApp</dt><dd className="serial">08111-129-129</dd></div>
      </dl>
      <p className="sheet-note">Ini prototipe: tombol tidak melakukan panggilan sungguhan. Di layanan nyata, nomor laporan ikut terkirim agar petugas langsung melihat konteksnya.</p>
      <button className="btn btn-block" onClick={close}>Mengerti</button>
    </>
  )
}

function EndChildModeSheet({ deviceId, close }: { deviceId: string; close: () => void }) {
  const { devices, dispatch } = useStore()
  const d = devices.find((x) => x.id === deviceId)
  return (
    <>
      <div className="sheet-head">
        <h2 id="sheet-title">Akhiri Mode Anak di {d?.name}?</h2>
        <button className="backbtn" onClick={close} aria-label="Batal"><X aria-hidden="true" /></button>
      </div>
      <p>Aplikasi berisiko tinggi dan akun dewasa akan bisa dibuka lagi di gawai ini. Di layanan nyata langkah ini meminta sidik jari atau PIN pemilik gawai.</p>
      <div className="pactions">
        <button className="btn btn-block btn-urgent" onClick={() => { dispatch({ type: 'childMode', deviceId, on: false }); close() }}>Akhiri Mode Anak</button>
        <button className="btn btn-block" onClick={close}>Biarkan tetap aktif</button>
      </div>
    </>
  )
}
