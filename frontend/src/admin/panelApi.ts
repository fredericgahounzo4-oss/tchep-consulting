import { API_BASE } from '../api'

/** Client de l'espace d'administration : jeton Bearer, erreurs normalisées, déconnexion automatique si la session expire. */
const KEY = 'tchep.panel.session'
export const LOGOUT_EVENT = 'tchep:panel-logout'

export interface PanelUser { username: string; name: string; is_superuser: boolean }
export interface Session { token: string; expiresAt: number; user: PanelUser }

export function loadSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null
    if (s && typeof s.token === 'string' && s.expiresAt > Date.now()) return s
  } catch { /* stockage indisponible ou corrompu */ }
  return null
}
export function saveSession(s: Session) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* navigation privée : la session durera le temps de la page */ }
}
export function clearSession() {
  try { localStorage.removeItem(KEY) } catch { /* rien à faire */ }
}

export class PanelError extends Error {
  status: number
  fieldErrors: Record<string, string[]>
  constructor(message: string, status = 0, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'PanelError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

interface Options { method?: string; json?: unknown; form?: FormData }

async function send(path: string, opts: Options): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const session = loadSession()
  if (session) headers.Authorization = `Bearer ${session.token}`
  let body: BodyInit | undefined
  if (opts.form) body = opts.form
  else if (opts.json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(opts.json) }
  let res: Response
  try {
    res = await fetch(`${API_BASE}/panel${path}`, { method: opts.method ?? 'GET', headers, body })
  } catch {
    throw new PanelError('Connexion impossible. Vérifiez votre réseau puis réessayez.')
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { detail?: string; errors?: Record<string, string[]> } | null
    if (res.status === 401 && session) {
      clearSession()
      window.dispatchEvent(new Event(LOGOUT_EVENT))
    }
    const fallback = res.status >= 500 ? 'Le serveur a rencontré un problème. Réessayez dans un instant.'
      : res.status === 429 ? 'Trop de tentatives. Patientez une minute.' : 'Action impossible.'
    throw new PanelError(data?.detail ?? fallback, res.status, data?.errors ?? {})
  }
  return res
}

export async function panel<T>(path: string, opts: Options = {}): Promise<T> {
  const res = await send(path, opts)
  return (res.status === 204 ? undefined : await res.json()) as T
}

/** Télécharge un fichier protégé (export CSV) avec le jeton. */
export async function download(path: string, filename: string): Promise<void> {
  const blob = await (await send(path, {})).blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function loginRequest(username: string, password: string): Promise<Session> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}/panel/login/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ username, password }),
    })
  } catch {
    throw new PanelError('Connexion impossible. Vérifiez votre réseau puis réessayez.')
  }
  const data = (await res.json().catch(() => null)) as { token?: string; expires_in?: number; user?: PanelUser; detail?: string } | null
  if (!res.ok || !data?.token || !data.user) {
    throw new PanelError(res.status === 429 ? 'Trop de tentatives. Patientez une minute.' : data?.detail ?? 'Connexion impossible pour le moment.', res.status)
  }
  return { token: data.token, user: data.user, expiresAt: Date.now() + (data.expires_in ?? 43200) * 1000 }
}

/** Message lisible pour un champ en erreur, sinon le message général. */
export function errorText(e: unknown): string {
  if (e instanceof PanelError) {
    const fields = Object.values(e.fieldErrors).flat()
    return fields.length ? fields.join(' ') : e.message
  }
  return e instanceof Error ? e.message : 'Une erreur est survenue.'
}

// ---------- types ----------
export type Status = 'nouveau' | 'contacte' | 'confirme' | 'refuse' | 'annule'
export const STATUSES: { value: Status; label: string; color: string }[] = [
  { value: 'nouveau', label: 'Nouveau', color: 'bg-accent text-white' },
  { value: 'contacte', label: 'Contacté', color: 'bg-amber-100 text-amber-900' },
  { value: 'confirme', label: 'Confirmé', color: 'bg-emerald-100 text-emerald-900' },
  { value: 'refuse', label: 'Refusé', color: 'bg-red-100 text-red-800' },
  { value: 'annule', label: 'Annulé', color: 'bg-gray-200 text-gray-700' },
]
export interface Paginated<T> { count: number; next: string | null; previous: string | null; results: T[] }
export interface PreinscriptionRow {
  id: number; reference: string; status: Status; status_label: string; nom: string; prenoms: string; naissance: string
  lieu: string; email: string; telephone: string; nationalite: string; adresse: string; centre_label: string
  rentree_label: string; formation_name: string; formation_level: string; notes: string; created_at: string
}
export interface MessageRow {
  id: number; nom: string; email: string; telephone: string; sujet: string; message: string
  is_handled: boolean; notes: string; created_at: string
}
export interface EventRow {
  id: number; slug: string; title: string; text: string; tag: number; tag_name: string; date: string | null
  date_label: string | null; is_published: boolean; order: number; img: string | null; created_at: string
}
export interface TagRow { id: number; name: string; events_count: number }
export interface RentreeRow { id: number; date: string; label_full: string; is_active: boolean; is_past: boolean; preinscriptions_count: number }
export interface Dashboard {
  counts: {
    new_preinscriptions: number; preinscriptions_week: number; total_preinscriptions: number
    unhandled_messages: number; total_messages: number; published_events: number; draft_events: number; upcoming_rentrees: number
  }
  next_rentree: { id: number; label: string; date: string; days_left: number } | null
  latest_preinscriptions: PreinscriptionRow[]
  latest_messages: MessageRow[]
}

// ---------- formats ----------
const dtf = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' })
export const fmtDateTime = (iso: string) => dtf.format(new Date(iso))
const df = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export const fmtDate = (isoDate: string) => df.format(new Date(isoDate + 'T00:00:00Z'))
/** « il y a 5 min », « hier »… */
export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'à l’instant'
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`
  if (s < 172800) return 'hier'
  return `il y a ${Math.floor(s / 86400)} j`
}
/** Numéro WhatsApp : 8 chiffres togolais -> indicatif 228. */
export function whatsappUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  const full = phone.trim().startsWith('+') || digits.startsWith('00') ? digits.replace(/^00/, '') : digits.length === 8 ? '228' + digits : digits
  return full.length >= 8 ? `https://wa.me/${full}` : null
}
