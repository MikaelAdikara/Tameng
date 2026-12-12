import { RotateCcw } from 'lucide-react'
import { keyStats, zones } from '../data/model'
import { useStore } from '../state/store'
import { InfoTip } from '../components/InfoTip'
import './dash.css'

const steps = [
  { l: 'T', name: 'Tentukan Akses', what: 'Verifikasi usia dengan Identitas Kependudukan Digital (IKD). Platform hanya menerima usia, bukan nama atau NIK.', where: 'Lencana Usia di aplikasi orang tua' },
  { l: 'A', name: 'Amankan Gawai', what: 'Kunci akses platform dewasa atau aktifkan Mode Anak, terutama di gawai yang dipakai bersama.', where: 'Kartu perangkat di aplikasi orang tua' },
  { l: 'M', name: 'Masukkan Laporan', what: 'Laporkan kejadian lewat aplikasi atau SAPA 129; setiap laporan mendapat nomor yang bisa dilacak.', where: 'Tombol Laporkan dan antrean SAPA 129' },
  { l: 'E', name: 'Evaluasi Urgensi', what: 'Jenis kejadian menentukan urgensi. Konten seksual, grooming, dan judi online langsung diteruskan ke SAPA 129.', where: 'Formulir laporan dan urutan antrean' },
  { l: 'N', name: 'Nyatakan Tindakan', what: 'Batasi akun anak, teruskan ke platform, tandai selesai, dan pandu orang tua.', where: 'Tindakan petugas dan panduan orang tua' },
  { l: 'G', name: 'Gaungkan Laporan', what: 'Data terpadu untuk menilai kepatuhan dan jumlah laporan tiap platform.', where: 'Rapor platform Kemkomdigi' },
]

/** The workbook marks some sources as 'sesuai slide'; these are the citations from the team's production document. */
const sourceFix: Record<string, string> = {
  '50,3%': 'UNICEF Indonesia, Baseline Study 2023 (510 anak di Jateng, Jatim, Sulsel; bukan angka nasional)',
  '42%': 'UNICEF Indonesia, Baseline Study 2023 (510 anak di Jateng, Jatim, Sulsel; bukan angka nasional)',
  '3 dari 5': 'Kemkomdigi (Wamenkomdigi), Juli 2026; metodologi tidak dipublikasikan',
}

const zoneHue = ['', 'var(--z1)', 'var(--z2)', 'var(--z3)', 'var(--z4)']

