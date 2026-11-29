import { Link } from 'react-router';

export function PaginaNoEncontrada() {
  return (
    <section className="py-16 text-center">
      <p className="text-6xl font-extrabold text-red-500">404</p>
      <h1 className="mt-4 text-xl font-semibold text-slate-700">Esta página no existe.</h1>
      <Link to="/" className="mt-6 inline-block font-semibold text-red-600 hover:underline">
        Volver a la tienda
      </Link>
    </section>
  );
}
