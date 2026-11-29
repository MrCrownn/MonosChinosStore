import { Link } from 'react-router';

export function NavbarSimple() {
  return (
    <nav className="navbar navbar-mcs">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <span className="brand-accent">Monos</span> Chinos Store
        </Link>
      </div>
    </nav>
  );
}
