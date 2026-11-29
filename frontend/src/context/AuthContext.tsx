import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Sesion } from '../types/Usuario';
import { limpiarToken } from '../services/api';

const KEY_SESION = 'mcs_sesion';

function leerSesion(): Sesion | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY_SESION) || 'null');
    if (!s || !s.usuario || !s.rol) return null;
    if (s.expira && Date.now() > s.expira) {
      sessionStorage.removeItem(KEY_SESION);
      limpiarToken();
      return null;
    }
    return s;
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
