import { Link } from 'react-router-dom'

function Home() {
  return (
    <section className="hero-panel">
      <p className="eyebrow">Organize bons momentos</p>
      <h1 className="page-title">Sua próxima festa começa aqui.</h1>
      <p className="page-description">
        Consulte as festas cadastradas e encontre os detalhes de cada evento em
        um só lugar.
      </p>
      <Link className="button-link" to="/parties">Ver festas</Link>
    </section>
  )
}

export default Home
