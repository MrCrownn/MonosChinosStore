import { Link, useNavigate } from 'react-router';
import { useCarrito } from '../context/CarritoContext';
import { calcularEnvio } from '../lib/envio';

export function PaginaCarrito() {
  const { items, subtotal, cambiarCantidad, quitar, vaciar } = useCarrito();
  const navigate = useNavigate();
  const envio = calcularEnvio(subtotal);
  const total = subtotal + envio;

  if (items.length === 0) {
    return (
      <section className="text-center py-5">
        <h1 className="h3 mb-3">Tu carrito está vacío</h1>
        <p className="text-muted mb-4">Agrega productos desde el catálogo para continuar.</p>
        <Link to="/" className="btn btn-rojo">Volver a la tienda</Link>
      </section>
    );
  }

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Mi carrito</h1>
        <button className="btn btn-outline-secondary btn-sm" onClick={vaciar}>Vaciar carrito</button>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="tabla-admin">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th className="text-end">Precio</th>
                    <th className="text-center">Cantidad</th>
                    <th className="text-end">Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.producto.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={item.producto.img}
                            alt={item.producto.nombre}
                            style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6 }}
                          />
                          <div>
                            <div className="fw-semibold">{item.producto.nombre}</div>
                            <div className="small text-muted">{item.producto.codigo}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-end">${item.producto.precio.toLocaleString('es-CL')}</td>
                      <td className="text-center" style={{ minWidth: 130 }}>
                        <div className="btn-group" role="group">
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => cambiarCantidad(item.producto.id, item.cantidad - 1)}>-</button>
                          <button className="btn btn-sm btn-outline-secondary disabled">{item.cantidad}</button>
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => cambiarCantidad(item.producto.id, item.cantidad + 1)}>+</button>
                        </div>
                      </td>
                      <td className="text-end fw-semibold">${(item.producto.precio * item.cantidad).toLocaleString('es-CL')}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-rojo" onClick={() => quitar(item.producto.id)}>Quitar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card-admin p-4">
            <h2 className="h5 mb-3">Resumen</h2>
            <div className="d-flex justify-content-between mb-2">
              <span>Subtotal</span>
              <span>${subtotal.toLocaleString('es-CL')}</span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span>Envío</span>
              <span>{envio === 0 ? 'Gratis' : `$${envio.toLocaleString('es-CL')}`}</span>
            </div>
            <hr />
            <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
              <span>Total</span>
              <span>${total.toLocaleString('es-CL')}</span>
            </div>
            <button className="btn btn-rojo w-100" onClick={() => navigate('/checkout')}>Ir a checkout</button>
            <Link to="/" className="btn btn-outline-secondary w-100 mt-2">Seguir comprando</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
