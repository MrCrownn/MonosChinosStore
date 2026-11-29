import { apiFetch } from './api';
import type { EstadoPedido, NuevoPedido, Pedido } from '../types/Pedido';

export function crearPedido(nuevo: NuevoPedido): Promise<Pedido> {
  return apiFetch<Pedido>('/pedidos', {
    method: 'POST',
    body: JSON.stringify(nuevo),
  });
}

export function obtenerPedidos(): Promise<Pedido[]> {
  return apiFetch<Pedido[]>('/pedidos');
}

export function obtenerMisPedidos(): Promise<Pedido[]> {
  return apiFetch<Pedido[]>('/pedidos/mios');
}

export function actualizarEstadoPedido(
  id: number,
  estado: EstadoPedido,
): Promise<Pedido> {
  return apiFetch<Pedido>(`/pedidos/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
}
