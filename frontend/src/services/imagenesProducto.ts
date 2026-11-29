import { apiFetch } from './api';
import type { ImagenProducto, NuevaImagenProducto } from '../types/ImagenProducto';

export function obtenerImagenesProducto(productoId: number): Promise<ImagenProducto[]> {
  return apiFetch<ImagenProducto[]>(`/productos/${productoId}/imagenes`);
}

export function crearImagenProducto(
  productoId: number,
  datos: NuevaImagenProducto,
): Promise<ImagenProducto> {
  return apiFetch<ImagenProducto>(`/productos/${productoId}/imagenes`, {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function actualizarImagenProducto(
  productoId: number,
  imagenId: number,
  datos: NuevaImagenProducto,
): Promise<ImagenProducto> {
  return apiFetch<ImagenProducto>(`/productos/${productoId}/imagenes/${imagenId}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
}

export function eliminarImagenProducto(
  productoId: number,
  imagenId: number,
): Promise<void> {
  return apiFetch<void>(`/productos/${productoId}/imagenes/${imagenId}`, {
    method: 'DELETE',
  });
}
