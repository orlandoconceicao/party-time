import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getParty, getServices, type Party, type Service } from '../services/partyService'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function PartyDetails() {
  const { id } = useParams()
  const [party, setParty] = useState<Party | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    if (!id) {
      setError('ID da festa inválido.')
      setLoading(false)
      return () => controller.abort()
    }

    Promise.all([
      getParty(id, controller.signal),
      getServices(controller.signal),
    ])
      .then(([loadedParty, loadedServices]) => {
        setParty(loadedParty)
        setServices(loadedServices)
      })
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
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [id])

  return (
    <section>
      <Link className="back-link" to="/parties">← Voltar para festas</Link>
      {loading && <p className="state-panel" role="status">Carregando festa...</p>}
      {!loading && error && <p className="state-panel error" role="alert">{error}</p>}
      {!loading && !error && party && (
        <>
          <p className="eyebrow">Detalhes da festa</p>
          <h1 className="page-title">{party.title}</h1>
          <article className="party-details">
            <p className="page-description">{party.description}</p>
            <dl>
              <div>
                <dt>Organizador</dt>
                <dd>{party.author}</dd>
              </div>
              <div>
                <dt>Orçamento</dt>
                <dd>{currency.format(party.budget)}</dd>
              </div>
              <div>
                <dt>Serviços associados</dt>
                <dd>
                  {party.services.length > 0 ? (
                    <ul className="detail-services">
                      {party.services.map((serviceId) => {
                        const service = services.find((item) => item.id === serviceId)
                        return (
                          <li key={serviceId}>
                            <span>{service?.name ?? `Serviço #${serviceId}`}</span>
                            {service && (
                              <span className="detail-service-price">
                                {currency.format(service.price)}
                              </span>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  ) : 'Nenhum serviço'}
                </dd>
              </div>
            </dl>
          </article>
        </>
      )}
    </section>
  )
}

export default PartyDetails
