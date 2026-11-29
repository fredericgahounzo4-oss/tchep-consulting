/** Client minimal de l'API Django. En dev, Vite redirige /api vers http://localhost:8000. */
export const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '/api'

export class ApiError extends Error {
  status: number
  /** erreurs par champ renvoyées par l'API : { email: ['E-mail invalide'] } */
  fieldErrors: Record<string, string[]>

  constructor(message: string, status = 0, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) throw new ApiError('Réponse inattendue', res.status)
  return (await res.json()) as T
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Impossible de joindre le serveur. Vérifiez votre connexion ou appelez le centre.')
  }
  const data = (await res.json().catch(() => null)) as { detail?: string; errors?: Record<string, string[]> } | null
  if (!res.ok) {
    const fallback =
      res.status === 429
        ? 'Trop de tentatives. Réessayez plus tard ou appelez le centre.'
        : res.status >= 500
          ? 'Le service est momentanément indisponible. Appelez le centre.'
          : 'Certaines informations sont invalides.'
    throw new ApiError(data?.detail ?? fallback, res.status, data?.errors ?? {})
  }
  return data as T
}
