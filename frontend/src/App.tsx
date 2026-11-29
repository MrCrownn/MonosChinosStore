import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { TopBar } from './components/layout/TopBar';
import { Navbar } from './components/layout/Navbar';
import { NavbarAdmin } from './components/layout/NavbarAdmin';
import { NavbarSimple } from './components/layout/NavbarSimple';
import { Footer } from './components/layout/Footer';
import { FooterSimple } from './components/layout/FooterSimple';
import { RutaProtegida } from './components/layout/RutaProtegida';
import { RutaSesion } from './components/layout/RutaSesion';
import { PaginaInicio } from './pages/PaginaInicio';
import { PaginaLogin } from './pages/PaginaLogin';
import { PaginaRegistro } from './pages/PaginaRegistro';
import { PaginaCarrito } from './pages/PaginaCarrito';
import { PaginaCheckout } from './pages/PaginaCheckout';
import { PaginaGracias } from './pages/PaginaGracias';
import { PaginaMisPedidos } from './pages/PaginaMisPedidos';
import { PaginaProductos } from './pages/admin/PaginaProductos';
import { PaginaCategorias } from './pages/admin/PaginaCategorias';
import { PaginaPedidos } from './pages/admin/PaginaPedidos';
import { PaginaUsuarios } from './pages/admin/PaginaUsuarios';
import { PaginaAuditoria } from './pages/admin/PaginaAuditoria';
import { PaginaNoEncontrada } from './pages/PaginaNoEncontrada';
import type { Producto, NuevoProducto } from './types/Producto';
import type { Categoria, NuevaCategoria } from './types/Categoria';
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from './services/productos';
import {
  obtenerCategorias,
  crearCategoria as crearCategoriaApi,
  actualizarCategoria as actualizarCategoriaApi,
  eliminarCategoria as eliminarCategoriaApi,
} from './services/categorias';

