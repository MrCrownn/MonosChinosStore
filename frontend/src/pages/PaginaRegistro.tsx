import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { registrarUsuario } from '../services/usuarios';

export function PaginaRegistro() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('mcs_sesion')) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  async function registrar(e: FormEvent) {
    e.preventDefault();
    setError('');

    const usuarioLimpio = usuario.trim();
    const nombreLimpio = nombre.trim();
    const emailLimpio = email.trim().toLowerCase();

    if (!usuarioLimpio || !nombreLimpio || !emailLimpio) {
      setError('Completa usuario, nombre y email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) {
      setError('El email no es válido.');
      return;
    }
    if (clave.length < 6) {
      setError('La clave debe tener al menos 6 caracteres.');
      return;
    }
    if (clave !== confirmar) {
      setError('Las claves no coinciden.');
      return;
    }

    setEnviando(true);
    try {
      await registrarUsuario({
        usuario: usuarioLimpio,
        nombre: nombreLimpio,
        email: emailLimpio,
        clave,
      });

      navigate('/login', {
        replace: true,
        state: { mensaje: 'Cuenta creada correctamente. Ya puedes iniciar sesión.' },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la cuenta.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="container py-5" style={{ maxWidth: 480 }}>
      <div className="login-card shadow-sm p-4 p-md-5">
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none">
            <span className="brand-accent" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Monos</span>
            <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--negro, #1a1a1a)' }}> Chinos Store</span>
          </Link>
        </div>
        <h1 className="h4 text-center mb-1">Crear cuenta</h1>
        <p className="text-center text-muted mb-4">
          Regístrate para revisar tus pedidos y comprar más rápido.
        </p>

        {error && <div className="alert alert-danger mb-3">{error}</div>}

        <form onSubmit={registrar}>
          <div className="mb-3">
            <label className="form-label" htmlFor="registroUsuario">Usuario</label>
            <input
              id="registroUsuario"
              className="form-control"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              maxLength={30}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="registroNombre">Nombre completo</label>
            <input
              id="registroNombre"
              className="form-control"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={120}
              autoComplete="name"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="registroEmail">Email</label>
            <input
              id="registroEmail"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={160}
              autoComplete="email"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="registroClave">Contraseña</label>
            <input
              id="registroClave"
              type="password"
              className="form-control"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              minLength={6}
              maxLength={64}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="registroClave2">Repetir contraseña</label>
            <input
              id="registroClave2"
              type="password"
              className="form-control"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              minLength={6}
              maxLength={64}
              autoComplete="new-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-rojo w-100 py-2" disabled={enviando}>
            {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="text-center small mt-3 mb-0">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-decoration-none">
            Inicia sesión
          </Link>
        </p>
      </div>

      <p className="text-center mt-4">
        <Link to="/" className="text-decoration-none text-muted small">
          Volver a la tienda
        </Link>
      </p>
    </main>
  );
}
