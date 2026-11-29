import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getJson } from '../api'
import { DOMAINS, FORMATIONS, LEVELS } from '../data/formations'
import { EVENTS, EVENT_TAGS, type EventItem } from '../data/news'
import { ADVANTAGES, ANNEXES, DOCUMENTS, RENTREES, SCHOOL } from '../data/school'
import type { Annexe, Formation, Rentree, School } from '../types'

export interface SiteData {
  school: School
  annexes: Annexe[]
  /** uniquement les rentrées à venir : une date passée disparaît d'elle-même */
  rentrees: Rentree[]
  documents: string[]
  advantages: string[]
  domains: string[]
  levels: string[]
  formations: Formation[]
  events: EventItem[]
  eventTags: string[]
}

interface SiteContextValue extends SiteData {
  /** prochaine rentrée à venir ; null quand toutes les dates connues sont passées */
  nextRentree: Rentree | null
  /** true quand le contenu vient de l'API Django ; false = contenu intégré au site (secours) */
  fromApi: boolean
}

/** Contenu intégré au site : affiché tout de suite, et conservé si l'API est injoignable. */
const STATIC_DATA: SiteData = {
  school: SCHOOL,
  annexes: ANNEXES,
  rentrees: RENTREES,
  documents: DOCUMENTS,
  advantages: ADVANTAGES,
  domains: [...DOMAINS],
  levels: LEVELS,
  formations: FORMATIONS,
  events: EVENTS,
  eventTags: EVENT_TAGS,
}

/** Listes dont la page ne peut pas se passer : si l'API en renvoie une vide, on garde le contenu intégré. */
const REQUIRED: (keyof SiteData)[] = ['school', 'rentrees', 'formations', 'domains', 'levels']

function merge(base: SiteData, api: Partial<SiteData>): SiteData {
  const next: SiteData = { ...base }
  for (const key of Object.keys(base) as (keyof SiteData)[]) {
    const value = api[key]
    if (value === undefined || value === null) continue
    if (key === 'school') {
      if (typeof value === 'object' && !Array.isArray(value)) next.school = { ...base.school, ...(value as School) }
      continue
    }
    if (!Array.isArray(value)) continue
    if (value.length === 0 && REQUIRED.includes(key)) continue
    ;(next as unknown as Record<string, unknown>)[key] = value
  }
  return next
}

const todayIso = () => new Date().toISOString().slice(0, 10)

const SiteContext = createContext<SiteContextValue | null>(null)

export function SiteProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(STATIC_DATA)
  const [fromApi, setFromApi] = useState(false)
  const [today, setToday] = useState(todayIso)

  // un onglet resté ouvert à minuit passe tout seul à la rentrée suivante
  useEffect(() => {
    const t = window.setInterval(() => setToday((cur) => (cur === todayIso() ? cur : todayIso())), 10 * 60 * 1000)
    return () => window.clearInterval(t)
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    getJson<Partial<SiteData>>('/site/', ctrl.signal)
      .then((api) => {
        setData((prev) => merge(prev, api))
        setFromApi(true)
      })
      .catch(() => {
        /* API absente ou en panne : le site continue avec son contenu intégré */
      })
    return () => ctrl.abort()
  }, [])

  const value = useMemo<SiteContextValue>(() => {
    const rentrees = data.rentrees.filter((r) => r.iso >= today)
    return { ...data, rentrees, nextRentree: rentrees[0] ?? null, fromApi }
  }, [data, fromApi, today])
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite doit être utilisé dans <SiteProvider>')
  return ctx
}
