import { apiFetch } from './api';
import type { Categoria, NuevaCategoria } from '../types/Categoria';

export function obtenerCategorias(): Promise<Categoria[]> {
  return apiFetch<Categoria[]>('/categorias');
}

export function crearCategoria(nueva: NuevaCategoria): Promise<Categoria> {
  return apiFetch<Categoria>('/categorias', {
    method: 'POST',
    body: JSON.stringify(nueva),
  });
}

export function actualizarCategoria(
  id: number,
  datos: NuevaCategoria,
): Promise<Categoria> {
  return apiFetch<Categoria>(`/categorias/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
}

export function eliminarCategoria(id: number): Promise<void> {
  return apiFetch<void>(`/categorias/${id}`, { method: 'DELETE' });
}
