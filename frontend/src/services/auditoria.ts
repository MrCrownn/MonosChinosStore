import { apiFetch } from './api';
import type { Auditoria } from '../types/Auditoria';

export interface FiltrosAuditoria {
  usuario?: string;
  entidad?: string;
  accion?: string;
}

export function obtenerAuditoria(
  filtros: FiltrosAuditoria = {},
): Promise<Auditoria[]> {
  const params = new URLSearchParams();

  if (filtros.usuario?.trim()) params.set('usuario', filtros.usuario.trim());
  if (filtros.entidad?.trim()) params.set('entidad', filtros.entidad.trim());
  if (filtros.accion?.trim()) params.set('accion', filtros.accion.trim());

  const query = params.toString();
  return apiFetch<Auditoria[]>(`/auditoria${query ? `?${query}` : ''}`);
}
