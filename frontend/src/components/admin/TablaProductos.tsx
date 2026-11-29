import type { Producto } from '../../types/Producto';

interface Props {
  productos: Producto[];
  onEditar: (id: number) => void;
  onEliminar: (id: number) => void;
  onGaleria: (id: number) => void;
}

export function TablaProductos({ productos, onEditar, onEliminar, onGaleria }: Props) {
  if (productos.length === 0) {
    return (
      <div className="tabla-admin">
        <table className="table table-hover align-middle mb-0">
          <tbody>
            <tr>
              <td className="text-center py-4 text-muted" colSpan={8}>
                No hay productos que coincidan con la búsqueda.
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
              <th style={{ width: 60 }}></th>
              <th>Código</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th className="text-end">Precio</th>
              <th className="text-end">Stock</th>
              <th>Estado</th>
              <th className="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => {
              const stockClass = p.stock === 0 ? 'text-danger fw-bold' : p.stock <= 5 ? 'text-warning fw-bold' : 'text-success';
              return (
                <tr key={p.id}>
                  <td>
                    <img src={p.img} alt={p.nombre} style={{ width: 48, height: 48, borderRadius: 4, objectFit: 'cover' }} />
                  </td>
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td>{p.categoria}</td>
                  <td className="text-end">
                    ${p.precio.toLocaleString('es-CL')}
                    {p.precioAnt >0 && p.precioAnt > p.precio ?(
                      <span className="text-decoration-line-through text-muted ms-1" style={{ fontSize: '0.75rem' }}>
                        ${p.precioAnt.toLocaleString('es-CL')}
                      </span>
                    ):null}
                  </td>
                  <td className="text-end">
                    <span className={stockClass}>{p.stock}</span>
                  </td>
                  <td>
                    {p.activo ? <span className="badge bg-success">Activo</span> : <span className="badge bg-secondary">Inactivo</span>}
                  </td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-dorado" onClick={() => onEditar(p.id)}>Editar</button>
                    <button className="btn btn-sm btn-outline-secondary ms-1" onClick={() => onGaleria(p.id)}>Galería</button>
                    <button className="btn btn-sm btn-outline-rojo ms-1" onClick={() => onEliminar(p.id)}>Eliminar</button>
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
