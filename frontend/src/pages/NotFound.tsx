import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <section className="hero-panel">
      <p className="eyebrow">Erro 404</p>
      <h1 className="page-title">Página não encontrada</h1>
      <p className="page-description">
        O endereço acessado não corresponde a uma página do PartyTime.
      </p>
      <Link className="button-link" to="/">
        Voltar ao início
      </Link>
    </section>
  )
}

export default NotFound
