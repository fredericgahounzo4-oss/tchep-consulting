import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Icon from '../components/Icon'
import { STATUSES, type Status } from './panelApi'

// ---------- notifications ----------
type Toast = { id: number; text: string; kind: 'ok' | 'error' }
const ToastContext = createContext<(text: string, kind?: 'ok' | 'error') => void>(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const next = useRef(1)
  const push = useCallback((text: string, kind: 'ok' | 'error' = 'ok') => {
    const id = next.current++
    setToasts((t) => [...t, { id, text, kind }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3500)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`pointer-events-auto flex max-w-md items-start gap-2 rounded-md px-4 py-3 text-sm font-medium shadow-lg ${t.kind === 'ok' ? 'bg-navy text-white' : 'bg-red-700 text-white'}`}>
            <Icon name={t.kind === 'ok' ? 'check_circle' : 'error'} className="mt-px text-lg" />
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// ---------- fenêtre ----------
export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`flex max-h-[92vh] w-full flex-col rounded-t-lg bg-white shadow-xl sm:rounded-lg ${wide ? 'sm:max-w-3xl' : 'sm:max-w-xl'}`}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="inline-flex h-9 w-9 items-center justify-center rounded hover:bg-surface-mid">
            <Icon name="close" className="text-xl" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

export function Spinner({ label = 'Chargement…' }: { label?: string }) {
  return <p className="flex items-center justify-center gap-2 py-12 text-sm text-muted" role="status"><span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />{label}</p>
}

export function ErrorBox({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {text}
      {onRetry && <button type="button" onClick={onRetry} className="ml-3 font-semibold underline">Réessayer</button>}
    </div>
  )
}

export function Empty({ icon, text }: { icon: string; text: string }) {
  return <div className="flex flex-col items-center gap-2 py-14 text-center text-muted"><Icon name={icon} className="text-4xl text-line" /><p className="text-sm">{text}</p></div>
}

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUSES.find((x) => x.value === status)
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${s?.color ?? 'bg-gray-100'}`}>{s?.label ?? status}</span>
}

/** Bouton à deux temps pour les actions irréversibles. */
export function ConfirmButton({ label, confirmLabel = 'Confirmer', onConfirm, disabled, icon = 'delete' }: { label: string; confirmLabel?: string; onConfirm: () => void; disabled?: boolean; icon?: string }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => { if (!armed) return; const t = window.setTimeout(() => setArmed(false), 4000); return () => window.clearTimeout(t) }, [armed])
  return armed ? (
    <button type="button" disabled={disabled} onClick={() => { setArmed(false); onConfirm() }} className="btn bg-red-700 !px-4 !py-2 text-white hover:bg-red-800"><Icon name="warning" className="text-lg" />{confirmLabel}</button>
  ) : (
    <button type="button" disabled={disabled} onClick={() => setArmed(true)} className="btn border border-red-200 bg-white !px-4 !py-2 text-red-700 hover:bg-red-50"><Icon name={icon} className="text-lg" />{label}</button>
  )
}

export function Pagination({ page, count, pageSize = 20, onChange }: { page: number; count: number; pageSize?: number; onChange: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(count / pageSize))
  if (pages <= 1) return null
  return (
    <nav className="flex items-center justify-between gap-3 pt-4 text-sm" aria-label="Pagination">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="btn-outline btn !px-4 !py-2 disabled:opacity-40"><Icon name="chevron_left" className="text-lg" />Précédent</button>
      <span className="text-muted">Page {page} sur {pages}</span>
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)} className="btn-outline btn !px-4 !py-2 disabled:opacity-40">Suivant<Icon name="chevron_right" className="text-lg" /></button>
    </nav>
  )
}

export function useDebounced<T>(value: T, ms = 350): T {
  const [v, setV] = useState(value)
  useEffect(() => { const t = window.setTimeout(() => setV(value), ms); return () => window.clearTimeout(t) }, [value, ms])
  return v
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt><dd className="mt-0.5 break-words text-sm">{children || '—'}</dd></div>
}
