import seed from './seed.json'

export type Urgency = 'Urgen' | 'Waspada' | 'Rendah'
export type Status = 'Dilaporkan' | 'Ditinjau platform' | 'Selesai'
export type Source = 'Aplikasi' | 'SAPA 129' | 'Deteksi otomatis'
export type Actor = 'Orang Tua' | 'SAPA 129' | 'Kemkomdigi' | 'Sistem'

export interface Parent { id: string; name: string; ikdVerified: boolean; province: string }
export interface Child { id: string; nickname: string; age: number; parentId: string }
export interface Device {
  id: string; childId: string; name: string; kind: string
  shared: boolean; childMode: boolean; lastActive: string; screenMinutes: number
}
export interface Category { name: string; urgency: Urgency; forwardToSapa: boolean }
export interface ReportEvent { at: string; who: Actor; text: string }
export interface Report {
  id: string; time: string; childId: string; deviceId: string
  source: Source; platform: string; category: string
  urgency: Urgency; status: Status; evidence: boolean
  /** Changes made during this demo session; seed reports start with none. */
  events: ReportEvent[]
  /** Arrived during the demo and not yet opened by SAPA 129. */
  unseen?: boolean
}
export interface PlatformBase { name: string; compliance: number; complianceReportSubmitted: boolean }
export interface Zone {
  province: string; zone: number; zoneName: string; priority: string
  internet: number; gap: number; youthShare: number
}
export interface KeyStat { figure: string; meaning: string; source: string }

export const parents = seed.parents as Parent[]
export const children = seed.children as Child[]
export const seedDevices = seed.devices as Device[]
export const categories = seed.categories as Category[]
export const seedReports: Report[] = (seed.reports as Omit<Report, 'events'>[]).map((r) => ({ ...r, events: [] }))
export const platformBase = seed.platforms as PlatformBase[]
export const zones = seed.zones as Zone[]
export const keyStats = seed.stats as KeyStat[]

/** The parent whose phone the prototype shows. */
export const PARENT_ID = 'OT-001'
/** The report the demo traces on first load: the explicit-content report on HP Bilqis at 15.12. */
export const DEFAULT_TRACE = 'LP-0115'
/** The dataset covers one day. The demo clock starts where the poster's mockup does. */
export const DEMO_DATE = '2026-12-11'
export const DEMO_START = '16:06'

export const STATUS_ORDER: Status[] = ['Dilaporkan', 'Ditinjau platform', 'Selesai']
export const URGENCY_ORDER: Urgency[] = ['Urgen', 'Waspada', 'Rendah']

export const childById = (id: string) => children.find((c) => c.id === id)
export const categoryByName = (name: string) => categories.find((c) => c.name === name)

/** Modul E: incident category decides urgency and whether SAPA 129 is alerted. */
export function evaluateUrgency(category: string): { urgency: Urgency; forwardToSapa: boolean } {
  const c = categoryByName(category)
  return c ? { urgency: c.urgency, forwardToSapa: c.forwardToSapa } : { urgency: 'Rendah', forwardToSapa: false }
}

export type PlatformStatus = 'Kritis' | 'Waspada' | 'Baik'
/** <50% kritis, 50–79% waspada, ≥80% baik (sheet Kamus Data). */
export function platformStatus(score: number): PlatformStatus {
  if (score < 0.5) return 'Kritis'
  if (score < 0.8) return 'Waspada'
  return 'Baik'
}

/**
 * Skor kepatuhan PP TUNAS = jumlah poin lima kewajiban PSE dalam PP 17/2025, masing-masing 0–20.
 * Pemilihan lima kewajiban dan bobot yang sama adalah usulan tim; poin tiap platform adalah ilustrasi
 * yang dijumlahkan menjadi skor di sheet Platform (34%, 60%, 90%).
 */
export interface ComplianceItem { name: string; basis: string; what: string }
export const COMPLIANCE_ITEMS: ComplianceItem[] = [
  { name: 'Batas usia dan verifikasi usia', basis: 'Pasal 2 ayat (4) huruf a–b', what: 'Informasi usia minimum pengguna dan mekanisme verifikasi pengguna anak.' },
  { name: 'Persetujuan orang tua', basis: 'Pasal 7 ayat (1) huruf a; Pasal 9', what: 'Izin orang tua atau wali sebelum anak memakai layanan.' },
  { name: 'Privasi tinggi secara baku', basis: 'Pasal 7 ayat (1) huruf c, ayat (2) huruf b–c; Pasal 10', what: 'Pengaturan privasi tinggi sejak awal, tanpa profiling anak dan tanpa geolokasi presisi.' },
  { name: 'Mekanisme pelaporan', basis: 'Pasal 2 ayat (4) huruf c', what: 'Saluran untuk melaporkan penyalahgunaan yang melanggar hak anak.' },
  { name: 'Penilaian mandiri profil risiko', basis: 'Pasal 5 ayat (6)–(7)', what: 'Menilai tujuh aspek risiko dan melaporkan hasilnya ke Menteri.' },
]
export const COMPLIANCE_MAX = 20
export const COMPLIANCE_POINTS: Record<string, number[]> = {
  'Platform A': [6, 6, 10, 12, 0],
  'Platform B': [10, 8, 12, 10, 20],
  'Platform C': [18, 16, 18, 18, 20],
}

