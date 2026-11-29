import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Sesion } from '../types/Usuario';
import { limpiarToken, tokenActual } from '../services/api';
import { obtenerUsuarioActual } from '../services/auth';

const KEY_SESION = 'mcs_sesion';
const DURACION_POR_DEFECTO_MS = 30 * 60 * 1000;

/**
 * Lee la expiración real del JWT (claim `exp`) para no depender de un valor
 * guardado que podría estar desactualizado.
 */
function expiracionDelToken(token: string): number {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const relleno = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(relleno)) as { exp?: number };

    if (typeof payload.exp === 'number') {
      return payload.exp * 1000;
    }
  } catch {
    // Si el token no se puede leer, se usa la duración por defecto.
  }

  return Date.now() + DURACION_POR_DEFECTO_MS;
}

function leerSesion(): Sesion | null {
  try {
    if (!tokenActual()) {
      sessionStorage.removeItem(KEY_SESION);
      return null;
    }

    const sesion = JSON.parse(
      sessionStorage.getItem(KEY_SESION) || 'null',
    ) as Sesion | null;

    if (!sesion || !sesion.usuario || !sesion.rol) {
      return null;
    }

    // Si la fecha guardada ya pasó, se descarta la sesión. El token se valida
    // contra el backend, que es la fuente de verdad.
    if (sesion.expira && Date.now() > sesion.expira) {
      sessionStorage.removeItem(KEY_SESION);
      return null;
    }

    return sesion;
  } catch {
    return null;
  }
}

interface AuthValue {
  sesion: Sesion | null;
  iniciarSesion: (s: Sesion) => void;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => leerSesion());

  function iniciarSesion(s: Sesion) {
    sessionStorage.setItem(KEY_SESION, JSON.stringify(s));
    setSesion(s);
  }

  function cerrarSesion() {
    limpiarToken();
    sessionStorage.removeItem(KEY_SESION);
    setSesion(null);
  }

  // Valida el token contra el backend al cargar la aplicación. Si el rol o los
  // datos del usuario cambiaron, actualiza la sesión local; si el token ya no
  // es válido, cierra la sesión.
  useEffect(() => {
    const token = tokenActual();
    if (!token) return;

    let activo = true;

    obtenerUsuarioActual()
      .then((usuario) => {
        if (!activo) return;

        const actualizada: Sesion = {
          id: usuario.id,
          usuario: usuario.usuario,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
          expira: expiracionDelToken(token),
        };

        sessionStorage.setItem(KEY_SESION, JSON.stringify(actualizada));
        setSesion(actualizada);
      })
      .catch(() => {
        if (!activo) return;

        limpiarToken();
        sessionStorage.removeItem(KEY_SESION);
        setSesion(null);
      });

    return () => {
      activo = false;
    };
  }, []);

  // apiFetch emite este evento cuando el backend responde 401 con un token
  // que ya no es válido (por ejemplo, si cambió APP_JWT_SECRET).
  useEffect(() => {
    function alExpirarSesion() {
      sessionStorage.removeItem(KEY_SESION);
      setSesion(null);
    }

    window.addEventListener('mcs:sesion-expirada', alExpirarSesion);
    return () => window.removeEventListener('mcs:sesion-expirada', alExpirarSesion);
  }, []);

  return (
    <AuthContext.Provider value={{ sesion, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth fuera de AuthProvider');
  return ctx;
}
