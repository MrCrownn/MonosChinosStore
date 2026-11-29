import { Link, useLocation } from 'react-router';
import type { Pedido } from '../types/Pedido';

export function PaginaGracias() {
  const location = useLocation();
  const pedido = (location.state as { pedido?: Pedido } | null)?.pedido;

  return (
    <section className="text-center py-5">
      <p className="display-4 mb-2">🎉</p>
      <h1 className="h3 mb-3">¡Gracias por tu compra!</h1>
      {pedido ? (
        <>
          <p className="text-muted mb-1">Pedido <strong>#{pedido.id}</strong> registrado correctamente.</p>
          <p className="text-muted mb-4">Total pagado: <strong>${pedido.total.toLocaleString('es-CL')}</strong></p>
        </>
      ) : (
        <p className="text-muted mb-4">Tu pedido fue registrado correctamente.</p>
      )}
      <Link to="/" className="btn btn-rojo">Volver a la tienda</Link>
    </section>
  );
}
