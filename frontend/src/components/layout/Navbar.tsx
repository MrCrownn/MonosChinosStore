import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useCarrito } from '../../context/CarritoContext';

export function Navbar() {
  const { sesion, cerrarSesion } = useAuth();
  const { cantidadTotal } = useCarrito();
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate('/');
  }

  return (
    <nav className="navbar navbar-expand navbar-mcs">
      <div className="container flex-wrap">
        <Link className="navbar-brand me-auto" to="/">
          <span className="brand-accent">Monos</span> Chinos Store
        </Link>

        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
          <li className="nav-item">
            <NavLink to="/" end className="nav-link">Tienda</NavLink>
          </li>
          <li className="nav-item">
            <a className="nav-link" href="#categorias">Categorías</a>
          </li>
        </ul>

        <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center" id="navSesion">
          <li className="nav-item me-lg-2">
            <Link className="nav-link position-relative" to="/carrito">
              Carrito
              {cantidadTotal > 0 && (
                <span className="badge rounded-pill bg-danger ms-1">{cantidadTotal}</span>
              )}
            </Link>
          </li>

          {sesion && (
            <li className="nav-item me-lg-2">
              <Link className="nav-link" to="/mis-pedidos">Mis pedidos</Link>
            </li>
          )}

          {!sesion ? (
            <li className="nav-item">
              <Link className="btn btn-outline-rojo btn-sm-custom" to="/login">Ingresar</Link>
            </li>
          ) : (
            <>
              {sesion.rol === 'admin' && (
                <li className="nav-item me-lg-2">
                  <Link className="nav-link" to="/productos">Panel admin</Link>
                </li>
              )}
              <li className="nav-item">
                <span className="nav-link disabled text-muted">{sesion.nombre}</span>
              </li>
              <li className="nav-item">
                <button className="btn btn-outline-rojo btn-sm-custom" onClick={salir}>Salir</button>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
