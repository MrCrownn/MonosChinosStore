import type { Pedido } from '../../types/Pedido';
import { estadoDe } from '../../lib/pedidos';

interface Props {
  pedidos: Pedido[];
}

export function MetricasPedidos({ pedidos }: Props) {
  const activos = pedidos.filter((p) => estadoDe(p) !== 'cancelado');
  const ingresos = activos.reduce((acc, p) => acc + p.total, 0);
  const ticket = activos.length > 0 ? Math.round(ingresos / activos.length) : 0;
  const pendientes = pedidos.filter((p) => estadoDe(p) === 'pendiente').length;

  return (
    <div className="row g-3 mb-4">
      <div className="col-6 col-md-3">
        <div className="card card-admin h-100">
          <div className="card-body">
            <div className="card-title">Pedidos</div>
            <div className="display-6 mb-0">{pedidos.length}</div>
            <div className="card-text">{pendientes} pendiente(s)</div>
          </div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card card-admin h-100">
          <div className="card-body">
            <div className="card-title">Ingresos</div>
            <div className="display-6 mb-0">${ingresos.toLocaleString('es-CL')}</div>
            <div className="card-text">sin contar cancelados</div>
          </div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card card-admin h-100">
          <div className="card-body">
            <div className="card-title">Ticket promedio</div>
            <div className="display-6 mb-0">${ticket.toLocaleString('es-CL')}</div>
            <div className="card-text">por pedido</div>
          </div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card card-admin h-100">
          <div className="card-body">
            <div className="card-title">Unidades vendidas</div>
            <div className="display-6 mb-0">
              {activos.reduce(
                (acc, p) => acc + p.items.reduce((a, i) => a + i.cantidad, 0),
                0,
              )}
            </div>
            <div className="card-text">productos despachados</div>
          </div>
        </div>
      </div>
    </div>
  );
}
