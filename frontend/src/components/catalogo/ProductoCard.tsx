import { useState } from 'react';
import type { Producto } from '../../types/Producto';
import {useCarrito} from '../../context/CarritoContext'

interface Props {
  producto: Producto;
  onClick: (id: number) => void;
}

export function ProductoCard({ producto, onClick }: Props) {
  const p = producto;
  const {agregar} = useCarrito();
  const[agregado,setAgregado] =useState(false);

  function agregarAlCarrito( e:React.MouseEvent){
    e.stopPropagation(); 
    agregar(p,1);
    setAgregado(true);
    setTimeout(()=> setAgregado(false),1500);
  }

   return (
    <div className="col-6 col-md-4 col-lg-3">
      <div className="product-card" style={{ cursor: 'pointer' }} onClick={() => onClick(p.id)}>
        <div className="product-image-wrapper">
          <img className="product-image" src={p.img} alt={p.nombre} loading="lazy" 
            onError={(e) =>{e.currentTarget.src = '/img/placeholder.webp';}}/>
        </div>
        <div className="product-info">
          <div className="product-brand">{p.marca || 'Importado Japón'}</div>
          <h3 className="product-title">{p.nombre}</h3>
          <div className="product-price">
            <span className="price-current">${p.precio.toLocaleString('es-CL')}</span>
            {p.precioAnt > 0 && p.precioAnt > p.precio ? (
              <span className="price-old">${p.precioAnt.toLocaleString('es-CL')}</span>
            ) : null}
          </div>
          <button
            type="button"
            className="btn btn-rojo btn-sm w-100 mt-2"
            disabled={p.stock === 0}
            onClick={agregarAlCarrito}
          >
            {p.stock === 0 ? 'Sin stock' : agregado ? '¡Agregado!' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  );
}

