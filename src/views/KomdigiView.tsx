import { useMemo, useState } from 'react'
import { Check, ChevronDown, FileClock, Megaphone, X } from 'lucide-react'
import { categories, clock, COMPLIANCE_ITEMS, COMPLIANCE_MAX, pct, shortCategory } from '../data/model'
import { useStore } from '../state/store'
import { ComplianceSeal, PlatformTag, Roll, Step, TraceTag } from '../components/ui'
import { InfoTip } from '../components/InfoTip'
import './dash.css'

export function KomdigiView() {
  const { reports, platforms, trace, dispatch } = useStore()
  const [openBreak, setOpenBreak] = useState<string | null>(null)
  const urgent = reports.filter((r) => r.urgency === 'Urgen').length
  const other = reports.length - urgent

  const matrix = useMemo(() => categories.map((c) => ({
    name: c.name,
    urgency: c.urgency,
    counts: platforms.map((p) => reports.filter((r) => r.category === c.name && r.platform === p.name).length),
  })), [reports, platforms])
  const maxCell = Math.max(1, ...matrix.flatMap((m) => m.counts))

  return (
    <div className="dash" style={{ ['--role' as string]: 'var(--komdigi)' }}>
      <header className="view-head">
        <div>
          <h1>Status Platform PP TUNAS</h1>
          <p>Rapor kepatuhan platform terhadap PP 17/2025, digabung dengan laporan yang benar-benar masuk dari keluarga. Nama platform fiktif.</p>
        </div>
      </header>

      <section aria-labelledby="rapor-title">
        <div className="section-head">
          <div>
            <h2 id="rapor-title"><Step letter="G" title="Gaungkan Laporan" />Rapor platform<InfoTip label="Cara membaca rapor" rows={[
              ['Skor kepatuhan', <>Angka di segel = jumlah poin lima kewajiban platform dalam PP 17/2025, masing-masing 0–20 poin: batas dan verifikasi usia, persetujuan orang tua, privasi tinggi secara baku, mekanisme pelaporan, serta penilaian mandiri profil risiko. Buka <b>Rincian skor</b> di tiap platform.</>],
              ['Bobot', 'Kelima kewajiban berbobot sama (usulan tim). PP tidak menetapkan skor; poin tiap platform adalah ilustrasi.'],
              ['Status', 'Di bawah 50% Kritis, 50–79% Waspada, 80% ke atas Baik (Kamus Data).'],
              ['Laporan masuk, Urgen', 'Dihitung langsung dari antrean SAPA 129: jumlah laporan hari ini yang menyebut platform tersebut, dan berapa yang Urgen.'],
              ['Laporan kepatuhan', 'Di prototipe: apakah laporan penilaian mandiri profil risiko (Pasal 5 ayat 7) sudah diserahkan. Bila belum, kewajiban kelima bernilai 0. Konteks nyata: 6 dari 8 platform prioritas belum menyerahkan laporan kepatuhan (Bisnis.com/Antara 2026).'],
              ['Eskalasi pengawas', 'Di prototipe, otomatis Ya untuk platform berstatus Kritis.'],
            ]} /></h2>
            <p>Skor kepatuhan: di bawah 50% kritis, 50 sampai 79% waspada, 80% ke atas baik.</p>
          </div>
        </div>
        <p className="rapor-volume">
          <span><b><Roll value={reports.length} /></b> laporan keluarga hari ini</span>
          <span><b className="t-urgent"><Roll value={urgent} /></b> Urgen</span>
          <span><b><Roll value={other} /></b> Waspada dan Rendah<InfoTip label="Volume laporan" rows={[
            ['Cara hitung', <>{reports.length} laporan = {urgent} Urgen + {other} Waspada dan Rendah, dari semua platform.</>],
            ['Satuan', 'Laporan dari keluarga, bukan jumlah anak atau akun.'],
            ['Sumber', 'Antrean SAPA 129 yang sama (data ilustrasi).'],
          ]} /></span>
        </p>
        <div className="rapor" data-tour="komdigi-rapor">
          {platforms.map((p) => {
            const isTrace = trace?.platform === p.name
            return (
              <article key={p.name} className={`rapor-row${isTrace ? ' is-trace' : ''}`}>
                <div className="rapor-id">
                  <ComplianceSeal score={p.compliance} status={p.status} />
                  <div>
                    <h3>{p.name}</h3>
                    <PlatformTag status={p.status} />
                  </div>
                </div>
                <div className="rapor-scale" aria-hidden="true">
                  <div className="scale">
                    <span className="scale-fill" data-status={p.status} style={{ width: pct(p.compliance) }} />
                    <i style={{ left: '50%' }} /><i style={{ left: '80%' }} />
                  </div>
                  <div className="scale-key"><span>0</span><span style={{ left: '50%' }}>50</span><span style={{ left: '80%' }}>80</span><span style={{ left: '100%' }}>100</span></div>
                </div>
                <dl className="rapor-facts">
                  <div><dt className="lbl">Laporan masuk</dt><dd>{p.reports}</dd></div>
                  <div><dt className="lbl">Urgen</dt><dd className={p.urgent ? 't-urgent' : ''}>{p.urgent}</dd></div>
                  <div><dt className="lbl">Laporan kepatuhan</dt><dd className="fact-flag">{p.complianceReportSubmitted ? <><Check aria-hidden="true" />Diserahkan</> : <><X aria-hidden="true" />Belum</>}</dd></div>
                  <div><dt className="lbl">Eskalasi pengawas</dt><dd className="fact-flag">{p.escalated ? <><Check aria-hidden="true" />Ya</> : 'Tidak'}</dd></div>
                </dl>
                <div className="rapor-act">
                  <button className="btn btn-sm btn-ghost rapor-break-toggle" aria-expanded={openBreak === p.name} aria-controls={`break-${p.name}`}
                    onClick={() => setOpenBreak((o) => (o === p.name ? null : p.name))}>
                    Rincian skor<ChevronDown aria-hidden="true" />
                  </button>
                  {isTrace && trace && <p className="rapor-trace"><TraceTag /> <span className="serial">{trace.id}</span> tercatat di sini</p>}
                  {p.status === 'Kritis' && (
                    p.warnedAt
                      ? <p className="act-done"><Check aria-hidden="true" />Teguran terkirim {clock(p.warnedAt)}</p>
                      : <button className="btn btn-sm btn-urgent" onClick={() => dispatch({ type: 'warn', platform: p.name })}><Megaphone aria-hidden="true" />Kirim teguran</button>
                  )}
                  {!p.complianceReportSubmitted && (
                    p.complianceRequestedAt
                      ? <p className="act-done"><Check aria-hidden="true" />Diminta {clock(p.complianceRequestedAt)}</p>
                      : <button className="btn btn-sm" onClick={() => dispatch({ type: 'requestCompliance', platform: p.name })}><FileClock aria-hidden="true" />Minta laporan kepatuhan</button>
                  )}
                </div>
                {openBreak === p.name && (
                  <div className="rapor-break" id={`break-${p.name}`}>
                    <table>
                      <caption className="sr-only">Rincian skor kepatuhan {p.name}</caption>
                      <thead><tr><th>Kewajiban (PP 17/2025)</th><th className="num">Poin</th></tr></thead>
                      <tbody>
                        {COMPLIANCE_ITEMS.map((it, n) => {
                          const v = p.points[n] ?? 0
                          return (
                            <tr key={it.name}>
                              <td><span className="rb-name">{it.name}</span><span className="rb-basis">{it.basis} · {it.what}</span></td>
                              <td className="num">
                                <span className="rb-bar" aria-hidden="true"><i style={{ width: `${(v / COMPLIANCE_MAX) * 100}%` }} /></span>
                                <b>{v}</b><span className="muted">/{COMPLIANCE_MAX}</span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                      <tfoot><tr><td>Skor kepatuhan</td><td className="num"><b>{p.points.reduce((a, b) => a + b, 0)}</b><span className="muted">/100 = {pct(p.compliance)}</span></td></tr></tfoot>
                    </table>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="matrix-title">
        <div className="section-head">
          <div>
            <h2 id="matrix-title">Jenis kejadian per platform<InfoTip label="Cara membaca tabel" rows={[
              ['Sel', 'Jumlah laporan hari ini untuk satu jenis kejadian di satu platform.'],
              ['Warna', 'Kepekatan relatif terhadap sel terbesar di tabel, bukan ambang tetap.'],
              ['Artinya', 'Menunjukkan bahaya apa yang paling sering terjadi di tiap platform, sehingga teguran bisa lebih spesifik.'],
            ]} /></h2>
            <p>Jumlah laporan hari ini. Warna sel makin pekat bila laporannya makin banyak.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data matrix">
            <thead>
              <tr>
                <th><span>Jenis kejadian</span></th>
                {platforms.map((p) => <th key={p.name} className="num"><span>{p.name}</span></th>)}
                <th className="num"><span>Total</span></th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((m) => (
                <tr key={m.name} className={trace?.category === m.name ? 'is-trace' : ''}>
                  <td><span className="mcat"><span className={`mdot mdot-${m.urgency.toLowerCase()}`} aria-label={m.urgency} title={m.urgency} />{shortCategory[m.name] ?? m.name}</span></td>
                  {m.counts.map((n, i) => (
                    <td key={i} className="num">
                      <span className={`cell${n / maxCell > 0.55 ? ' is-dark' : ''}`} style={{ ['--a' as string]: (n / maxCell).toFixed(2) }}>{n}</span>
                    </td>
                  ))}
                  <td className="num"><b>{m.counts.reduce((a, b) => a + b, 0)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="foot-note"><span className="mdot mdot-urgen" />Urgen <span className="mdot mdot-waspada" />Waspada <span className="mdot mdot-rendah" />Rendah · Data ilustrasi prototipe.</p>
      </section>
    </div>
  )
}
