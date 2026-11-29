export type TipoImagen = 'PORTADA' | 'BANNER' | 'GALERIA';

export interface ImagenProducto {
  id: number;
  url: string;
  tipo: TipoImagen;
  optimizacion: string | null;
  orden: number;
}

export interface NuevaImagenProducto {
  url: string;
  tipo: TipoImagen;
  optimizacion?: string;
  orden?: number;
}
