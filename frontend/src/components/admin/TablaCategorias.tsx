import type { Categoria } from '../../types/Categoria';

interface Props {
  categorias: Categoria[];
  contarProductos: (nombre: string) => number;
  onEditar: (id: number) => void;
  onEliminar: (categoria: Categoria) => void;
}

export function TablaCategorias({ categorias, contarProductos, onEditar, onEliminar }: Props) {
  return (
    <div className="tabla-admin">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th style={{ width: 70 }}></th>
              <th>Nombre</th>
              <th className="text-end">Productos</th>
              <th className="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categorias.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-4 text-muted">No hay categorías registradas.</td>
              </tr>
            ) : (
              categorias.map((c) => {
                const cantidad = contarProductos(c.nombre);
                return (
                  <tr key={c.id}>
                    <td>
                      <img src={c.img} alt={c.nombre} style={{ width: 48, height: 48, borderRadius: 4, objectFit: 'cover' }} />
                    </td>
                    <td>{c.nombre}</td>
                    <td className="text-end">
                      <span className={`badge ${cantidad > 0 ? 'bg-success' : 'bg-secondary'}`}>{cantidad}</span>
                    </td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-outline-dorado" onClick={() => onEditar(c.id)}>Editar</button>
                      <button
                        className="btn btn-sm btn-outline-rojo ms-1"
                        onClick={() => onEliminar(c)}
                        title={cantidad > 0 ? 'No se puede eliminar: tiene productos asociados' : 'Eliminar categoría'}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
