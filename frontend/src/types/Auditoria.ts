export interface Auditoria {
  id: number;
  usuario: string | null;
  accion: string;
  entidad: string;
  entidadId: number | null;
  detalle: string | null;
  fecha: string;
}
