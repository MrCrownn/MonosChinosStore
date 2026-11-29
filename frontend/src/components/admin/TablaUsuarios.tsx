import type { Usuario } from '../../types/Usuario';

interface Props {
  usuarios: Usuario[];
  usuarioActual?: string;
  onEditar: (usuario: Usuario) => void;
  onCambiarEstado: (usuario: Usuario) => void;
  onCambiarRol: (usuario: Usuario, rol: 'admin' | 'user') => void;
  onResetClave: (usuario: Usuario) => void;
  onEliminar: (usuario: Usuario) => void;
}

function formatearFecha(fecha?: string | null) {
  if (!fecha) return '—';
  const d = new Date(fecha);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-CL');
}

export function TablaUsuarios({
  usuarios,
  usuarioActual,
  onEditar,
  onCambiarEstado,
  onCambiarRol,
  onResetClave,
  onEliminar,
}: Props) {
  if (usuarios.length === 0) {
    return (
      <div className="tabla-admin">
        <table className="table table-hover align-middle mb-0">
          <tbody>
            <tr>
              <td className="text-center py-4 text-muted" colSpan={8}>
                No hay usuarios registrados.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="tabla-admin">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              <th>Usuario</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Registro</th>
              <th className="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const esYo = u.usuario.toLowerCase() === usuarioActual?.toLowerCase();
              return (
                <tr key={u.id}>
                  <td className="text-muted">{u.id}</td>
                  <td>
                    <span className="fw-semibold">{u.usuario}</span>
                    {esYo && <span className="badge bg-info text-dark ms-2">Tú</span>}
                  </td>
                  <td>{u.nombre}</td>
                  <td className="small">{u.email}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      style={{ minWidth: 120 }}
                      value={u.rol}
                      onChange={(e) =>
                        onCambiarRol(u, e.target.value as 'admin' | 'user')
                      }
                      aria-label={`Rol de ${u.usuario}`}
                    >
                      <option value="user">Usuario</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </td>
                  <td>
                    {u.activo ? (
                      <span className="badge bg-success">Activo</span>
                    ) : (
                      <span className="badge bg-secondary">Inactivo</span>
                    )}
                  </td>
                  <td className="small text-muted">{formatearFecha(u.fechaRegistro)}</td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-dorado" onClick={() => onEditar(u)}>
                      Editar
                    </button>
                    <button className="btn btn-sm btn-outline-secondary ms-1" onClick={() => onResetClave(u)}>
                      Clave
                    </button>
                    <button
                      className={`btn btn-sm ms-1 ${u.activo ? 'btn-outline-rojo' : 'btn-outline-success'}`}
                      onClick={() => onCambiarEstado(u)}
                    >
                      {u.activo ? 'Desactivar' : 'Activar'}
                    </button>
                    <button className="btn btn-sm btn-outline-danger ms-1" onClick={() => onEliminar(u)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
