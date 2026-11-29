import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { obtenerAuditoria } from '../../services/auditoria';
import type { Auditoria } from '../../types/Auditoria';

function formatearFecha(fecha: string) {
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toLocaleString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function claseAccion(accion: string) {
  if (accion.includes('FALLIDO') || accion.includes('BLOQUEADO') || accion.includes('ELIMINADO')) {
    return 'bg-danger';
  }
  if (
    accion === 'LOGIN_OK' ||
    accion.includes('CREADO') ||
    accion.includes('REGISTRADO') ||
    accion.includes('ACTIVADO') ||
    accion.includes('CAMBIADO') ||
    accion.includes('RESETEADA')
  ) {
    return 'bg-success';
  }
  return 'bg-secondary';
}

export function PaginaAuditoria() {
  const [registros, setRegistros] = useState<Auditoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [usuario, setUsuario] = useState('');
  const [entidad, setEntidad] = useState('');
  const [accion, setAccion] = useState('');

  useEffect(() => {
    cargar();
  }, []);

  async function cargar(filtros?: { usuario?: string; entidad?: string; accion?: string }) {
    setCargando(true);
    setError('');
    try {
      const data = await obtenerAuditoria(filtros ?? {});
      setRegistros(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la auditoría.');
    } finally {
      setCargando(false);
    }
  }

  function buscar(e: FormEvent) {
    e.preventDefault();
    cargar({ usuario, entidad, accion });
  }

  function limpiar() {
    setUsuario('');
    setEntidad('');
    setAccion('');
    cargar({});
  }

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Auditoría</h1>
          <p className="text-muted mb-0 small">
            Últimos 300 eventos del sistema. Solo administradores.
          </p>
        </div>
        <span className="text-muted small">{registros.length} registro(s)</span>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form className="filters-bar mb-3" onSubmit={buscar}>
        <div className="row g-3 align-items-end">
          <div className="col-md-3">
            <label className="form-label" htmlFor="audUsuario">Usuario</label>
            <input
              id="audUsuario"
              className="form-control"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="admin"
              maxLength={60}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="audEntidad">Entidad</label>
            <input
              id="audEntidad"
              className="form-control"
              value={entidad}
              onChange={(e) => setEntidad(e.target.value)}
              placeholder="usuario, producto..."
              maxLength={40}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="audAccion">Acción</label>
            <input
              id="audAccion"
              className="form-control"
              value={accion}
              onChange={(e) => setAccion(e.target.value)}
              placeholder="LOGIN, USUARIO..."
              maxLength={60}
            />
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-rojo flex-fill" type="submit">
              Buscar
            </button>
            <button className="btn btn-outline-secondary" type="button" onClick={limpiar}>
              Limpiar
            </button>
          </div>
        </div>
      </form>

      {cargando ? (
        <p className="text-center text-muted py-4">Cargando auditoría...</p>
      ) : registros.length === 0 ? (
        <p className="text-center text-muted py-4">No hay registros que coincidan.</p>
      ) : (
        <div className="tabla-admin">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ width: 170 }}>Fecha</th>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Entidad</th>
                  <th style={{ width: 70 }}>ID</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((r) => (
                  <tr key={r.id}>
                    <td className="small text-muted">{formatearFecha(r.fecha)}</td>
                    <td className="small">{r.usuario ?? 'sistema'}</td>
                    <td>
                      <span className={`badge ${claseAccion(r.accion)}`}>{r.accion}</span>
                    </td>
                    <td className="small">{r.entidad}</td>
                    <td className="small text-muted">{r.entidadId ?? '—'}</td>
                    <td className="small">{r.detalle ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
