export interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'user';
  activo: boolean;
  fechaRegistro?: string | null;
}

export interface RegistroUsuario {
  usuario: string;
  nombre: string;
  email: string;
  clave: string;
}

export interface CrearUsuario extends RegistroUsuario {
  rol: 'admin' | 'user';
  activo: boolean;
}

export interface ActualizarUsuario {
  usuario: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'user';
  activo: boolean;
}

export interface UsuarioFormData {
  usuario: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'user';
  activo: boolean;
  clave?: string;
}

export interface CambiarClave {
  actual: string;
  nueva: string;
}

export interface Sesion {
  id: number;
  usuario: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'user';
  expira: number;
}
