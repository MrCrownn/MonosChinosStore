export interface ItemPedido {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

export interface NuevoPedido {
  usuario:string,
  cliente: string;
  email: string;
  direccion: string;
  metodoPago: string;
  items: ItemPedido[];
  subtotal: number;
  envio: number;
  total: number;
  fecha: string;
  estado:EstadoPedido;
}
export type EstadoPedido='pendiente' |'entregado'| 'enviado'|'cancelado';

export interface Pedido extends NuevoPedido {
  id: number;
}
