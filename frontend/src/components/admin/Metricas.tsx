import type { Producto } from '../../types/Producto';

interface Props {
  productos: Producto[];
}

export function Metricas({ productos }: Props) {
  const activos = productos.filter((p) => p.activo).length;
  const sinStock = productos.filter((p) => p.stock === 0).length;
  const cats = new Set(productos.map((p) => p.categoria));

  return (
    <div className="row g-3 mb-4">
      <div className="col-md-4">
        <div className="card card-admin h-100">
          <div className="card-body">
            <div className="card-title">Productos activos</div>
            <div className="display-6 mb-0">{activos}</div>
            <div className="card-text">de {productos.length} registrados</div>
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <div className="card card-admin h-100">
          <div className="card-body">
            <div className="card-title">Sin stock</div>
            <div className="display-6 mb-0">{sinStock}</div>
            <div className="card-text">productos agotados</div>
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <div className="card card-admin h-100">
          <div className="card-body">
            <div className="card-title">Categorías</div>
            <div className="display-6 mb-0">{cats.size}</div>
            <div className="card-text">distintas</div>
          </div>
        </div>
      </div>
    </div>
  );
}
