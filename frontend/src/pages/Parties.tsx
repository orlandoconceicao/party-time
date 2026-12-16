import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getParties, type Party } from '../services/partyService'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function Parties() {
  const [parties, setParties] = useState<Party[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    getParties(controller.signal)
      .then(setParties)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Não foi possível carregar as festas.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  return (
    <section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">PartyTime</p>
          <h1 className="page-title">Festas</h1>
        </div>
        <Link className="button-link compact-button" to="/parties/new">
          Criar festa
        </Link>
      </div>

      {loading && (
        <p className="state-panel" role="status">
          Carregando festas...
        </p>
      )}
      {!loading && error && (
        <p className="state-panel error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && parties.length === 0 && (
        <p className="state-panel">Nenhuma festa cadastrada ainda.</p>
      )}
      {!loading && !error && parties.length > 0 && (
        <div className="party-grid">
          {parties.map((party) => (
            <article className="party-card" key={party.id}>
              <h2>{party.title}</h2>
              <p>{party.description}</p>
              <p className="card-kicker">Organizada por {party.author}</p>
              <p className="party-card-meta">
                Orçamento: {currency.format(party.budget)} ·{' '}
                {party.services.length}{' '}
                {party.services.length === 1 ? 'serviço' : 'serviços'}
              </p>
              <Link className="text-link" to={`/parties/${party.id}`}>
                Ver detalhes
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Parties