export default function App() {
  const location = useLocation();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const esAdmin =
    location.pathname === '/productos' ||
    location.pathname === '/categorias' ||
    location.pathname === '/pedidos' ||
    location.pathname === '/usuarios' ||
    location.pathname === '/auditoria';
  const esLogin = location.pathname === '/login' || location.pathname === '/registro';
  const esTienda = location.pathname === '/';

  useEffect(() => {
    async function cargar() {
      try {
        const [prods, cats] = await Promise.all([obtenerProductos(), obtenerCategorias()]);
        setProductos(prods);
        setCategorias(cats);
      } catch {
        setError('No se pudieron cargar los datos');
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  // ---------- PRODUCTOS ----------
  async function crear(datos: NuevoProducto): Promise<boolean> {
    try {
      const creado = await crearProducto(datos);
      setProductos((prev) => [...prev, creado]);
      setError(null);
      return true;
    } catch {
      setError('No se pudo crear el producto');
      return false;
    }
  }

  async function actualizar(id: number, datos: NuevoProducto): Promise<boolean> {
    try {
      const actualizado = await actualizarProducto(id, datos);
      setProductos((prev) => prev.map((p) => (p.id === id ? actualizado : p)));
      setError(null);
      return true;
    } catch {
      setError('No se pudo actualizar el producto');
      return false;
    }
  }

  async function eliminar(id: number): Promise<boolean> {
    try {
      await eliminarProducto(id);
      setProductos((prev) => prev.filter((p) => p.id !== id));
      setError(null);
      return true;
    } catch {
      setError('No se pudo eliminar el producto');
      return false;
    }
  }

  // ---------- CATEGORÍAS ----------
  async function crearCat(datos: NuevaCategoria): Promise<boolean> {
    try {
      const creada = await crearCategoriaApi(datos);
      setCategorias((prev) => [...prev, creada]);
      setError(null);
      return true;
    } catch {
      setError('No se pudo crear la categoría');
      return false;
    }
  }

  async function actualizarCat(id: number, datos: NuevaCategoria): Promise<boolean> {
    try {
      const anterior = categorias.find((c) => c.id === id);
      const actualizada = await actualizarCategoriaApi(id, datos);
      setCategorias((prev) => prev.map((c) => (c.id === id ? actualizada : c)));

      // Si cambió el nombre, actualizamos los productos que usaban el nombre anterior
      if (anterior && anterior.nombre !== datos.nombre) {
        const afectados = productos.filter((p) => p.categoria === anterior.nombre);
        const actualizados = await Promise.all(
          afectados.map((p) =>
            actualizarProducto(p.id, {
              codigo: p.codigo,
              nombre: p.nombre,
              categoria: datos.nombre,
              precio: p.precio,
              precioAnt: p.precioAnt,
              stock: p.stock,
              activo: p.activo,
              desc: p.desc,
              img: p.img,
              marca: p.marca,
            }),
          ),
        );
        setProductos((prev) =>
          prev.map((p) => actualizados.find((a) => a.id === p.id) || p),
        );
      }
      setError(null);
      return true;
    } catch {
      setError('No se pudo actualizar la categoría');
      return false;
    }
  }

  async function eliminarCat(id: number): Promise<boolean> {
    const cat = categorias.find((c) => c.id === id);
    if (!cat) return false;
    if (productos.some((p) => p.categoria === cat.nombre)) {
      setError(`No se puede eliminar "${cat.nombre}" porque tiene productos asociados.`);
      return false;
    }
    try {
      await eliminarCategoriaApi(id);
      setCategorias((prev) => prev.filter((c) => c.id !== id));
      setError(null);
      return true;
    } catch {
      setError('No se pudo eliminar la categoría');
      return false;
    }
  }

  return (
    <>
      {esTienda && <TopBar />}
      {esAdmin ? <NavbarAdmin /> : esLogin ? <NavbarSimple /> : <Navbar />}
      <main className="container py-4">
        {cargando && <p className="text-center text-muted">Cargando...</p>}
        {error && <div className="alert alert-danger">{error}</div>}
        {!cargando && (
          <Routes>
            <Route path="/" element={<PaginaInicio productos={productos} categorias={categorias} />} />
            <Route path="/login" element={<PaginaLogin />} />
            <Route path="/registro" element={<PaginaRegistro />} />
            <Route path="/carrito" element={<PaginaCarrito />} />
            <Route path="/checkout" element={<PaginaCheckout />} />
            <Route path="/gracias" element={<PaginaGracias />} />
            <Route
              path="/mis-pedidos"
              element={
                <RutaSesion>
                  <PaginaMisPedidos />
                </RutaSesion>
              }
            />
            <Route
              path="/productos"
              element={
                <RutaProtegida>
                  <PaginaProductos
                    productos={productos}
                    onCrear={crear}
                    onActualizar={actualizar}
                    onEliminar={eliminar}
                  />
                </RutaProtegida>
              }
            />
            <Route
              path="/categorias"
              element={
                <RutaProtegida>
                  <PaginaCategorias
                    categorias={categorias}
                    productos={productos}
                    onCrear={crearCat}
                    onActualizar={actualizarCat}
                    onEliminar={eliminarCat}
                  />
                </RutaProtegida>
              }
            />
            <Route
              path="/pedidos"
              element={
                <RutaProtegida>
                  <PaginaPedidos />
                </RutaProtegida>
              }
            />
            <Route
              path="/usuarios"
              element={
                <RutaProtegida>
                  <PaginaUsuarios />
                </RutaProtegida>
              }
            />
            <Route
              path="/auditoria"
              element={
                <RutaProtegida>
                  <PaginaAuditoria />
                </RutaProtegida>
              }
            />
            <Route path="*" element={<PaginaNoEncontrada />} />
          </Routes>
        )}
      </main>
      {esAdmin || esLogin ? <FooterSimple /> : <Footer />}
    </>
  );
}
