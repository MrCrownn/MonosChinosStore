import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ApiError, guardarToken } from '../services/api';
import { loginApi } from '../services/auth';
import { useAuth } from '../context/AuthContext';

const KEY_INTENTOS = 'mcs_intentos';
const MAX_INTENTOS = 5;
const BLOQUEO_MS = 60000;

function bloqueoRestante(): number {
  try {
    const d = JSON.parse(localStorage.getItem(KEY_INTENTOS) || '{"n":0,"hasta":0}');
    return d.hasta > Date.now() ? Math.ceil((d.hasta - Date.now()) / 1000) : 0;
  } catch {
    return 0;
  }
}

function registrarFallo() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY_INTENTOS) || '{"n":0,"hasta":0}');
    d.n = (d.n || 0) + 1;
    if (d.n >= MAX_INTENTOS) {
      d.hasta = Date.now() + BLOQUEO_MS;
      d.n = 0;
    }
    localStorage.setItem(KEY_INTENTOS, JSON.stringify(d));
  } catch {
    // ignore
  }
}

export function PaginaLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSesion } = useAuth();
  const mensaje = (location.state as { mensaje?: string } | null)?.mensaje ?? '';
  const [identificador, setIdentificador] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [bloqueo, setBloqueo] = useState(0);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const guardada = sessionStorage.getItem('mcs_sesion');
    if (!guardada) return;

    try {
      const sesion = JSON.parse(guardada) as { rol?: string };
      navigate(sesion.rol === 'admin' ? '/productos' : '/', { replace: true });
    } catch {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const t = setInterval(() => setBloqueo(bloqueoRestante()), 1000);
    return () => clearInterval(t);
  }, []);

  function mostrarError(msg: string) {
    setError(msg);
  }

  async function entrar() {
    if (enviando) return;

    setError('');
    const espera = bloqueoRestante();
    if (espera > 0) {
      mostrarError(`Demasiados intentos fallidos. Espera ${espera} segundos.`);
      return;
    }

    const u = identificador.trim();
    if (!u || !clave) {
      mostrarError('Escribe tu usuario o correo y tu contraseña.');
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await loginApi(u, clave);

      guardarToken(respuesta.token);
      localStorage.removeItem(KEY_INTENTOS);

      iniciarSesion({
        id: respuesta.usuario.id,
        usuario: respuesta.usuario.usuario,
        nombre: respuesta.usuario.nombre,
        email: respuesta.usuario.email,
        rol: respuesta.usuario.rol,
        expira: respuesta.expira,
      });

      navigate(
        respuesta.usuario.rol === 'admin' ? '/productos' : '/',
        { replace: true },
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        registrarFallo();
        setClave('');
        setBloqueo(bloqueoRestante());
      }

      mostrarError(
        err instanceof Error ? err.message : 'No se pudo iniciar sesión.',
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="container py-5" style={{ maxWidth: 420 }}>
      <div className="login-card shadow-sm p-4 p-md-5">
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none">
            <span className="brand-accent" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Monos</span>
            <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--negro, #1a1a1a)' }}> Chinos Store</span>
          </Link>
        </div>
        <h1 className="h4 text-center mb-1">Iniciar sesión</h1>
        <p className="text-center text-muted mb-4">
          Ingresa con tu usuario o correo y tu contraseña
        </p>

        {mensaje && <div className="alert alert-success mb-3">{mensaje}</div>}
        {error && <div className="alert alert-danger mb-3">{error}</div>}
        {bloqueo > 0 && !error && (
          <div className="alert alert-warning mb-3">Bloqueado por {bloqueo}s</div>
        )}

        <div className="mb-3">
          <label htmlFor="usuario" className="form-label">Usuario o correo</label>
          <input
            type="text"
            className="form-control"
            id="usuario"
            maxLength={160}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            placeholder="admin o admin@demo.cl"
            value={identificador}
            onChange={(e) => setIdentificador(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const el = document.getElementById('clave') as HTMLInputElement | null;
                el?.focus();
              }
            }}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="clave" className="form-label">Contraseña</label>
          <input
            type="password"
            className="form-control"
            id="clave"
            maxLength={64}
            autoComplete="current-password"
            placeholder="Tu contraseña"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void entrar();
            }}
          />
        </div>
        <button
          type="button"
          className="btn btn-rojo w-100 py-2"
          id="btnEntrar"
          onClick={() => void entrar()}
          disabled={enviando}
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="text-center small mt-3 mb-0">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="text-decoration-none">
            Crear cuenta
          </Link>
        </p>

        {/* Solo en desarrollo: en el sitio publicado no se muestran credenciales. */}
        {import.meta.env.DEV && (
          <>
            <hr className="my-4" />
            <p className="small text-center text-muted mb-0">
              Cuentas de prueba:<br />
              <code>admin / Admin123</code> — administrador<br />
              <code>admin@demo.cl / Admin123</code> — administrador por correo<br />
              <code>ncorona / 12345678</code> — usuario<br />
              <code>igarin / 12345678</code> — usuario deshabilitado
            </p>
          </>
        )}
      </div>

      <p className="text-center mt-4">
        <Link to="/" className="text-decoration-none text-muted small">
          Volver a la tienda
        </Link>
      </p>
    </main>
  );
}
