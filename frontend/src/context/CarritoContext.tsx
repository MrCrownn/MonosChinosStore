import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { ItemCarrito } from '../types/Carrito';
import type { Producto } from '../types/Producto';

const KEY_CARRITO = 'mcs_carrito';

function leerCarrito(): ItemCarrito[] {
  try {
    const datos = JSON.parse(localStorage.getItem(KEY_CARRITO) || '[]');
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

interface CarritoValue {
  items: ItemCarrito[];
  cantidadTotal: number;
  subtotal: number;
  agregar: (producto: Producto, cantidad?: number) => void;
  quitar: (id: number) => void;
  cambiarCantidad: (id: number, cantidad: number) => void;
  vaciar: () => void;
}

const CarritoContext = createContext<CarritoValue | null>(null);

export function CarritoProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>(() => leerCarrito());

  useEffect(() => {
    localStorage.setItem(KEY_CARRITO, JSON.stringify(items));
  }, [items]);

  function agregar(producto: Producto, cantidad = 1) {
    setItems((prev) => {
      const existente = prev.find((i) => i.producto.id === producto.id);
      if (existente) {
        const nuevaCantidad = Math.min(existente.cantidad + cantidad, Math.max(producto.stock, 0));
        return prev.map((i) =>
          i.producto.id === producto.id ? { ...i, cantidad: nuevaCantidad } : i,
        );
      }
      const inicial = Math.min(cantidad, Math.max(producto.stock, 0));
      if (inicial <= 0) return prev;
      return [...prev, { producto, cantidad: inicial }];
    });
  }

  function quitar(id: number) {
    setItems((prev) => prev.filter((i) => i.producto.id !== id));
  }

  function cambiarCantidad(id: number, cantidad: number) {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.producto.id !== id) return i;
          const max = Math.max(i.producto.stock, 0);
          return { ...i, cantidad: Math.min(Math.max(cantidad, 0), max) };
        })
        .filter((i) => i.cantidad > 0),
    );
  }

  function vaciar() {
    setItems([]);
  }

  const cantidadTotal = useMemo(() => items.reduce((acc, i) => acc + i.cantidad, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((acc, i) => acc + i.producto.precio * i.cantidad, 0),
    [items],
  );

  return (
    <CarritoContext.Provider value={{ items, cantidadTotal, subtotal, agregar, quitar, cambiarCantidad, vaciar }}>
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const ctx = useContext(CarritoContext);
  if (!ctx) throw new Error('useCarrito fuera de CarritoProvider');
  return ctx;
}
