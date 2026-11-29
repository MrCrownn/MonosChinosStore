import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { Usuario, UsuarioFormData } from '../../types/Usuario';
import {
  actualizarUsuario,
  cambiarEstadoUsuario,
  cambiarRolUsuario,
  crearUsuario,
  eliminarUsuario,
  obtenerUsuarios,
  resetearClaveUsuario,
} from '../../services/usuarios';
import { FormularioUsuario } from '../../components/admin/FormularioUsuario';
import { TablaUsuarios } from '../../components/admin/TablaUsuarios';

export function PaginaUsuarios() {
  const { sesion } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState<{ msg: string; tipo: string } | null>(null);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [mostrandoForm, setMostrandoForm] = useState(false);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    cargar();
  }, []);

  function cargar() {
    setCargando(true);
    obtenerUsuarios()
      .then(setUsuarios)
      .catch(() => setError('No se pudieron cargar los usuarios.'))
      .finally(() => setCargando(false));
  }

  function mostrarAviso(msg: string, tipo: string) {
    setAviso({ msg, tipo });
    setTimeout(() => setAviso(null), 4000);
  }

  function abrirNuevo() {
    setEditando(null);
    setMostrandoForm(true);
    setFormKey((k) => k + 1);
  }

  function abrirEditar(usuario: Usuario) {
    setEditando(usuario);
    setMostrandoForm(true);
    setFormKey((k) => k + 1);
  }

  function cerrarForm() {
    setMostrandoForm(false);
    setEditando(null);
  }

  async function guardar(datos: UsuarioFormData): Promise<boolean> {
    setError('');
    try {
      if (editando) {
        const actualizado = await actualizarUsuario(editando.id, {
          usuario: datos.usuario,
          nombre: datos.nombre,
          email: datos.email,
          rol: datos.rol,
          activo: datos.activo,
        });
        setUsuarios((prev) => prev.map((u) => (u.id === editando.id ? actualizado : u)));
        mostrarAviso('Usuario actualizado correctamente', 'success');
      } else {
        if (!datos.clave) {
          setError('La clave es obligatoria para crear un usuario.');
          return false;
        }
        const creado = await crearUsuario({
          usuario: datos.usuario,
          nombre: datos.nombre,
          email: datos.email,
          clave: datos.clave,
          rol: datos.rol,
          activo: datos.activo,
        });
        setUsuarios((prev) => [...prev, creado]);
        mostrarAviso('Usuario creado correctamente', 'success');
      }
      cerrarForm();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el usuario.');
      return false;
    }
  }

  async function alternarEstado(usuario: Usuario) {
    setError('');
    try {
      const actualizado = await cambiarEstadoUsuario(usuario.id, !usuario.activo);
      setUsuarios((prev) => prev.map((u) => (u.id === usuario.id ? actualizado : u)));
      mostrarAviso(
        actualizado.activo ? 'Usuario activado' : 'Usuario desactivado',
        'success',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar el estado.');
    }
  }

  async function cambiarRol(usuario: Usuario, rol: 'admin' | 'user') {
    if (usuario.rol === rol) return;
    setError('');
    try {
      const actualizado = await cambiarRolUsuario(usuario.id, rol);
      setUsuarios((prev) => prev.map((u) => (u.id === usuario.id ? actualizado : u)));
      mostrarAviso('Rol actualizado correctamente', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar el rol.');
    }
  }

  async function resetearClave(usuario: Usuario) {
    const nueva = window.prompt(`Nueva clave para "${usuario.usuario}":`);
    if (nueva === null) return;
    if (nueva.length < 6) {
      setError('La clave debe tener al menos 6 caracteres.');
      return;
    }

    setError('');
    try {
      await resetearClaveUsuario(usuario.id, nueva);
      mostrarAviso(`Clave de ${usuario.usuario} actualizada`, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la clave.');
    }
  }

  async function eliminar(usuario: Usuario) {
    if (!window.confirm(`¿Eliminar la cuenta "${usuario.usuario}"?`)) return;

    setError('');
    try {
      await eliminarUsuario(usuario.id);
      setUsuarios((prev) => prev.filter((u) => u.id !== usuario.id));
      mostrarAviso('Usuario eliminado', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el usuario.');
    }
  }

  const activos = usuarios.filter((u) => u.activo).length;
  const admins = usuarios.filter((u) => u.rol === 'admin').length;

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Usuarios</h1>
          <p className="text-muted mb-0 small">
            Registro, roles, estado y claves de acceso.
          </p>
        </div>
        <button className="btn btn-rojo" onClick={abrirNuevo}>
          + Nuevo usuario
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-4">
          <div className="card-admin p-3">
            <div className="text-muted small">Total</div>
            <div className="fs-4 fw-bold">{usuarios.length}</div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="card-admin p-3">
            <div className="text-muted small">Activos</div>
            <div className="fs-4 fw-bold text-success">{activos}</div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="card-admin p-3">
            <div className="text-muted small">Administradores</div>
            <div className="fs-4 fw-bold">{admins}</div>
          </div>
        </div>
      </div>

      {aviso && <div className={`alert alert-${aviso.tipo}`}>{aviso.msg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {mostrandoForm && (
        <FormularioUsuario
          key={formKey}
          usuarioInicial={editando}
          onGuardar={guardar}
          onCancelar={cerrarForm}
        />
      )}

      {cargando ? (
        <p className="text-center text-muted py-4">Cargando usuarios...</p>
      ) : (
        <TablaUsuarios
          usuarios={usuarios}
          usuarioActual={sesion?.usuario}
          onEditar={abrirEditar}
          onCambiarEstado={alternarEstado}
          onCambiarRol={cambiarRol}
          onResetClave={resetearClave}
          onEliminar={eliminar}
        />
      )}
    </>
  );
}
