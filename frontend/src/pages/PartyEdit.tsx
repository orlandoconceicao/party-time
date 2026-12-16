import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PartyForm from '../components/PartyForm'
import {
  getParty,
  updateParty,
  type Party,
  type PartyInput,
} from '../services/partyService'

function PartyEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [party, setParty] = useState<Party | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    if (!id) {
      setError('ID da festa inválido.')
      setLoading(false)
      return () => controller.abort()
    }

    getParty(id, controller.signal)
      .then(setParty)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Não foi possível carregar a festa.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [id])

  async function handleSubmit(partyData: PartyInput) {
    if (!id) {
      throw new Error('ID da festa inválido.')
    }

    const updatedParty = await updateParty(id, partyData)
    navigate(`/parties/${updatedParty.id}`)
  }

  return (
    <>
      {loading && (
        <p className="state-panel" role="status">
          Carregando festa...
        </p>
      )}
      {!loading && error && (
        <p className="state-panel error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && party && (
        <PartyForm
          key={party.id}
          backHref={`/parties/${party.id}`}
          initialParty={party}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default PartyEdit
