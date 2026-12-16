import { NavLink, Outlet } from 'react-router-dom'

function AppLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="brand" to="/" aria-label="PartyTime, início">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span>PartyTime</span>
        </NavLink>
        <nav className="site-nav" aria-label="Navegação principal">
          <NavLink to="/" end>
            Início
          </NavLink>
          <NavLink to="/parties">Festas</NavLink>
          <NavLink className="nav-create" to="/parties/new">
            Criar festa
          </NavLink>
        </nav>
      </header>
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
