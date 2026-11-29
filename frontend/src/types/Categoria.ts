export interface Categoria {
  id: number;
  nombre: string;
  img: string;
}

export type NuevaCategoria = Omit<Categoria, 'id'>;
