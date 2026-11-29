import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { Producto, NuevoProducto } from '../../types/Producto';
import { Metricas } from '../../components/admin/Metricas';
import { TablaProductos } from '../../components/admin/TablaProductos';
import { FormularioProducto } from '../../components/admin/FormularioProducto';
import { GaleriaProductoModal } from '../../components/admin/GaleriaProductoModal';

interface Props {
  productos: Producto[];
  onCrear: (datos: NuevoProducto) => Promise<boolean>;
  onActualizar: (id: number, datos: NuevoProducto) => Promise<boolean>;
  onEliminar: (id: number) => Promise<boolean>;
}

export function PaginaProductos({ productos, onCrear, onActualizar, onEliminar }: Props) {
  const { sesion } = useAuth();
  const [buscador, setBuscador] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [editando, setEditando] = useState<Producto | null>(null);
  const [mostrandoForm, setMostrandoForm] = useState(false);
  const [aviso, setAviso] = useState<{ msg: string; tipo: string } | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [galeria, setGaleria] = useState<Producto | null>(null);
  const esAdmin = sesion?.rol === 'admin';

  function mostrarAviso(msg: string, tipo: string) {
    setAviso({ msg, tipo });
    setTimeout(() => setAviso(null), 3000);
  }

  function abrirNuevo() {
    setEditando(null);
    setMostrandoForm(true);
    setFormKey((k)=> k+1);
  }

  function abrirEditar(id: number) {
    const p = productos.find((x) => x.id === id) || null;
    setEditando(p);
    setMostrandoForm(true);
    setFormKey((k)=> k+1);
  }

  function cerrarForm() {
    setMostrandoForm(false);
    setEditando(null);
  }

  async function guardar(datos: NuevoProducto) {
    let ok = false;
    if (editando) {
      ok = await onActualizar(editando.id, datos);
      if (ok) mostrarAviso('Producto actualizado correctamente', 'success');
    } else {
      ok = await onCrear(datos);
      if (ok) mostrarAviso('Producto creado correctamente', 'success');
    }
    if (ok) cerrarForm();
  }

  async function eliminar(id: number) {
    if (!confirm('¿Seguro que quieres eliminar este producto?')) return;
    const ok = await onEliminar(id);
    if (ok) mostrarAviso('Producto eliminado', 'success');
  }

  const filtrados = productos.filter((p) => {
    const texto = (p.codigo + ' ' + p.nombre + ' ' + p.categoria + ' ' + (p.marca || '')).toLowerCase();
    if (texto.indexOf(buscador.toLowerCase()) === -1) return false;
    if (filtroCategoria !== '' && p.categoria !== filtroCategoria) return false;
    return true;
  });

  const cats = Array.from(new Set(productos.map((p) => p.categoria))).sort();

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <h1 className="h3 mb-0">Hola, {sesion?.nombre}</h1>
      </div>

      <Metricas productos={productos} />

      {aviso && <div className={`alert alert-${aviso.tipo}`}>{aviso.msg}</div>}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h4 mb-0">Productos</h2>
        {esAdmin && (
          <button className="btn btn-rojo" onClick={abrirNuevo}>+ Nuevo producto</button>
        )}
      </div>

      <div className="row g-2 mb-3">
        <div className="col-sm-7">
          <label className="form-label visually-hidden">Buscar productos</label>
          <input
            type="search"
            className="form-control"
            maxLength={60}
            placeholder="Buscar por nombre, código o categoría..."
            value={buscador}
            onChange={(e) => setBuscador(e.target.value)}
          />
        </div>
        <div className="col-sm-5">
          <label className="form-label visually-hidden">Filtrar por categoría</label>
          <select
            className="form-select"
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {cats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {mostrandoForm && (
        <FormularioProducto
          key={formKey}
          productoInicial={editando}
          productos={productos}
          onGuardar={guardar}
          onCancelar={cerrarForm}
        />
      )}

      <TablaProductos
        productos={filtrados}
        onEditar={abrirEditar}
        onEliminar={eliminar}
        onGaleria={(id) => setGaleria(productos.find((p) => p.id === id) ?? null)}
      />

      <GaleriaProductoModal producto={galeria} onClose={() => setGaleria(null)} />
    </>
  );
}
