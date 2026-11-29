const KEY_TOKEN = 'mcs_token';

// En producción el frontend vive en S3 y el backend en la EC2: son orígenes
// distintos, así que la URL del API se fija al compilar con VITE_API_URL.
// En desarrollo queda vacío y se usa el proxy de vite.config.ts.
// Acepta tanto "http://IP" como "http://IP/api" (esta última es la forma
// que usa el repositorio de referencia del profe).
const API_BASE = (import.meta.env.VITE_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.status = status;
  }
}

export function guardarToken(token: string) {
  sessionStorage.setItem(KEY_TOKEN, token);
}

export function limpiarToken() {
  sessionStorage.removeItem(KEY_TOKEN);
}

export function tokenActual(): string | null {
  return sessionStorage.getItem(KEY_TOKEN);
}

async function mensajeDeError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as {
      mensaje?: string;
      errores?: Record<string, string>;
    };

    if (data.errores) {
      const detalle = Object.values(data.errores).join(' ');
      if (detalle) return `${data.mensaje ?? 'Datos inválidos'}: ${detalle}`;
    }

    return data.mensaje ?? `Error ${res.status}`;
  } catch {
    return `Error ${res.status}`;
  }
}

export async function apiFetch<T>(
  ruta: string,
  opciones: RequestInit = {},
): Promise<T> {
  const headers = new Headers(opciones.headers);
  const esFormData = opciones.body instanceof FormData;

  if (opciones.body && !esFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = tokenActual();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}/api${ruta}`, { ...opciones, headers });

  // Token vencido o secreto JWT cambiado: cerramos la sesión en el cliente.
  if (res.status === 401 && token) {
    limpiarToken();
    window.dispatchEvent(new Event('mcs:sesion-expirada'));
  }

  if (!res.ok) {
    throw new ApiError(res.status, await mensajeDeError(res));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
