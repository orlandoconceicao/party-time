export interface Party {
  id: number
  title: string
  author: string
  description: string
  budget: number
  image: string | null
  services: number[]
}

export interface Service {
  id: number
  name: string
  description: string
  price: number
  image: string | null
}

export type PartyInput = Omit<Party, 'id'>

const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000')
  .replace(/\/$/, '')

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isParty(value: unknown): value is Party {
  return (
    isRecord(value) &&
    Number.isSafeInteger(value.id) &&
    typeof value.title === 'string' &&
    typeof value.author === 'string' &&
    typeof value.description === 'string' &&
    typeof value.budget === 'number' &&
    Number.isFinite(value.budget) &&
    (typeof value.image === 'string' || value.image === null) &&
    Array.isArray(value.services) &&
    value.services.every(Number.isSafeInteger)
  )
}

function isService(value: unknown): value is Service {
  return (
    isRecord(value) &&
    Number.isSafeInteger(value.id) &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    (typeof value.image === 'string' || value.image === null)
  )
}

async function requestJson<T>(
  url: string,
  parse: (body: unknown) => T,
  signal?: AbortSignal,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, { ...init, signal })
  const body: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      isRecord(body) &&
      typeof body.error === 'string'
        ? body.error
        : 'Não foi possível concluir a solicitação.'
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
  return requestJson(`${apiUrl}/api/parties`, parseParties, signal)
}

export function getParty(id: string, signal?: AbortSignal): Promise<Party> {
  return requestJson(
    `${apiUrl}/api/parties/${encodeURIComponent(id)}`,
    parseParty,
    signal,
  )
}

export function getServices(signal?: AbortSignal): Promise<Service[]> {
  return requestJson(
    `${apiUrl}/api/services`,
    (body) => {
      if (!Array.isArray(body) || !body.every(isService)) {
        throw new Error('A resposta da API não contém uma lista de serviços válida.')
      }
      return body
    },
    signal,
  )
}

export function createParty(
  party: PartyInput,
  signal?: AbortSignal,
): Promise<Party> {
  return requestJson(
    `${apiUrl}/api/parties`,
    parseParty,
    signal,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(party),
    },
  )
}

export function updateParty(
  id: string,
  party: PartyInput,
  signal?: AbortSignal,
): Promise<Party> {
  return requestJson(
    `${apiUrl}/api/parties/${encodeURIComponent(id)}`,
    parseParty,
    signal,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(party),
    },
  )
}

export function deleteParty(id: string, signal?: AbortSignal): Promise<void> {
  return requestJson(
    `${apiUrl}/api/parties/${encodeURIComponent(id)}`,
    (body) => {
      if (body !== null) {
        throw new Error('A resposta da API não confirmou a exclusão da festa.')
      }
    },
    signal,
    { method: 'DELETE' },
  )
}
