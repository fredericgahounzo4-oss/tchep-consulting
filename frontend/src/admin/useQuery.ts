import { useCallback, useEffect, useState } from 'react'
import { errorText } from './panelApi'

/** Charge des données à chaque changement de `deps`, avec état de chargement, erreur et rechargement manuel. */
export function useQuery<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let alive = true
    setLoading(true)
    load()
      .then((d) => { if (alive) { setData(d); setError('') } })
      .catch((e) => { if (alive) setError(errorText(e)) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, setData, error, loading, reload }
}
