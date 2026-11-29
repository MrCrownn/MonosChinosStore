import { Fragment } from 'react';
import type { EstadoPedido, Pedido } from '../../types/Pedido';
import {
  CLASE_ESTADO,
  ESTADOS,
  ETIQUETA_ESTADO,
  estadoDe,
  formatearFecha,
  totalItems,
} from '../../lib/pedidos';

interface Props {
  pedidos: Pedido[];
  expandido: number | null;
  onToggle: (id: number) => void;
  onCambiarEstado: (id: number, estado: EstadoPedido) => void;
}

export function TablaPedidos({ pedidos, expandido, onToggle, onCambiarEstado }: Props) {
  if (pedidos.length === 0) {
    return (
      <div className="tabla-admin">
        <table className="table table-hover align-middle mb-0">
          <tbody>
            <tr>
              <td className="text-center py-4 text-muted" colSpan={8}>
                No hay pedidos que coincidan con la búsqueda.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="tabla-admin">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th style={{ width: 60 }}>#</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Usuario</th>
              <th className="text-center">Ítems</th>
              <th className="text-end">Total</th>
              <th>Estado</th>
              <th className="text-end">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((p) => {
              const estado = estadoDe(p);
              const abierto = expandido === p.id;
              return (
                <Fragment key={p.id}>
                  <tr>
                    <td className="fw-semibold">{p.id}</td>
                    <td className="small">{formatearFecha(p.fecha)}</td>
                    <td>
                      <div className="fw-semibold">{p.cliente}</div>
                      <div className="small text-muted">{p.email}</div>
                    </td>
                    <td className="small text-muted">{p.usuario || 'invitado'}</td>
                    <td className="text-center">{totalItems(p)}</td>
                    <td className="text-end fw-semibold">${p.total.toLocaleString('es-CL')}</td>
                    <td>
                      <div className="d-flex flex-column gap-1">
                        <span className={`badge ${CLASE_ESTADO[estado]}`}>
                          {ETIQUETA_ESTADO[estado]}
                        </span>
                        <select
                          className="form-select form-select-sm"
                          style={{ minWidth: 120 }}
                          value={estado}
                          onChange={(e) => onCambiarEstado(p.id, e.target.value as EstadoPedido)}
                          aria-label={`Estado del pedido ${p.id}`}
                        >
                          {ESTADOS.map((e) => (
                            <option key={e} value={e}>
                              {ETIQUETA_ESTADO[e]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-dorado"
                        onClick={() => onToggle(p.id)}
                      >
                        {abierto ? 'Ocultar' : 'Ver'}
                      </button>
                    </td>
                  </tr>
                  {abierto && (
                    <tr>
                      <td colSpan={8} className="bg-light">
                        <div className="p-2">
                          <div className="row g-3">
                            <div className="col-md-7">
                              <h3 className="h6 mb-2">Productos</h3>
                              <ul className="list-unstyled mb-0">
                                {p.items.map((i) => (
                                  <li
                                    key={`${p.id}-${i.id}`}
                                    className="d-flex justify-content-between small border-bottom py-1"
                                  >
                                    <span>
                                      {i.nombre} <span className="text-muted">× {i.cantidad}</span>
                                    </span>
                                    <span>${(i.precio * i.cantidad).toLocaleString('es-CL')}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="col-md-5">
                              <h3 className="h6 mb-2">Envío y pago</h3>
                              <p className="small mb-1">
                                <strong>Dirección:</strong> {p.direccion}
                              </p>
                              <p className="small mb-1">
                                <strong>Método de pago:</strong> {p.metodoPago}
                              </p>
                              <p className="small mb-1">
                                Subtotal: ${p.subtotal.toLocaleString('es-CL')}
                              </p>
                              <p className="small mb-1">
                                Envío: {p.envio === 0 ? 'Gratis' : `$${p.envio.toLocaleString('es-CL')}`}
                              </p>
                              <p className="small mb-0">
                                Total: ${p.total.toLocaleString('es-CL')}
                              </p>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
