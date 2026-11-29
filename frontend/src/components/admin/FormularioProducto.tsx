import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Producto, NuevoProducto } from '../../types/Producto';
import { BuscadorPortada } from './BuscadorPortada';

interface Props {
  productoInicial: Producto | null;
  productos: Producto[];
  onGuardar: (datos: NuevoProducto) => void;
  onCancelar: () => void;
}

function generarImgPorDefecto(codigo: string) {
  const prefijo = codigo.split('-')[0] || 'PROD';
  return `https://placehold.co/60x60/f5f5f5/BA1E1E?text=${encodeURIComponent(prefijo)}`;
}

export function FormularioProducto({ productoInicial, productos, onGuardar, onCancelar }: Props) {
  const [codigo, setCodigo] = useState(productoInicial?.codigo ?? '');
  const [nombre, setNombre] = useState(productoInicial?.nombre ?? '');
  const [categoria, setCategoria] = useState(productoInicial?.categoria ?? '');
  const [precio, setPrecio] = useState(productoInicial ? String(productoInicial.precio) : '');
  const [marca, setMarca] = useState(productoInicial?.marca ?? '');
  const [stock, setStock] = useState(productoInicial ? String(productoInicial.stock) : '');
  const [desc, setDesc] = useState(productoInicial?.desc ?? '');
  const [img, setImg] = useState(productoInicial?.img ?? '');
  const [activo, setActivo] = useState(productoInicial?.activo ?? true);
  const [error, setError] = useState('');
  const [buscadorAbierto, setBuscadorAbierto]=useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const primerCampoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    primerCampoRef.current?.focus({ preventScroll: true });
  }, []);

  function existeCodigo(cod: string, id: number | null) {
    return productos.some((p) => p.codigo.trim().toLowerCase() === cod.trim().toLowerCase() && p.id !== id);
  }

  function manejarSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const codigoLimpio = codigo.trim();
    const nombreLimpio = nombre.trim();
    const categoriaLimpia = categoria.trim();
    const precioNum = Number(precio);
    const stockNum = stock.trim()===''?0: Number(stock);

    if (!codigoLimpio || !nombreLimpio || !categoriaLimpia) {
      setError('Completa código, nombre y categoría.');
      return;
    }
    if(precio.trim()==='' || precioNum <=0){
        setError('El precio debe ser mayor que $0.')
        return;
    }
    if (existeCodigo(codigoLimpio, productoInicial?.id ?? null)) {
      setError('El código ya existe. Debe ser único.');
      return;
    }
    let imgFinal = img.trim();
    if (imgFinal === '') imgFinal = generarImgPorDefecto(codigoLimpio);
    if (Number.isNaN(precioNum) || Number.isNaN(stockNum) || precioNum < 0 || stockNum < 0) {
      setError('Precio y stock deben ser números positivos.');
      return;
    }

    // El precio anterior se calcula solo:
    // - si bajas el precio, se guarda el precio que tenía antes;
    // - si lo mantienes o subes, se conserva solo si sigue siendo mayor.
    let precioAntFinal = 0;
    if (productoInicial) {
      if (precioNum < productoInicial.precio) {
        precioAntFinal = productoInicial.precio;
      } else if (productoInicial.precioAnt > precioNum) {
        precioAntFinal = productoInicial.precioAnt;
      }
    }

    onGuardar({
      codigo: codigoLimpio,
      nombre: nombreLimpio,
      categoria: categoriaLimpia,
      precio: precioNum,
      precioAnt: precioAntFinal,
      stock: stockNum,
      activo,
      desc: desc.trim(),
      img: imgFinal,
      marca: marca.trim() || 'Importado Japón',
    });
  }

  const cats = Array.from(new Set(productos.map((p) => p.categoria))).sort();

  return (
    <div
      className="panel-form mb-4 p-3 p-md-4"
      ref={formRef}
      role="region"
      aria-labelledby="tituloForm"
    >
      <h2 className="h5 mb-3" id="tituloForm">{productoInicial ? 'Editar producto' : 'Nuevo producto'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={manejarSubmit}>
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label" htmlFor="prodCodigo">Código</label>
            <input id="prodCodigo" ref={primerCampoRef} className="form-control" value={codigo} onChange={(e) => setCodigo(e.target.value)} maxLength={20} placeholder="ej: NAR-F02" />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="prodNombre">Nombre</label>
            <input id="prodNombre" className="form-control" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={50} />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="prodCategoria">Categoría</label>
            <input id="prodCategoria" className="form-control" value={categoria} onChange={(e) => setCategoria(e.target.value)} maxLength={40} list="sugerencias" />
            <datalist id="sugerencias">
              {cats.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="prodPrecio">Precio (CLP)</label>
            <input id="prodPrecio" type="number" className="form-control" value={precio} onChange={(e) => setPrecio(e.target.value)} min={0} step={1} />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="prodMarca">Marca</label>
            <input id="prodMarca" className="form-control" value={marca} onChange={(e) => setMarca(e.target.value)} maxLength={200} />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="prodStock">Stock (vacío = 0)</label>
            <input id="prodStock" type="number" className="form-control" value={stock} onChange={(e) => setStock(e.target.value)} min={0} step={1} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="prodDesc">Descripción</label>
            <input id="prodDesc" className="form-control" value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={200} />
          </div>
          <div className="col-md-6">
            <label htmlFor="prodImg" className='form-label'> Url Img</label>
            <div className='input-group'>
                <input 
                  id='prodImg'
                  className='form-control'
                  value={img}
                  onChange={(e) => setImg(e.target.value)}
                  maxLength={300}
                />
                <button 
                  className='btn btn-outline-rojo text-nowrap' 
                  type="button"
                  onClick={()=> setBuscadorAbierto(true)}>
                      Buscar Imagen
                </button>
            </div>
            { img && (
                <img 
                  src={img}
                  alt='Vista Previa'
                  className='mt-2 rounded'
                  style={{width:72, height:72, objectFit:'cover'}}
                  onError={(e)=>{
                    const img=e.currentTarget;
                    img.onerror=null;
                    img.src='https://placehold.co/72x72/f5f5f5/BA1E1E?text=Sin+imagen'
                  }}
                  />
            )}
          </div>
          <div className="col-md-12">
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="prodActivo" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
              <label className="form-check-label" htmlFor="prodActivo">Producto activo</label>
            </div>
          </div>
        </div>
        <div className="mt-3 d-flex gap-2">
          <button type="submit" className="btn btn-rojo">Guardar producto</button>
          <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>
        </div>
      </form>
      {buscadorAbierto && (
        <BuscadorPortada
          terminoInicial={nombre}
          onElegir={(url)=> {
              setImg(url);
              setBuscadorAbierto(false);
          }}
          onCerrar={() => setBuscadorAbierto(false)}
        />
      )}
    </div>
  );
}
