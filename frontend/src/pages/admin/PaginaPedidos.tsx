import { useEffect, useMemo, useState } from 'react';
import type { EstadoPedido, Pedido } from '../../types/Pedido';
import { actualizarEstadoPedido, obtenerPedidos } from '../../services/pedidos';
import { MetricasPedidos } from '../../components/admin/MetricasPedidos';
import { TablaPedidos } from '../../components/admin/TablaPedidos';
import { ESTADOS, ETIQUETA_ESTADO, estadoDe } from '../../lib/pedidos';

export function PaginaPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [expandido, setExpandido] = useState<number | null>(null);
  const [aviso, setAviso] = useState<{ msg: string; tipo: string } | null>(null);

  useEffect(() => {
    obtenerPedidos()
      .then((data) => setPedidos(data))
      .catch(() => mostrarAviso('No se pudieron cargar los pedidos.', 'danger'))
      .finally(() => setCargando(false));
  }, []);

  function mostrarAviso(msg: string, tipo: string) {
    setAviso({ msg, tipo });
    setTimeout(() => setAviso(null), 4000);
  }

  async function cambiarEstado(id: number, estado: EstadoPedido) {
    try {
      const actualizado = await actualizarEstadoPedido(id, estado);
      setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, ...actualizado } : p)));
      mostrarAviso(`Pedido #${id}: ${ETIQUETA_ESTADO[estado].toLowerCase()}`, 'success');
    } catch {
      mostrarAviso('No se pudo actualizar el estado del pedido.', 'danger');
    }
  }

  function toggle(id: number) {
    setExpandido((prev) => (prev === id ? null : id));
  }

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return pedidos
      .filter((p) => {
        if (filtroEstado !== '' && estadoDe(p) !== filtroEstado) return false;
        if (texto === '') return true;
        const campo = `${p.id} ${p.cliente} ${p.email} ${p.usuario ?? ''}`.toLowerCase();
        return campo.includes(texto);
      })
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }, [pedidos, busqueda, filtroEstado]);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 mb-0">Pedidos</h1>
        <span className="text-muted small">
          {filtrados.length} de {pedidos.length} pedido(s)
        </span>
      </div>

      {aviso && <div className={`alert alert-${aviso.tipo}`}>{aviso.msg}</div>}

      <MetricasPedidos pedidos={pedidos} />

      <div className="filters-bar mb-3">
        <div className="row g-3 align-items-end">
          <div className="col-sm-8">
            <label htmlFor="buscarPedido" className="form-label">Buscar pedido</label>
            <input
              type="search"
              className="form-control"
              id="buscarPedido"
              maxLength={60}
              placeholder="Buscar por número, cliente, email o usuario..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="col-sm-4">
            <label htmlFor="filtroEstado" className="form-label">Estado</label>
            <select
              className="form-select"
              id="filtroEstado"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="">Todos los estados</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>{ETIQUETA_ESTADO[e]}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {cargando ? (
        <p className="text-center text-muted py-4">Cargando pedidos...</p>
      ) : (
        <TablaPedidos
          pedidos={filtrados}
          expandido={expandido}
          onToggle={toggle}
          onCambiarEstado={cambiarEstado}
        />
      )}
    </>
  );
}
