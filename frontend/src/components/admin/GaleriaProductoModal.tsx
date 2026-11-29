import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Producto } from '../../types/Producto';
import type { ImagenProducto, NuevaImagenProducto, TipoImagen } from '../../types/ImagenProducto';
import {
  actualizarImagenProducto,
  crearImagenProducto,
  eliminarImagenProducto,
  obtenerImagenesProducto,
} from '../../services/imagenesProducto';

interface Props {
  producto: Producto | null;
  onClose: () => void;
}

export function GaleriaProductoModal({ producto, onClose }: Props) {
  const [imagenes, setImagenes] = useState<ImagenProducto[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');
  const [tipo, setTipo] = useState<TipoImagen>('GALERIA');
  const [optimizacion, setOptimizacion] = useState('');
  const [orden, setOrden] = useState('0');
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);

  const productoId = producto?.id;

  useEffect(() => {
    if (!productoId) return;

    setCargando(true);
    setError('');
    obtenerImagenesProducto(productoId)
      .then(setImagenes)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'No se pudieron cargar las imágenes.'),
      )
      .finally(() => setCargando(false));
  }, [productoId]);

  if (!producto) return null;

  const productoActual = producto;

  function limpiarFormulario() {
    setUrl('');
    setTipo('GALERIA');
    setOptimizacion('');
    setOrden('0');
    setEditandoId(null);
  }

  function editar(imagen: ImagenProducto) {
    setEditandoId(imagen.id);
    setUrl(imagen.url);
    setTipo(imagen.tipo);
    setOptimizacion(imagen.optimizacion ?? '');
    setOrden(String(imagen.orden));
    setError('');
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setError('');

    const urlLimpia = url.trim();
    if (!urlLimpia) {
      setError('La URL es obligatoria.');
      return;
    }

    const ordenNum = Number(orden) || 0;
    const datos: NuevaImagenProducto = {
      url: urlLimpia,
      tipo,
      optimizacion: optimizacion.trim() || undefined,
      orden: ordenNum,
    };

    setGuardando(true);
    try {
      if (editandoId !== null) {
        const actualizada = await actualizarImagenProducto(productoActual.id, editandoId, datos);
        setImagenes((prev) => prev.map((i) => (i.id === editandoId ? actualizada : i)));
      } else {
        const creada = await crearImagenProducto(productoActual.id, datos);
        setImagenes((prev) => [...prev, creada]);
      }
      limpiarFormulario();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la imagen.');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar(imagen: ImagenProducto) {
    if (!window.confirm('¿Eliminar esta imagen de la galería?')) return;

    setError('');
    try {
      await eliminarImagenProducto(productoActual.id, imagen.id);
      setImagenes((prev) => prev.filter((i) => i.id !== imagen.id));
      if (editandoId === imagen.id) limpiarFormulario();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la imagen.');
    }
  }

  return (
    <>
      <div className="modal fade show" style={{ display: 'block' }} tabIndex={-1} aria-modal="true" role="dialog">
        <div className="modal-dialog modal-lg modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header">
              <div>
                <h2 className="h5 mb-0">Galería: {productoActual.nombre}</h2>
                <span className="small text-muted">{productoActual.codigo}</span>
              </div>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar"></button>
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-danger">{error}</div>}

              <form className="panel-form p-3 mb-3" onSubmit={guardar}>
                <h3 className="h6 mb-3">
                  {editandoId !== null ? 'Editar imagen' : 'Agregar imagen'}
                </h3>
                <div className="row g-2">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="galUrl">URL</label>
                    <input
                      id="galUrl"
                      className="form-control"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      maxLength={1500}
                      placeholder="https://... o /img/..."
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="galTipo">Tipo</label>
                    <select
                      id="galTipo"
                      className="form-select"
                      value={tipo}
                      onChange={(e) => setTipo(e.target.value as TipoImagen)}
                    >
                      <option value="PORTADA">Portada</option>
                      <option value="BANNER">Banner</option>
                      <option value="GALERIA">Galería</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="galOrden">Orden</label>
                    <input
                      id="galOrden"
                      type="number"
                      className="form-control"
                      value={orden}
                      onChange={(e) => setOrden(e.target.value)}
                      min={0}
                      step={1}
                    />
                  </div>
                  <div className="col-md-9">
                    <label className="form-label" htmlFor="galOpt">Optimización</label>
                    <input
                      id="galOpt"
                      className="form-control"
                      value={optimizacion}
                      onChange={(e) => setOptimizacion(e.target.value)}
                      maxLength={100}
                      placeholder="WebP 800x600"
                    />
                  </div>
                  <div className="col-md-3 d-flex align-items-end gap-2">
                    <button className="btn btn-rojo flex-fill" type="submit" disabled={guardando}>
                      {guardando ? 'Guardando...' : editandoId !== null ? 'Guardar' : 'Agregar'}
                    </button>
                    {editandoId !== null && (
                      <button className="btn btn-outline-secondary" type="button" onClick={limpiarFormulario}>
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </form>

              {cargando ? (
                <p className="text-center text-muted py-3">Cargando imágenes...</p>
              ) : imagenes.length === 0 ? (
                <p className="text-center text-muted py-3">Este producto todavía no tiene imágenes en la galería.</p>
              ) : (
                <div className="row g-3">
                  {imagenes.map((imagen) => (
                    <div className="col-sm-6 col-lg-4" key={imagen.id}>
                      <div className="card h-100">
                        <img
                          src={imagen.url}
                          alt={`${productoActual.nombre} - ${imagen.tipo}`}
                          style={{ width: '100%', height: 140, objectFit: 'cover' }}
                          onError={(e) => {
                            const img = e.currentTarget;
                            img.onerror = null;
                            img.src = '/img/placeholder.webp';
                          }}
                        />
                        <div className="card-body p-2">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className={`badge ${imagen.tipo === 'PORTADA' ? 'bg-success' : 'bg-secondary'}`}>
                              {imagen.tipo}
                            </span>
                            <span className="small text-muted">Orden {imagen.orden}</span>
                          </div>
                          <div className="small text-muted text-truncate" title={imagen.url}>
                            {imagen.optimizacion || 'Sin optimización'}
                          </div>
                          <div className="d-flex gap-1 mt-2">
                            <button className="btn btn-sm btn-outline-dorado flex-fill" onClick={() => editar(imagen)}>
                              Editar
                            </button>
                            <button className="btn btn-sm btn-outline-danger flex-fill" onClick={() => eliminar(imagen)}>
                              Eliminar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-outline-secondary" onClick={onClose}>Cerrar</button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" onClick={onClose}></div>
    </>
  );
}
