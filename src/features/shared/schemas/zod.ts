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

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Pasa el artículo inicial a minúscula: "El banco" → "el banco". */
function minuscula(etiqueta: string): string {
  if (!etiqueta) return etiqueta;
  return etiqueta.charAt(0).toLocaleLowerCase("es") + etiqueta.slice(1);
}

/** Texto obligatorio con longitud máxima. */
export function textoRequerido(etiqueta: string, max = 255) {
  return z
    .string()
    .trim()
    .min(1, `Ingrese ${minuscula(etiqueta)}.`)
    .max(max, `Máximo ${max} caracteres.`);
}

/** Texto opcional; acepta cadena vacía. */
export function textoOpcional(etiqueta: string, max = 255) {
  return z.string().trim().max(max, `Máximo ${max} caracteres.`);
}

/** Correo opcional; vacío se considera no informado. */
export function emailOpcional() {
  return z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || EMAIL.test(valor),
      "Ingrese un correo válido.",
    );
}

/** Correo obligatorio. */
export function emailRequerido(etiqueta = "El correo") {
  return z
    .string()
    .trim()
    .min(1, `Ingrese ${minuscula(etiqueta)}.`)
    .refine((valor) => EMAIL.test(valor), "Ingrese un correo válido.");
}

/** Fecha obligatoria en formato AAAA-MM-DD. */
export function fechaRequerida(etiqueta: string) {
  return z
    .string()
    .trim()
    .min(1, `Seleccione ${minuscula(etiqueta)}.`)
    .regex(FECHA, "Seleccione una fecha válida.");
}

/** Fecha opcional; vacía se considera no informada. */
export function fechaOpcional(etiqueta: string) {
  return z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || FECHA.test(valor),
      `Seleccione una fecha válida para ${minuscula(etiqueta)}.`,
    );
}

/** UUID obligatorio para selects de relación. */
export function idRequerido(etiqueta: string) {
  return z
    .string()
    .trim()
    .min(1, `Elija ${minuscula(etiqueta)}.`)
    .regex(UUID, "Elija una opción válida.");
}

/** UUID opcional para selects de relación. */
export function idOpcional(etiqueta: string) {
  return z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || UUID.test(valor),
      `Elija una opción válida para ${minuscula(etiqueta)}.`,
    );
}

/** Convierte el valor crudo (string o number) a string normalizado. */
function aTextoNumerico(valor: unknown): string {
  if (typeof valor === "number") {
    return Number.isFinite(valor) ? String(valor) : "";
  }
  if (typeof valor === "string") return valor;
  return "";
}

/** Número obligatorio; acepta string o number del formulario. */
export function numeroRequerido(
  etiqueta: string,
  opciones: { min?: number; max?: number; entero?: boolean } = {},
) {
  return z
    .union([z.string(), z.number()])
    .transform(aTextoNumerico)
    .refine((valor) => valor.trim() !== "", {
      message: `Ingrese ${minuscula(etiqueta)}.`,
    })
    .refine(
      (valor) => esNumeroValido(valor, opciones),
      "Ingrese un valor numérico válido.",
    );
}

/** Número opcional; acepta string o number del formulario. */
export function numeroOpcional(
  etiqueta: string,
  opciones: { min?: number; max?: number; entero?: boolean } = {},
) {
  return z
    .union([z.string(), z.number()])
    .transform(aTextoNumerico)
    .refine(
      (valor) => valor.trim() === "" || esNumeroValido(valor, opciones),
      `Ingrese un valor numérico válido para ${minuscula(etiqueta)}.`,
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
