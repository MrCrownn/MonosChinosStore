import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

export function NavbarAdmin() {
  const { sesion, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate('/login');
  }

  return (
    <nav className="navbar navbar-mcs">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <span className="brand-accent">Monos</span> Chinos Store
        </Link>

        <div className="d-flex align-items-center gap-3">
          <NavLink to="/productos" className="nav-link d-none d-md-inline">Productos</NavLink>
          <NavLink to="/categorias" className="nav-link d-none d-md-inline">Categorías</NavLink>
          <NavLink to="/pedidos" className="nav-link d-none d-md-inline">Pedidos</NavLink>
          <NavLink to="/usuarios" className="nav-link d-none d-lg-inline">Usuarios</NavLink>
          <NavLink to="/auditoria" className="nav-link d-none d-lg-inline">Auditoría</NavLink>
          <span className="badge-admin">{sesion?.rol === 'admin' ? 'Admin' : sesion?.rol}</span>
          <span className="small text-muted">{sesion?.usuario}</span>
          <button className="btn btn-outline-rojo btn-sm-custom" onClick={salir}>Cerrar sesión</button>
        </div>
      </div>
    </nav>
  );
}
