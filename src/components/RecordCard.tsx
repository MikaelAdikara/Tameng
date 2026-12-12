import { Check } from 'lucide-react'
import { childById, clock, STATUS_ORDER, type Report, seedDevices } from '../data/model'
import { StatusLabel, UrgencyTag } from './ui'
import './record.css'

const stepLabels: Record<string, string> = {
  Dilaporkan: 'Dilaporkan',
  'Ditinjau platform': 'Ditinjau platform',
  Selesai: 'Selesai',
}
const shortLabels: Record<string, string> = { ...stepLabels, 'Ditinjau platform': 'Ditinjau' }

export function StatusSteps({ status, short = false }: { status: Report['status']; short?: boolean }) {
  const at = STATUS_ORDER.indexOf(status)
  return (
    <ol className="steps" aria-label={`Status penanganan: ${status}`}>
      {STATUS_ORDER.map((s, i) => (
        <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''}>
          <span className="steps-mark">{i <= at ? <Check aria-hidden="true" /> : i + 1}</span>
          <span>{(short ? shortLabels : stepLabels)[s]}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * A report printed as a credential: serial in security red, fields under card labels.
 * `compact` drops the timeline for use inside the phone.
 */
export function RecordCard({ report, compact = false, traced = false }: { report: Report; compact?: boolean; traced?: boolean }) {
  const child = childById(report.childId)
  const device = seedDevices.find((d) => d.id === report.deviceId)
  return (
    <article className={`record${compact ? ' is-compact' : ''}${traced ? ' is-traced' : ''}`} aria-label={`Laporan ${report.id}`}>
      <header className="record-band">
        <div className="record-band-row">
          <span className="serial record-serial">{report.id}</span>
          <UrgencyTag urgency={report.urgency} />
        </div>
        <h3 className="record-title">{report.category}</h3>
      </header>
      <dl className="record-fields">
        <div><dt className="lbl">Anak</dt><dd>{child?.nickname}, {child?.age} th</dd></div>
        <div><dt className="lbl">Gawai</dt><dd>{device?.name}</dd></div>
        <div><dt className="lbl">Platform</dt><dd>{report.platform}</dd></div>
        <div><dt className="lbl">Waktu</dt><dd>{clock(report.time)} WIB</dd></div>
        <div><dt className="lbl">Sumber</dt><dd>{report.source}</dd></div>
        <div><dt className="lbl">Bukti</dt><dd>{report.evidence ? 'Tersimpan' : 'Belum ada'}</dd></div>
      </dl>
      <div className="record-foot">
        <StatusSteps status={report.status} short={compact} />
        {!compact && <StatusLabel status={report.status} />}
      </div>
      {!compact && report.events.length > 0 && (
        <ol className="record-log" aria-label="Riwayat perubahan">
          {report.events.map((e, i) => (
            <li key={i}><span className="serial">{clock(e.at)}</span><b>{e.who}</b><span>{e.text}</span></li>
          ))}
        </ol>
      )}
    </article>
  )
}
