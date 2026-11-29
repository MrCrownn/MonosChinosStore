import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Usuario, UsuarioFormData } from '../../types/Usuario';

interface Props {
  usuarioInicial: Usuario | null;
  onGuardar: (datos: UsuarioFormData) => Promise<boolean>;
  onCancelar: () => void;
}

export function FormularioUsuario({ usuarioInicial, onGuardar, onCancelar }: Props) {
  const esEdicion = usuarioInicial !== null;

  const [usuario, setUsuario] = useState(usuarioInicial?.usuario ?? '');
  const [nombre, setNombre] = useState(usuarioInicial?.nombre ?? '');
  const [email, setEmail] = useState(usuarioInicial?.email ?? '');
  const [rol, setRol] = useState<'admin' | 'user'>(usuarioInicial?.rol ?? 'user');
  const [activo, setActivo] = useState(usuarioInicial?.activo ?? true);
  const [clave, setClave] = useState('');
  const [confirmarClave, setConfirmarClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function manejarSubmit(e: FormEvent) {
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
    if (!esEdicion) {
      if (clave.length < 6) {
        setError('La clave debe tener al menos 6 caracteres.');
        return;
      }
      if (clave !== confirmarClave) {
        setError('Las claves no coinciden.');
        return;
      }
    }

    setEnviando(true);
    try {
      const ok = await onGuardar({
        usuario: usuarioLimpio,
        nombre: nombreLimpio,
        email: emailLimpio,
        rol,
        activo,
        clave: esEdicion ? undefined : clave,
      });
      if (!ok) {
        setError('No se pudo guardar el usuario.');
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="panel-form mb-4 p-3 p-md-4">
      <h2 className="h5 mb-3">
        {esEdicion ? `Editar usuario: ${usuarioInicial.usuario}` : 'Nuevo usuario'}
      </h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={manejarSubmit}>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="usuarioUsuario">Usuario</label>
            <input
              id="usuarioUsuario"
              className="form-control"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              maxLength={30}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label" htmlFor="usuarioNombre">Nombre completo</label>
            <input
              id="usuarioNombre"
              className="form-control"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={120}
              autoComplete="name"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label" htmlFor="usuarioEmail">Email</label>
            <input
              id="usuarioEmail"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={160}
              autoComplete="email"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label" htmlFor="usuarioRol">Rol</label>
            <select
              id="usuarioRol"
              className="form-select"
              value={rol}
              onChange={(e) => setRol(e.target.value as 'admin' | 'user')}
            >
              <option value="user">Usuario</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          {!esEdicion && (
            <>
              <div className="col-md-4">
                <label className="form-label" htmlFor="usuarioClave">Clave</label>
                <input
                  id="usuarioClave"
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
              <div className="col-md-4">
                <label className="form-label" htmlFor="usuarioClave2">Repetir clave</label>
                <input
                  id="usuarioClave2"
                  type="password"
                  className="form-control"
                  value={confirmarClave}
                  onChange={(e) => setConfirmarClave(e.target.value)}
                  minLength={6}
                  maxLength={64}
                  autoComplete="new-password"
                  required
                />
              </div>
            </>
          )}

          <div className="col-md-4 d-flex align-items-end">
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="usuarioActivo"
                checked={activo}
                onChange={(e) => setActivo(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="usuarioActivo">
                Cuenta activa
              </label>
            </div>
          </div>
        </div>

        {esEdicion && (
          <p className="small text-muted mt-3 mb-0">
            Para cambiar la contraseña usa el botón <strong>Clave</strong> en la tabla.
          </p>
        )}

        <div className="mt-3 d-flex gap-2">
          <button type="submit" className="btn btn-rojo" disabled={enviando}>
            {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear usuario'}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
