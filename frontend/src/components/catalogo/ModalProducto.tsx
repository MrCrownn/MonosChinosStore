import { useEffect, useState } from 'react';
import type { Producto } from '../../types/Producto';
import type { ImagenProducto } from '../../types/ImagenProducto';
import { useCarrito } from '../../context/CarritoContext';
import { obtenerImagenesProducto } from '../../services/imagenesProducto';

interface Props {
  producto: Producto | null;
  onClose: () => void;
}

export function ModalProducto({ producto, onClose }: Props) {
  const { agregar } = useCarrito();
  const [agregado, setAgregado] = useState(false);
  const [imagenes, setImagenes] = useState<ImagenProducto[]>([]);
  const [activa, setActiva] = useState('');
  const productoId = producto?.id;

  useEffect(() => {
    if (!producto) {
      setImagenes([]);
      setActiva('');
      return;
    }

    setActiva(producto.img);
    let cancelado = false;

    obtenerImagenesProducto(producto.id)
      .then((data) => {
        if (cancelado) return;
        setImagenes(data);
        const portada = data.find((imagen) => imagen.tipo === 'PORTADA');
        if (portada) setActiva(portada.url);
      })
      .catch(() => {
        if (!cancelado) setImagenes([]);
      });

    return () => {
      cancelado = true;
    };
  }, [productoId, producto]);

  if (!producto) return null;
  const p = producto;
  const stockClass = p.stock === 0 ? 'bg-danger' : p.stock <= 5 ? 'bg-warning' : 'bg-success';

  function agregarAlCarrito() {
    agregar(p, 1);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1500);
  }

  return (
    <>
      <div className="modal fade show" style={{ display: 'block' }} tabIndex={-1} aria-modal="true" role="dialog">
        <div className="modal-dialog modal-lg modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header border-0 pb-0">
              <span className="badge bg-secondary">{p.categoria}</span>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar"></button>
            </div>
            <div className="modal-body">
              <div className="row g-4">
                <div className="col-md-6">
                  <img
                    id="modalImg"
                    className="img-fluid rounded"
                    style={{ width: '100%', maxHeight: 420, objectFit: 'contain', background: '#f8f8f8' }}
                    src={activa || p.img}
                    alt={p.nombre}
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.onerror = null;
                      img.src = '/img/placeholder.webp';
                    }}
                  />

                  {imagenes.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-2" aria-label="Galería del producto">
                      {imagenes.map((imagen) => (
                        <button
                          key={imagen.id}
                          type="button"
                          className={`btn p-1 ${activa === imagen.url ? 'btn-danger' : 'btn-outline-secondary'}`}
                          onClick={() => setActiva(imagen.url)}
                          title={`${imagen.tipo}${imagen.optimizacion ? ` - ${imagen.optimizacion}` : ''}`}
                        >
                          <img
                            src={imagen.url}
                            alt={`${p.nombre} - ${imagen.tipo}`}
                            style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 4 }}
                            onError={(e) => {
                              const img = e.currentTarget;
                              img.onerror = null;
                              img.src = '/img/placeholder.webp';
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">{p.marca || 'Importado Japón'}</p>
                  <h3 className="fw-bold mb-2">{p.nombre}</h3>
                  <p className="text-muted small mb-3">Código: {p.codigo}</p>
                  <div className="mb-3">
                    <span className="fs-4 fw-bold">${p.precio.toLocaleString('es-CL')}</span>
                    {p.precioAnt > 0 && p.precioAnt > p.precio ? (
                      <span className="text-decoration-line-through text-muted ms-2">${p.precioAnt.toLocaleString('es-CL')}</span>
                    ) : null}
                  </div>
                  <p className="small mb-3">{p.desc || 'Sin descripción disponible.'}</p>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span className="small fw-bold">Stock:</span>
                    <span className={`badge ${stockClass}`}>{p.stock} unidades</span>
                  </div>
                  <button className="btn btn-rojo w-100" onClick={agregarAlCarrito} disabled={p.stock === 0}>
                    {p.stock === 0 ? 'Sin stock' : agregado ? '¡Agregado al carrito!' : 'Agregar al carrito'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" onClick={onClose}></div>
    </>
  );
}
