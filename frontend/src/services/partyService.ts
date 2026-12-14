export interface Party {
  id: number
  title: string
  author: string
  description: string
  budget: number
  image: string | null
  services: number[]
}

const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000')
  .replace(/\/$/, '')

function isParty(value: unknown): value is Party {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    Number.isSafeInteger(value.id) &&
    'title' in value &&
    typeof value.title === 'string' &&
    'author' in value &&
    typeof value.author === 'string' &&
    'description' in value &&
    typeof value.description === 'string' &&
    'budget' in value &&
    typeof value.budget === 'number' &&
    Number.isFinite(value.budget) &&
    'image' in value &&
    (typeof value.image === 'string' || value.image === null) &&
    'services' in value &&
    Array.isArray(value.services) &&
    value.services.every(Number.isSafeInteger)
  )
}

async function requestJson<T>(
  path: string,
  parse: (body: unknown) => T,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${apiUrl}/api/parties${path}`, { signal })
  const body: unknown = await response.json()

  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof body.error === 'string'
        ? body.error
        : 'Não foi possível carregar a festa.'
    throw new Error(message)
  }

  return parse(body)
}

function parseParties(body: unknown): Party[] {
  if (!Array.isArray(body) || !body.every(isParty)) {
    throw new Error('A resposta da API não contém uma lista de festas.')
  }
  return body
}

function parseParty(body: unknown): Party {
  if (!isParty(body)) {
    throw new Error('A resposta da API não contém uma festa válida.')
  }
  return body
}

export function getParties(signal?: AbortSignal): Promise<Party[]> {
  return requestJson('', parseParties, signal)
}

export function getParty(id: string, signal?: AbortSignal): Promise<Party> {
  return requestJson(`/${encodeURIComponent(id)}`, parseParty, signal)
}
