/**
 * Módulo: Compartido / Utils
 * Archivo: opciones.ts
 *
 * Resuelve la etiqueta legible de un select a partir de su valor UUID.
 */
import type { OpcionSelect } from "@/features/shared/crud/tipos";

/** Devuelve la etiqueta de la opción o el UUID si no se encuentra. */
export function etiquetaOpcion(
  opciones: readonly OpcionSelect[],
  valor: string | null,
  vacio = "—",
): string {
  if (!valor) return vacio;
  return opciones.find((opcion) => opcion.valor === valor)?.etiqueta ?? valor;
}
