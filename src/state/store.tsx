import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import {
  COMPLIANCE_POINTS, DEFAULT_TRACE, DEMO_DATE, DEMO_START, evaluateUrgency, platformBase, platformStatus, seedDevices, seedReports,
  type Actor, type Device, type Report, type Status,
} from '../data/model'

const STORAGE_KEY = 'tameng-demo-v1'

export type View = 'ortu' | 'sapa' | 'komdigi' | 'data'

interface PlatformAction { warnedAt?: string; complianceRequestedAt?: string }

interface State {
  reports: Report[]
  devices: Device[]
  traceId: string
  platformActions: Record<string, PlatformAction>
  /** Minutes the demo clock has advanced past DEMO_START. */
  tick: number
}

type Action =
  | { type: 'trace'; id: string }
  | { type: 'submit'; report: Omit<Report, 'id' | 'time' | 'urgency' | 'status' | 'events' | 'unseen'> }
  | { type: 'status'; id: string; status: Status; who: Actor }
  | { type: 'evidence'; id: string }
  | { type: 'seen'; id: string }
  | { type: 'childMode'; deviceId: string; on: boolean }
  | { type: 'warn'; platform: string }
  | { type: 'requestCompliance'; platform: string }
  | { type: 'replace'; state: State }
  | { type: 'reset' }

const initial = (): State => ({
  reports: seedReports,
  devices: seedDevices,
  traceId: DEFAULT_TRACE,
  platformActions: {},
  tick: 0,
})

function nowStamp(tick: number) {
  const [h, m] = DEMO_START.split(':').map(Number)
  const total = h * 60 + m + tick
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0')
  const mm = String(total % 60).padStart(2, '0')
  return `${DEMO_DATE} ${hh}:${mm}`
}

function nextId(reports: Report[]) {
  const max = reports.reduce((n, r) => Math.max(n, Number(r.id.slice(3))), 0)
  return `LP-${String(max + 1).padStart(4, '0')}`
}

function reducer(state: State, action: Action): State {
  // Every write advances the demo clock by a minute so new records sort after old ones.
  const tick = state.tick + 1
  const at = nowStamp(tick)
  switch (action.type) {
    case 'trace':
      return { ...state, traceId: action.id }
    case 'submit': {
      const id = nextId(state.reports)
      const { urgency, forwardToSapa } = evaluateUrgency(action.report.category)
      const events: Report['events'] = [
        { at, who: 'Orang Tua', text: `Laporan dikirim dari aplikasi${action.report.evidence ? ' dengan bukti tersimpan' : ''}.` },
        { at, who: 'Sistem', text: `Evaluasi urgensi: ${urgency}.${forwardToSapa ? ' Diteruskan otomatis ke SAPA 129.' : ''}` },
      ]
      const report: Report = { ...action.report, id, time: at, urgency, status: 'Dilaporkan', events, unseen: true }
      return { ...state, tick, reports: [...state.reports, report], traceId: id }
    }
    case 'status': {
      const text =
        action.status === 'Ditinjau platform' ? 'Diteruskan ke platform untuk ditinjau.'
        : action.status === 'Selesai' ? 'Ditandai selesai; orang tua mendapat pemberitahuan.'
        : 'Dibuka kembali.'
      return {
        ...state, tick,
        reports: state.reports.map((r) =>
          r.id === action.id ? { ...r, status: action.status, unseen: false, events: [...r.events, { at, who: action.who, text }] } : r),
      }
    }
    case 'evidence':
      return {
        ...state, tick,
        reports: state.reports.map((r) =>
          r.id === action.id ? { ...r, evidence: true, events: [...r.events, { at, who: 'Orang Tua', text: 'Bukti (tautan dan tangkapan layar teks) disimpan.' }] } : r),
      }
    case 'seen':
      return { ...state, reports: state.reports.map((r) => (r.id === action.id ? { ...r, unseen: false } : r)) }
    case 'childMode':
      return {
        ...state, tick,
        devices: state.devices.map((d) => (d.id === action.deviceId ? { ...d, childMode: action.on } : d)),
      }
    case 'warn':
      return { ...state, tick, platformActions: { ...state.platformActions, [action.platform]: { ...state.platformActions[action.platform], warnedAt: at } } }
    case 'requestCompliance':
      return { ...state, tick, platformActions: { ...state.platformActions, [action.platform]: { ...state.platformActions[action.platform], complianceRequestedAt: at } } }
    case 'replace':
      return action.state
    case 'reset':
      return initial()
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as State
  } catch {
    /* corrupted or blocked storage: start from the seed */
  }
  return initial()
}

export interface PlatformRow {
  name: string
  compliance: number
  /** Poin tiap kewajiban (urutan COMPLIANCE_ITEMS); jumlahnya = compliance × 100. */
  points: number[]
  status: ReturnType<typeof platformStatus>
  reports: number
  urgent: number
  complianceReportSubmitted: boolean
  escalated: boolean
  warnedAt?: string
  complianceRequestedAt?: string
}

interface Store extends State {
  dispatch: (a: Action) => void
  trace: Report | undefined
  platforms: PlatformRow[]
  setTrace: (id: string) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* private mode */ }
  }, [state])

  // A second window (e.g. presenter view) stays in step with this one.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return
      try { dispatch({ type: 'replace', state: JSON.parse(e.newValue) }) } catch { /* ignore */ }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const platforms = useMemo<PlatformRow[]>(() => platformBase.map((p) => {
    const mine = state.reports.filter((r) => r.platform === p.name)
    const status = platformStatus(p.compliance)
    const act = state.platformActions[p.name] ?? {}
    return {
      name: p.name,
      compliance: p.compliance,
      points: COMPLIANCE_POINTS[p.name] ?? [],
      status,
      reports: mine.length,
      urgent: mine.filter((r) => r.urgency === 'Urgen').length,
      complianceReportSubmitted: p.complianceReportSubmitted,
      escalated: status === 'Kritis',
      ...act,
    }
  }), [state.reports, state.platformActions])

  const setTrace = useCallback((id: string) => dispatch({ type: 'trace', id }), [])
  const trace = state.reports.find((r) => r.id === state.traceId)

  const value = useMemo(() => ({ ...state, dispatch, trace, platforms, setTrace }), [state, trace, platforms, setTrace])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}
