import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Categoria, NuevaCategoria } from '../../types/Categoria';

interface Props {
  categoriaInicial: Categoria | null;
  categorias: Categoria[];
  onGuardar: (datos: NuevaCategoria) => void;
  onCancelar: () => void;
}

export function FormularioCategoria({ categoriaInicial, categorias, onGuardar, onCancelar }: Props) {
  const [nombre, setNombre] = useState(categoriaInicial?.nombre ?? '');
  const [img, setImg] = useState(categoriaInicial?.img ?? '');
  const [error, setError] = useState('');

  function manejarSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setError('El nombre es obligatorio.');
      return;
    }
    const duplicada = categorias.some(
      (c) => c.nombre.toLowerCase() === nombreLimpio.toLowerCase() && c.id !== categoriaInicial?.id,
    );
    if (duplicada) {
      setError('Ya existe una categoría con ese nombre.');
      return;
    }
    onGuardar({
      nombre: nombreLimpio,
      img: img.trim() || `https://placehold.co/600x600/f5f5f5/BA1E1E?text=${encodeURIComponent(nombreLimpio)}`,
    });
  }

  return (
    <div className="panel-form mb-4 p-3 p-md-4">
      <h2 className="h5 mb-3">{categoriaInicial ? 'Editar categoría' : 'Nueva categoría'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={manejarSubmit}>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="catNombre">Nombre</label>
            <input id="catNombre" className="form-control" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={40} />
          </div>
          <div className="col-md-8">
            <label className="form-label" htmlFor="catImg">Url Img</label>
            <input id="catImg" className="form-control" value={img} onChange={(e) => setImg(e.target.value)} maxLength={300} />
          </div>
        </div>
        <div className="mt-3 d-flex gap-2">
          <button type="submit" className="btn btn-rojo">Guardar categoría</button>
          <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}
