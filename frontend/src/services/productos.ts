import { apiFetch } from './api';
import type { Producto, NuevoProducto } from '../types/Producto';

export function obtenerProductos(): Promise<Producto[]> {
  return apiFetch<Producto[]>('/productos');
}

export function crearProducto(nuevo: NuevoProducto): Promise<Producto> {
  return apiFetch<Producto>('/productos', {
    method: 'POST',
    body: JSON.stringify(nuevo),
  });
}

export function actualizarProducto(
  id: number,
  datos: NuevoProducto,
): Promise<Producto> {
  return apiFetch<Producto>(`/productos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
}

export function eliminarProducto(id: number): Promise<void> {
  return apiFetch<void>(`/productos/${id}`, { method: 'DELETE' });
}
