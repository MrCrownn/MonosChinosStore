import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="footer-mcs">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="footer-brand">
              <span className="brand-accent">Monos</span> Chinos Store
            </div>
            <p>Tu tienda especializada en cultura japonesa. Figuras coleccionables, Manga original, CDs de J-Music/Visual Kei y Merchandising exclusivo.</p>
          </div>
          <div className="col-md-4">
            <h6>Enlaces rápidos</h6>
            <ul>
              <li><a href="#catalogo">Catálogo completo</a></li>
              <li><a href="#categorias">Categorías</a></li>
              <li><Link to="/login">Panel admin</Link></li>
            </ul>
          </div>
          <div className="col-md-4">
            <h6>Contacto</h6>
            <p className="mb-1"><strong>Email:</strong> info@monoschinosstore.cl</p>
            <p className="mb-1"><strong>Instagram:</strong> @monoschinosstore</p>
            <p className="mb-0"><strong>Chile</strong> — Despachos a todo el país</p>
          </div>
        </div>
        <hr className="footer-divider" />
        <p className="text-center footer-copyright mb-0">&copy; 2026 Monos Chinos Store. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
