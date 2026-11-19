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

/** Fecha válida en formato YYYY-MM-DD; devuelve "" si no es válida. */
export function fecha(valor: unknown): string {
  const valorTexto = texto(valor);

  if (!valorTexto) return "";

  const fecha = new Date(`${valorTexto}T00:00:00`);

  if (Number.isNaN(fecha.getTime())) return "";

  return fecha.toISOString().slice(0, 10);
}

/** Fecha opcional: devuelve null cuando está vacía o no es válida. */
export function fechaOpcional(valor: unknown): string | null {
  return fecha(valor) || null;
}

/** Fecha y hora en formato ISO; devuelve "" si no es válida. */
export function fechaHora(valor: unknown): string {
  const valorTexto = texto(valor);

  if (!valorTexto) return "";

  const fecha = new Date(valorTexto);

  return Number.isNaN(fecha.getTime()) ? "" : fecha.toISOString();
}

/** Fecha y hora opcional: devuelve null cuando está vacía o no es válida. */
export function fechaHoraOpcional(valor: unknown): string | null {
  return fechaHora(valor) || null;
}
