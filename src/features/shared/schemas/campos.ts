/**
 * Módulo: Compartido / Schemas
 * Archivo: campos.ts
 *
 * Normalización y validación básica de los valores que llegan desde los
 * formularios. Los Server Actions la usan antes de construir el DTO.
 */

/** Texto recortado; cualquier valor no textual se convierte en "". */
export function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/** Número tolerante a coma decimal; devuelve 0 si no es válido. */
export function numero(valor: unknown): number {
  const convertido = Number(texto(valor).replace(",", "."));
  return Number.isFinite(convertido) ? convertido : 0;
}

/** Texto opcional: devuelve null cuando está vacío. */
export function opcional(valor: unknown): string | null {
  return texto(valor) || null;
}

/** Entero positivo con valor mínimo. */
export function enteroPositivo(valor: unknown, minimo = 1): number {
  return Math.max(minimo, Math.trunc(numero(valor)));
}
