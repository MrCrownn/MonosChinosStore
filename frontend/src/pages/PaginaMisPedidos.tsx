import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { obtenerMisPedidos } from '../services/pedidos';
import type { Pedido } from '../types/Pedido';
import { CLASE_ESTADO, ETIQUETA_ESTADO, estadoDe, formatearFecha } from '../lib/pedidos';

export function PaginaMisPedidos() {
  const { sesion } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerMisPedidos()
      .then((data) => setPedidos(data))
      .catch(() => setError('No se pudieron cargar tus pedidos.'))
      .finally(() => setCargando(false));
  }, []);

  const mios = [...pedidos].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
  );

  if (cargando) {
    return <p className="text-center text-muted py-4">Cargando tus pedidos...</p>;
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 mb-0">Mis pedidos</h1>
        <span className="text-muted small">
          {mios.length} pedido(s) de <strong>{sesion?.usuario}</strong>
        </span>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {mios.length === 0 && (
        <section className="text-center py-5">
          <p className="display-6 mb-2">📦</p>
          <h2 className="h5 mb-2">Todavía no tienes pedidos</h2>
          <p className="text-muted mb-4">
            Cuando compres algo, aparecerá aquí con su detalle y estado.
          </p>
          <Link to="/" className="btn btn-rojo">Ir a la tienda</Link>
        </section>
      )}

      {mios.map((p) => {
        const estado = estadoDe(p);
        return (
          <div className="card card-admin mb-3" key={p.id}>
            <div className="card-body">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h2 className="h6 mb-1">Pedido #{p.id}</h2>
                  <div className="small text-muted">
                    {formatearFecha(p.fecha)} · {p.metodoPago}
                  </div>
                </div>
                <span className={`badge ${CLASE_ESTADO[estado]}`}>
                  {ETIQUETA_ESTADO[estado]}
                </span>
              </div>

              <div className="table-responsive">
                <table className="table table-sm align-middle mb-2">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th className="text-center">Cantidad</th>
                      <th className="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.items.map((i) => (
                      <tr key={`${p.id}-${i.id}`}>
                        <td className="small">{i.nombre}</td>
                        <td className="text-center small">{i.cantidad}</td>
                        <td className="text-end small">
                          ${(i.precio * i.cantidad).toLocaleString('es-CL')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                <span className="text-muted">Envío a: {p.direccion}</span>
                <span className="fw-bold">Total ${p.total.toLocaleString('es-CL')}</span>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
