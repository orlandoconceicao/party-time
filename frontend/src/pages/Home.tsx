import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getParties, type Party } from '../services/partyService'

function Home() {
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
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Organize bons momentos</p>
          <h1 className="page-title">Sua próxima festa começa aqui.</h1>
          <p className="page-description">
            Planeje seus eventos, associe os serviços disponíveis e acompanhe
            tudo em um só lugar.
          </p>
          <div className="hero-actions">
            <Link className="button-link" to="/parties/new">
              Criar uma festa
            </Link>
            <Link className="secondary-link" to="/parties">
              Explorar festas
            </Link>
          </div>
        </div>
        <div
          className="hero-summary"
          aria-label="Resumo das festas cadastradas"
        >
          <span className="summary-icon" aria-hidden="true">
            ✦
          </span>
          <strong>{loading || error ? '—' : parties.length}</strong>
          <span>festas cadastradas</span>
        </div>
      </section>

      <section className="home-parties" aria-labelledby="recent-parties-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Inspiração para seu próximo evento</p>
            <h2 className="section-title" id="recent-parties-title">
              Festas recentes
            </h2>
          </div>
          <Link className="text-link" to="/parties">
            Ver todas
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
          <div className="state-panel empty-state">
            <p>Ainda não há festas cadastradas.</p>
            <Link className="text-link" to="/parties/new">
              Cadastre a primeira festa
            </Link>
          </div>
        )}
        {!loading && !error && parties.length > 0 && (
          <div className="party-grid">
            {parties
              .slice(-3)
              .reverse()
              .map((party) => (
                <article className="party-card" key={party.id}>
                  <p className="card-kicker">{party.author}</p>
                  <h3>{party.title}</h3>
                  <p>{party.description}</p>
                  <div className="party-card-footer">
                    <span>
                      {party.services.length}{' '}
                      {party.services.length === 1 ? 'serviço' : 'serviços'}
                    </span>
                    <Link className="text-link" to={`/parties/${party.id}`}>
                      Ver detalhes
                    </Link>
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>
    </>
  )
}

export default Home
