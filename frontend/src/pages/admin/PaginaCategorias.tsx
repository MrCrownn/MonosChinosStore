import { useState } from 'react';
import type { Categoria, NuevaCategoria } from '../../types/Categoria';
import type { Producto } from '../../types/Producto';
import { FormularioCategoria } from '../../components/admin/FormularioCategoria';
import { TablaCategorias } from '../../components/admin/TablaCategorias';

interface Props {
  categorias: Categoria[];
  productos: Producto[];
  onCrear: (datos: NuevaCategoria) => Promise<boolean>;
  onActualizar: (id: number, datos: NuevaCategoria) => Promise<boolean>;
  onEliminar: (id: number) => Promise<boolean>;
}

export function PaginaCategorias({ categorias, productos, onCrear, onActualizar, onEliminar }: Props) {
  const [editando, setEditando] = useState<Categoria | null>(null);
  const [mostrandoForm, setMostrandoForm] = useState(false);
  const [aviso, setAviso] = useState<{ msg: string; tipo: string } | null>(null);
  const [formKey, setFormKey] = useState(0);
  function mostrarAviso(msg: string, tipo: string) {
    setAviso({ msg, tipo });
    setTimeout(() => setAviso(null), 4000);
  }

  function contarProductos(nombre: string) {
    return productos.filter((p) => p.categoria === nombre).length;
  }

  function abrirNueva() {
    setEditando(null);
    setMostrandoForm(true);
    setFormKey((k)=> k+1);
  }

  function abrirEditar(id: number) {
    setEditando(categorias.find((c) => c.id === id) || null);
    setMostrandoForm(true);
    setFormKey((k)=> k+1);
  }

  function cerrarForm() {
    setMostrandoForm(false);
    setEditando(null);
  }

  async function guardar(datos: NuevaCategoria) {
    const ok = editando ? await onActualizar(editando.id, datos) : await onCrear(datos);
    if (ok) {
      mostrarAviso(editando ? 'Categoría actualizada correctamente' : 'Categoría creada correctamente', 'success');
      cerrarForm();
    }
  }

  async function eliminar(categoria: Categoria) {
    const cantidad = contarProductos(categoria.nombre);
    if (cantidad > 0) {
      mostrarAviso(`No se puede eliminar "${categoria.nombre}" porque tiene ${cantidad} producto(s) asociado(s).`, 'warning');
      return;
    }
    if (!confirm(`¿Seguro que quieres eliminar la categoría "${categoria.nombre}"?`)) return;
    const ok = await onEliminar(categoria.id);
    if (ok) mostrarAviso('Categoría eliminada', 'success');
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 mb-0">Categorías</h1>
        <button className="btn btn-rojo" onClick={abrirNueva}>+ Nueva categoría</button>
      </div>

      {aviso && <div className={`alert alert-${aviso.tipo}`}>{aviso.msg}</div>}

      {mostrandoForm && (
        <FormularioCategoria
          key={formKey}
          categoriaInicial={editando}
          categorias={categorias}
          onGuardar={guardar}
          onCancelar={cerrarForm}
        />
      )}

      <TablaCategorias
        categorias={categorias}
        contarProductos={contarProductos}
        onEditar={abrirEditar}
        onEliminar={eliminar}
      />
    </>
  );
}
