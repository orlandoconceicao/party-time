import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  getServices,
  type Party,
  type PartyInput,
  type Service,
} from '../services/partyService'

interface PartyFormProps {
  initialParty?: Party
  backHref: string
  onSubmit: (party: PartyInput) => Promise<void>
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function PartyForm({ initialParty, backHref, onSubmit }: PartyFormProps) {
  const [services, setServices] = useState<Service[]>([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState('')
  const [title, setTitle] = useState(initialParty?.title ?? '')
  const [author, setAuthor] = useState(initialParty?.author ?? '')
  const [description, setDescription] = useState(
    initialParty?.description ?? '',
  )
  const [budget, setBudget] = useState(
    initialParty ? String(initialParty.budget) : '',
  )
  const [selectedServices, setSelectedServices] = useState<number[]>(
    initialParty?.services ?? [],
  )
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    getServices(controller.signal)
      .then(setServices)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setServicesError(
            requestError instanceof Error
              ? requestError.message
              : 'Não foi possível carregar os serviços.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setServicesLoading(false)
      })

    return () => controller.abort()
  }, [])

  function toggleService(serviceId: number) {
    setSelectedServices((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError('')
    setSubmitting(true)

    try {
      await onSubmit({
        title: title.trim(),
        author: author.trim(),
        description: description.trim(),
        budget: Number(budget),
        image: initialParty?.image ?? null,
        services: selectedServices,
      })
    } catch (requestError: unknown) {
      setSubmitError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível salvar a festa.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const editing = initialParty !== undefined

  return (
    <section className="form-page">
      <Link className="back-link" to={backHref}>
        {editing ? '← Voltar para detalhes' : '← Voltar para festas'}
      </Link>
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            {editing ? 'Atualize os dados' : 'Vamos planejar'}
          </p>
          <h1 className="page-title">
            {editing ? 'Editar festa' : 'Criar festa'}
          </h1>
          <p className="page-description">
            Preencha os dados do evento e escolha os serviços que farão parte
            dele.
          </p>
        </div>
      </div>

      <form className="party-form" onSubmit={handleSubmit}>
        <div className="form-fields">
          <label className="form-field">
            <span>Nome da festa</span>
            <input
              autoComplete="off"
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex.: Aniversário da Marina"
              required
              value={title}
            />
          </label>

          <label className="form-field">
            <span>Organizador</span>
            <input
              autoComplete="name"
              maxLength={120}
              onChange={(event) => setAuthor(event.target.value)}
              placeholder="Nome de quem está organizando"
              required
              value={author}
            />
          </label>

          <label className="form-field">
            <span>Descrição</span>
            <textarea
              maxLength={2000}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Conte um pouco sobre o evento"
              required
              rows={4}
              value={description}
            />
          </label>

          <label className="form-field">
            <span>Orçamento (R$)</span>
            <input
              inputMode="decimal"
              min="0"
              onChange={(event) => setBudget(event.target.value)}
              placeholder="0,00"
              required
              step="0.01"
              type="number"
              value={budget}
            />
          </label>
        </div>

        <fieldset className="service-picker">
          <legend>Serviços para a festa</legend>
          <p className="form-hint">
            Selecione um ou mais serviços cadastrados.
          </p>
          {servicesLoading && (
            <p className="inline-state" role="status">
              Carregando serviços...
            </p>
          )}
          {!servicesLoading && servicesError && (
            <p className="inline-state error-text" role="alert">
              {servicesError}
            </p>
          )}
          {!servicesLoading && !servicesError && services.length === 0 && (
            <p className="inline-state">
              Nenhum serviço disponível no momento. Você pode cadastrar a festa
              sem serviços.
            </p>
          )}
          {!servicesLoading && !servicesError && services.length > 0 && (
            <div className="service-grid">
              {services.map((service) => (
                <label
                  className={`service-option${selectedServices.includes(service.id) ? ' selected' : ''}`}
                  key={service.id}
                >
                  <input
                    checked={selectedServices.includes(service.id)}
                    onChange={() => toggleService(service.id)}
                    type="checkbox"
                    value={service.id}
                  />
                  <span className="service-option-copy">
                    <strong>{service.name}</strong>
                    <span>{service.description}</span>
                  </span>
                  <span className="service-price">
                    {currency.format(service.price)}
                  </span>
                </label>
              ))}
            </div>
          )}
        </fieldset>

        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}
        <div className="form-actions">
          <Link className="cancel-link" to={backHref}>
            Cancelar
          </Link>
          <button
            className="button-link"
            disabled={submitting || servicesLoading}
            type="submit"
          >
            {submitting
              ? 'Salvando...'
              : editing
                ? 'Salvar alterações'
                : 'Cadastrar festa'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default PartyForm
