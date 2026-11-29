import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useCarrito } from '../context/CarritoContext';
import { calcularEnvio } from '../lib/envio';
import { crearPedido } from '../services/pedidos';
import type { ItemPedido } from '../types/Pedido';
import { useAuth } from '../context/AuthContext';

export function PaginaCheckout() {
  const { items, subtotal, vaciar } = useCarrito();
  const navigate = useNavigate();
  const [cliente, setCliente] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [metodoPago, setMetodoPago] = useState('Tarjeta');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const {sesion} =useAuth();
  const envio = calcularEnvio(subtotal);
  const total = subtotal + envio;

  if (items.length === 0) {
    return (
      <section className="text-center py-5">
        <h1 className="h3 mb-3">No hay productos para pagar</h1>
        <Link to="/" className="btn btn-rojo">Volver a la tienda</Link>
      </section>
    );
  }

  async function confirmar(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!cliente.trim() || !email.trim() || !direccion.trim()) {
      setError('Completa nombre, email y dirección.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('El email no es válido.');
      return;
    }
    const itemsPedido: ItemPedido[] = items.map((i) => ({
      id: i.producto.id,
      nombre: i.producto.nombre,
      precio: i.producto.precio,
      cantidad: i.cantidad,
    }));
    setEnviando(true);
    try {
      const pedido = await crearPedido({
        usuario: sesion?.usuario ?? 'invitado',
        estado:'pendiente',
        cliente: cliente.trim(),
        email: email.trim(),
        direccion: direccion.trim(),
        metodoPago,
        items: itemsPedido,
        subtotal,
        envio,
        total,
        fecha: new Date().toISOString(),
      });
      vaciar();
      navigate('/gracias', { state: { pedido } });
    } catch {
      setError('No se pudo registrar el pedido. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section>
      <h1 className="h3 mb-4">Checkout</h1>
      <div className="row g-4">
        <div className="col-lg-7">
          <form className="panel-form p-4" onSubmit={confirmar}>
            <h2 className="h5 mb-3">Datos de envío</h2>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="mb-3">
              <label className="form-label" htmlFor="cliente">Nombre completo</label>
              <input id="cliente" className="form-control" value={cliente} onChange={(e) => setCliente(e.target.value)} maxLength={80} />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email</label>
              <input id="email" type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={120} />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="direccion">Dirección</label>
              <input id="direccion" className="form-control" value={direccion} onChange={(e) => setDireccion(e.target.value)} maxLength={160} />
            </div>
            <div className="mb-4">
              <label className="form-label" htmlFor="metodoPago">Método de pago</label>
              <select id="metodoPago" className="form-select" value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                <option>Tarjeta</option>
                <option>Transferencia</option>
                <option>Contra entrega</option>
              </select>
            </div>
            <button type="submit" className="btn btn-rojo w-100" disabled={enviando}>
              {enviando ? 'Procesando...' : 'Confirmar pedido'}
            </button>
            <Link to="/carrito" className="btn btn-outline-secondary w-100 mt-2">Volver al carrito</Link>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="card-admin p-4">
            <h2 className="h5 mb-3">Tu pedido</h2>
            <ul className="list-unstyled mb-3">
              {items.map((i) => (
                <li key={i.producto.id} className="d-flex justify-content-between small mb-2">
                  <span>{i.producto.nombre} × {i.cantidad}</span>
                  <span>${(i.producto.precio * i.cantidad).toLocaleString('es-CL')}</span>
                </li>
              ))}
            </ul>
            <hr />
            <div className="d-flex justify-content-between mb-2">
              <span>Subtotal</span>
              <span>${subtotal.toLocaleString('es-CL')}</span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span>Envío</span>
              <span>{envio === 0 ? 'Gratis' : `$${envio.toLocaleString('es-CL')}`}</span>
            </div>
            <div className="d-flex justify-content-between fw-bold fs-5">
              <span>Total</span>
              <span>${total.toLocaleString('es-CL')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
