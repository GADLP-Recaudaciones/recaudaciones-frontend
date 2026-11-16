import { z } from "zod";
import type { ValoresFormulario } from "../crud/tipos";

/**
 * Módulo: Compartido / Schemas
 * Archivo: zod.ts
 *
 * Helpers de validación con Zod para los formularios de catálogos y
 * aranceles. Los esquemas trabajan sobre los valores crudos del formulario
 * (texto/booleano) y producen errores por nombre de campo.
 */

export type EsquemaFormulario = z.ZodType<ValoresFormulario>;

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Texto obligatorio con longitud máxima. */
export function textoRequerido(etiqueta: string, max = 255) {
  return z
    .string()
    .trim()
    .min(1, `${etiqueta} es obligatorio.`)
    .max(max, `${etiqueta} no debe superar ${max} caracteres.`);
}

/** Texto opcional; acepta cadena vacía. */
export function textoOpcional(etiqueta: string, max = 255) {
  return z
    .string()
    .trim()
    .max(max, `${etiqueta} no debe superar ${max} caracteres.`);
}

/** Correo opcional; vacío se considera no informado. */
export function emailOpcional(etiqueta = "El correo") {
  return z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || EMAIL.test(valor),
      `${etiqueta} no tiene un formato válido.`,
    );
}

/** Fecha obligatoria en formato AAAA-MM-DD. */
export function fechaRequerida(etiqueta: string) {
  return z
    .string()
    .trim()
    .regex(FECHA, `${etiqueta} debe tener formato AAAA-MM-DD.`);
}

/** Fecha opcional; vacía se considera no informada. */
export function fechaOpcional(etiqueta: string) {
  return z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || FECHA.test(valor),
      `${etiqueta} debe tener formato AAAA-MM-DD.`,
    );
}

/** UUID obligatorio para selects de relación. */
export function idRequerido(etiqueta: string) {
  return z
    .string()
    .trim()
    .min(1, `${etiqueta} es obligatorio.`)
    .regex(UUID, `${etiqueta} no es válido.`);
}

/** UUID opcional para selects de relación. */
export function idOpcional(etiqueta: string) {
  return z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || UUID.test(valor),
      `${etiqueta} no es válido.`,
    );
}

/** Número obligatorio expresado como texto, con rango y enteros. */
export function numeroRequerido(
  etiqueta: string,
  opciones: { min?: number; max?: number; entero?: boolean } = {},
) {
  return z
    .string()
    .trim()
    .min(1, `${etiqueta} es obligatorio.`)
    .refine(
      (valor) => esNumeroValido(valor, opciones),
      `${etiqueta} debe ser un número válido.`,
    );
}

/** Número opcional; vacío se considera no informado. */
export function numeroOpcional(
  etiqueta: string,
  opciones: { min?: number; max?: number; entero?: boolean } = {},
) {
  return z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || esNumeroValido(valor, opciones),
      `${etiqueta} debe ser un número válido.`,
    );
}

function esNumeroValido(
  valor: string,
  opciones: { min?: number; max?: number; entero?: boolean },
): boolean {
  const numero = Number(valor.replace(",", "."));
  if (!Number.isFinite(numero)) return false;
  if (opciones.entero && !Number.isInteger(numero)) return false;
  if (opciones.min !== undefined && numero < opciones.min) return false;
  if (opciones.max !== undefined && numero > opciones.max) return false;
  return true;
}

/** Resultado de validar un formulario. */
export type ResultadoValidacion =
  | { ok: true; datos: ValoresFormulario }
  | { ok: false; mensaje: string; errores: Record<string, string> };

/**
 * Valida los valores del formulario con un esquema Zod.
 *
 * Devuelve el primer error por campo para mostrarlo en el `TextField`.
 */
export function validarFormulario(
  esquema: EsquemaFormulario,
  valores: ValoresFormulario,
): ResultadoValidacion {
  const resultado = esquema.safeParse(valores);
  if (resultado.success) {
    return { ok: true, datos: valores };
  }

  const errores: Record<string, string> = {};
  for (const issue of resultado.error.issues) {
    const campo = String(issue.path[0] ?? "formulario");
    if (!errores[campo]) errores[campo] = issue.message;
  }

  return {
    ok: false,
    mensaje: "Revisa los campos marcados en el formulario.",
    errores,
  };
}