export const clock = (time: string) => time.slice(11, 16).replace(':', '.')

export function formatMinutes(min: number) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h}j ${m}m` : `${m}m`
}

export const nf = new Intl.NumberFormat('id-ID')
export const pct = (v: number) => `${Math.round(v * 100)}%`

/** Short labels for tight table cells; full names stay in detail views. */
export const shortCategory: Record<string, string> = {
  'Konten eksplisit/seksual': 'Konten eksplisit',
  'Grooming / pesan dari orang asing meminta foto': 'Grooming / minta foto',
  'Ajakan judi online': 'Ajakan judi online',
  'Perundungan online': 'Perundungan online',
  'Pesan dari nomor asing': 'Pesan nomor asing',
  'Penipuan / phishing': 'Penipuan / phishing',
  'Konten kekerasan': 'Konten kekerasan',
  'Konten tidak sesuai usia lainnya': 'Tidak sesuai usia',
}

/** Modul N: what the parent does next, per incident category (from the team's production document). */
export const parentGuidance: Record<string, string[]> = {
  'Konten eksplisit/seksual': ['Tutup konten dan jangan sebarkan ulang.', 'Simpan tautannya sebagai bukti, bukan gambarnya.', 'Aktifkan Mode Anak di gawai ini.'],
  'Grooming / pesan dari orang asing meminta foto': ['Jangan membalas dan jangan kirim foto apa pun.', 'Simpan tautan akun pelaku, lalu blokir.', 'Hubungi SAPA 129 untuk pendampingan.'],
  'Ajakan judi online': ['Jangan klik tautan atau mentransfer uang.', 'Blokir akun atau nomor pengirim.', 'Periksa riwayat transaksi di gawai.'],
  'Perundungan online': ['Simpan tautan, lalu blokir dan batasi komentar.', 'Ajak anak bercerita tanpa menyalahkan.', 'Libatkan sekolah (TPPK) bila pelakunya teman sekolah.'],
  'Pesan dari nomor asing': ['Jangan membalas pesan.', 'Blokir dan laporkan nomor tersebut.'],
  'Penipuan / phishing': ['Jangan klik tautan atau memberikan kode OTP.', 'Blokir pengirim dan ganti kata sandi bila sempat diisi.'],
  'Konten kekerasan': ['Keluar dari konten dan laporkan.', 'Perketat filter konten di Mode Anak.'],
  'Konten tidak sesuai usia lainnya': ['Laporkan konten.', 'Perketat filter konten di Mode Anak.'],
}

/** Age-gate decision for a verified age on a high-risk platform (PP TUNAS, usulan TAMENG). */
export function accessRule(age: number) {
  if (age < 13) return { high: 'Ditolak, diarahkan ke versi anak', low: 'Layanan khusus anak dengan izin orang tua' }
  if (age < 16) return { high: 'Ditolak atau dinonaktifkan', low: 'Boleh dengan izin orang tua' }
  if (age < 18) return { high: 'Boleh dengan izin orang tua dan pengaturan aman', low: 'Boleh' }
  return { high: 'Boleh', low: 'Boleh' }
}

// The breakdown must add up to the score in the workbook; flag drift while developing.
if (import.meta.env.DEV) {
  for (const p of platformBase) {
    const sum = (COMPLIANCE_POINTS[p.name] ?? []).reduce((a, b) => a + b, 0)
    if (sum !== Math.round(p.compliance * 100)) console.warn(`Rincian skor ${p.name} = ${sum}, sheet Platform = ${p.compliance}`)
    if (((COMPLIANCE_POINTS[p.name] ?? [])[4] === COMPLIANCE_MAX) !== p.complianceReportSubmitted) console.warn(`Penilaian mandiri ${p.name} tidak cocok dengan laporan_kepatuhan_diserahkan`)
  }
}
