import { apiFetch } from './api';

export interface UsuarioApi {
  id: number;
  usuario: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'user';
  activo: boolean;
}

export interface LoginRespuesta {
  token: string;
  tipo: string;
  expira: number;
  usuario: UsuarioApi;
}

/**
 * El backend acepta en el campo `usuario` tanto el nombre de usuario
 * como el correo electronico.
 */
export function loginApi(
  identificador: string,
  clave: string,
): Promise<LoginRespuesta> {
  return apiFetch<LoginRespuesta>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usuario: identificador, clave }),
  });
}

/** Devuelve el usuario dueño del token y su rol actual. */
export function obtenerUsuarioActual(): Promise<UsuarioApi> {
  return apiFetch<UsuarioApi>('/auth/me');
}
