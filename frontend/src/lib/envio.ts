export const ENVIO_GRATIS_DESDE = 50000;
export const COSTO_ENVIO = 4990;

export function calcularEnvio(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;
}
