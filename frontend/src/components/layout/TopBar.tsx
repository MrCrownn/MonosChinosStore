import { useEffect, useState } from 'react';

const MENSAJES = [
  '🚚 Despacho a todo Chile por Starken / Chilexpress / CorreosChile',
  '🔒 Compra 100% segura — Garantía total en tu pedido',
  '📦 Envíos semanales — Productos 100% originales importados',
];

export function TopBar() {
  const [idx, setIdx] = useState(0);
  const [opacidad, setOpacidad] = useState(1);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setOpacidad(0);
      setTimeout(() => {
        setIdx((i) => (i + 1) % MENSAJES.length);
        setOpacidad(1);
      }, 400);
    }, 3000);
    return () => clearInterval(intervalo);
  }, []);

  return (
    <div className="top-bar">
      <div className="container text-center">
        <span style={{ transition: 'opacity 0.4s', opacity: opacidad }}>{MENSAJES[idx]}</span>
      </div>
    </div>
  );
}
