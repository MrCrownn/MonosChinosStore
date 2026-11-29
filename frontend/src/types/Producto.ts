export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  precioAnt: number;
  stock: number;
  activo: boolean;
  desc: string;
  img: string;
  marca: string;
}

export type NuevoProducto = Omit<Producto, 'id'>;
