import type { EstadoPedido } from '../types/Pedido';

export const ESTADOS: EstadoPedido[] = ['pendiente', 'enviado', 'entregado', 'cancelado'];

export const ETIQUETA_ESTADO: Record<EstadoPedido, string> = {
  pendiente: 'Pendiente',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export const CLASE_ESTADO: Record<EstadoPedido, string> = {
  pendiente: 'bg-warning text-dark',
  enviado: 'bg-info text-dark',
  entregado: 'bg-success',
  cancelado: 'bg-secondary',
};

export function estadoDe(pedido: { estado?: EstadoPedido }): EstadoPedido {
  return pedido.estado && ESTADOS.includes(pedido.estado) ? pedido.estado : 'pendiente';
}

export function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return 'Sin fecha';
  return fecha.toLocaleString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function totalItems(pedido: { items: { cantidad: number }[] }): number {
  return pedido.items.reduce((acc, i) => acc + i.cantidad, 0);
}
