import { useState } from 'react';
import type { Producto } from '../types/Producto';
import type { Categoria } from '../types/Categoria';
import { ProductoCard } from '../components/catalogo/ProductoCard';
import { ModalProducto } from '../components/catalogo/ModalProducto';
import { SinResultados } from '../components/catalogo/SinResultados';

interface Props {
  productos: Producto[];
  categorias: Categoria[];
}

export function PaginaInicio({ productos, categorias }: Props) {
  const [buscador, setBuscador] = useState('');
  const [categoria, setCategoria] = useState('');
  const [detalle, setDetalle] = useState<Producto | null>(null);

  function contarPorCategoria(cat: string) {
    return productos.filter((p) => p.categoria === cat && p.activo).length;
  }

  const filtrados = productos.filter((p) => {
    if (!p.activo) return false;
    const texto = (p.codigo + ' ' + p.nombre + ' ' + p.categoria + ' ' + p.desc + ' ' + (p.marca || '')).toLowerCase();
    if (texto.indexOf(buscador.toLowerCase()) === -1) return false;
    if (categoria !== '' && p.categoria !== categoria) return false;
    return true;
  });

  const catsDisponibles = Array.from(
    new Set([...categorias.map((c) => c.nombre), ...productos.map((p) => p.categoria)]),
  ).sort();

  function seleccionarCategoria(cat: string) {
    setCategoria(cat);
    setBuscador('');
  }

  return (
    <>
      {/* Hero */}
      <section className="hero-banner mb-5" aria-label="Banner principal">
          <img src="/img/banner.webp" alt="Monos Chinos Store - Lo mejor en J-Music, Anime y Manga" loading="eager" />
          <div className="hero-content">
          <span className="hero-tag">Novedades J-Music & Visual Kei</span>
          <h2>Lo mejor de la cultura japonesa en un solo lugar</h2>
          <p>Figuras coleccionables, Manga original, CDs de J-Music/Visual Kei y Merchandising exclusivo.</p>
        </div>
      </section>

      {/* Categorías */}
      <section id="categorias" className="mb-5">
        <div className="section-header">
          <h2 className="section-title">Categorías</h2>
          <a href="#catalogo" className="section-link">
            <b>Ver todo</b>
          </a>
        </div>
        <div className="row g-3">
          {categorias.map((c) => (
            <div className="col-6 col-md-3" key={c.id}>
              <a
                href="#catalogo"
                className="card-categoria"
                onClick={(e) => {
                  e.preventDefault();
                  seleccionarCategoria(c.nombre);
                  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <img src={c.img} alt={c.nombre} loading="lazy" />
                <div className="category-overlay">
                  <div className="category-name">{c.nombre}</div>
                  <div className="category-count">{contarPorCategoria(c.nombre)} productos</div>
                </div>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Catálogo */}
      <section id="catalogo">
        <div className="section-header">
          <h2 className="section-title">Catálogo</h2>
        </div>

        <div className="filters-bar">
          <div className="row g-3 align-items-end">
            <div className="col-sm-7">
              <label htmlFor="buscador" className="form-label">Buscar productos</label>
              <input
                type="search"
                className="form-control"
                id="buscador"
                maxLength={60}
                placeholder="Buscar por nombre, código o serie..."
                value={buscador}
                onChange={(e) => setBuscador(e.target.value)}
              />
            </div>
            <div className="col-sm-5">
              <label htmlFor="filtroCategoria" className="form-label">Categoría</label>
              <select
                className="form-select"
                id="filtroCategoria"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              >
                <option value="">Todas las categorías</option>
                {catsDisponibles.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="row g-3">
          {filtrados.map((p) => (
            <ProductoCard key={p.id} producto={p} onClick={(id) => {
              const found = productos.find((x) => x.id === id) || null;
              setDetalle(found);
            }} />
          ))}
        </div>

        {filtrados.length === 0 && <SinResultados />}
      </section>

      <ModalProducto producto={detalle} onClose={() => setDetalle(null)} />
    </>
  );
}