export function DataView() {
  const { dispatch } = useStore()
  const groups = [1, 2, 3, 4].map((z) => {
    const list = zones.filter((p) => p.zone === z).sort((a, b) => b.internet - a.internet)
    return { z, name: list[0]?.zoneName, priority: list[0]?.priority, list }
  })

  return (
    <div className="dash" style={{ ['--role' as string]: 'var(--ink)' }}>
      <header className="view-head">
        <div>
          <h1>Tentang prototipe TAMENG</h1>
          <p>TAMENG (Tanggap Lindungi Generasi Muda) adalah konsep usulan yang melengkapi PP TUNAS dari Kemkomdigi dan layanan SAPA 129 dari Kemen PPPA. Ini bukan layanan resmi pemerintah.</p>
        </div>
        <button className="btn" onClick={() => { if (confirm('Kembalikan semua data demo ke kondisi awal?')) dispatch({ type: 'reset' }) }}>
          <RotateCcw aria-hidden="true" />Atur ulang demo
        </button>
      </header>

      <section aria-labelledby="steps-title">
        <div className="section-head"><div><h2 id="steps-title">Enam langkah, satu catatan</h2><p>Satu laporan bergerak dari gawai anak ke orang tua, SAPA 129, lalu rapor platform.</p></div></div>
        <ol className="tsteps">
          {steps.map((s) => (
            <li key={s.l}>
              <span className="tsteps-l" aria-hidden="true">{s.l}</span>
              <div>
                <h3>{s.name}</h3>
                <p>{s.what}</p>
                <p className="muted tsteps-where">Di prototipe: {s.where}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="zone-title">
        <div className="section-head" data-tour="data-zones">
          <div>
            <h2 id="zone-title">Prioritas modul per zona<InfoTip label="Metode K-means" rows={[
              ['Variabel', <>(1) % penduduk 5+ yang mengakses internet dalam 3 bulan terakhir; (2) porsi pengguna internet berusia 5–18 tahun; (3) selisih akses internet dengan kepemilikan HP, dalam poin persen.</>],
              ['Prosedur', 'Ketiga variabel distandardisasi (z-score), lalu K-means dengan 50 inisialisasi. Variabel kepemilikan HP dan selisih kota–desa tidak dimasukkan karena berkorelasi sangat tinggi dengan akses internet.'],
              ['Memilih k', <>Silhouette k=2: 0,591 · k=3: 0,363 · <b>k=4: 0,326</b> · k=5: 0,307. k=2 hanya memisahkan dua provinsi pencilan (Papua Tengah, Papua Pegunungan), jadi dipakai k=4 yang tetap memisahkan keduanya sekaligus membedakan tiga pola lain.</>],
              ['Catatan', 'Silhouette 0,33 berarti struktur klaster lemah sampai sedang. Zona dipakai sebagai panduan prioritas, bukan batas tegas.'],
              ['Sumber', 'BPS, Susenas 2025 (tabel provinsi), olahan tim.'],
            ]} /></h2>
            <p>K-means 38 provinsi pada akses internet, selisih akses internet dengan kepemilikan HP, dan porsi pengguna internet usia 5–18 tahun. Sumber: BPS Susenas 2025, olahan tim. Moran's I = 0,66 (p &lt; 0,001).<InfoTip label="Moran's I" rows={[
              ['Apa ini', 'Ukuran autokorelasi spasial: apakah provinsi yang bertetangga punya nilai yang mirip.'],
              ['Yang diuji', 'Selisih akses internet dengan kepemilikan HP; tetangga ditentukan dengan kNN, k = 4.'],
              ['Hasil', 'I = 0,66 dengan p < 0,001: provinsi dengan selisih tinggi cenderung berdekatan, bukan tersebar acak.'],
              ['Artinya', 'Program Amankan Gawai bisa difokuskan per kawasan, tidak harus provinsi per provinsi.'],
              ['Sumber', 'Analisis tim (sheet Statistik Kunci).'],
            ]} /></p>
          </div>
        </div>
        <div className="zones">
          {groups.map((g) => (
            <article key={g.z} className="zone" style={{ ['--zc' as string]: zoneHue[g.z] }}>
              <header>
                <h3><span className="zone-n" aria-hidden="true" />Zona {g.z} · {g.name}</h3>
                <p className="zone-p">{g.priority}</p>
                <p className="muted">{g.list.length} provinsi</p>
              </header>
              <table className="zone-table">
                <thead><tr><th>Provinsi</th><th className="num" title="Akses internet penduduk 5+ (%)">Internet %</th><th className="num" title="Selisih akses internet dan kepemilikan HP (poin)">Selisih</th></tr></thead>
                <tbody>
                  {g.list.map((p) => (
                    <tr key={p.province}>
                      <td>{p.province}</td>
                      <td className="num">{p.internet.toFixed(1).replace('.', ',')}</td>
                      <td className="num">{(p.gap > 0 ? '+' : '') + p.gap.toFixed(1).replace('.', ',')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="stat-title">
        <div className="section-head"><div><h2 id="stat-title">Angka kunci dan sumbernya</h2><p>Angka nyata dari infografis. Semua data operasional di prototipe (orang tua, anak, laporan, platform) adalah ilustrasi.</p></div></div>
        <div className="table-wrap">
          <table className="data stats">
            <thead><tr><th><span>Angka</span></th><th><span>Arti</span></th><th><span>Sumber</span></th></tr></thead>
            <tbody>
              {keyStats.map((s) => (
                <tr key={s.figure + s.meaning}><td className="stat-fig">{s.figure}</td><td>{s.meaning}</td><td className="muted">{sourceFix[s.figure] ?? s.source}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
