import { apiFetch } from './api';
import type {
  ActualizarUsuario,
  CambiarClave,
  CrearUsuario,
  RegistroUsuario,
  Usuario,
} from '../types/Usuario';

export function obtenerUsuarios(): Promise<Usuario[]> {
  return apiFetch<Usuario[]>('/usuarios');
}

export function registrarUsuario(datos: RegistroUsuario): Promise<Usuario> {
  return apiFetch<Usuario>('/auth/registro', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function crearUsuario(datos: CrearUsuario): Promise<Usuario> {
  return apiFetch<Usuario>('/usuarios', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function actualizarUsuario(
  id: number,
  datos: ActualizarUsuario,
): Promise<Usuario> {
  return apiFetch<Usuario>(`/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
}

export function cambiarEstadoUsuario(
  id: number,
  activo: boolean,
): Promise<Usuario> {
  return apiFetch<Usuario>(`/usuarios/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ activo }),
  });
}

export function cambiarRolUsuario(
  id: number,
  rol: 'admin' | 'user',
): Promise<Usuario> {
  return apiFetch<Usuario>(`/usuarios/${id}/rol`, {
    method: 'PATCH',
    body: JSON.stringify({ rol }),
  });
}

export function resetearClaveUsuario(id: number, clave: string): Promise<void> {
  return apiFetch<void>(`/usuarios/${id}/clave`, {
    method: 'PUT',
    body: JSON.stringify({ clave }),
  });
}

export function eliminarUsuario(id: number): Promise<void> {
  return apiFetch<void>(`/usuarios/${id}`, { method: 'DELETE' });
}

export function cambiarMiClave(datos: CambiarClave): Promise<void> {
  return apiFetch<void>('/auth/me/clave', {
    method: 'PUT',
    body: JSON.stringify(datos),
  });
}
