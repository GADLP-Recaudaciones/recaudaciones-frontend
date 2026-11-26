import { z } from "zod";

/**
 * Convierte los valores provenientes del formulario
 * a números y evita aceptar campos vacíos como cero.
 */
const numeroRequerido = (nombre: string, maximo?: number, decimales = 2) =>
  z.preprocess(
    (valor) =>
      valor === "" || valor === null || valor === undefined
        ? undefined
        : Number(valor),
    z
      .number({
        error: `${nombre} debe ser un número válido`,
      })
      .finite(`${nombre} debe ser un número válido`)
      .min(0, `${nombre} no puede ser negativo`)
      .max(maximo ?? Number.MAX_SAFE_INTEGER, {
        message: `${nombre} excede el límite permitido`,
      })
      .refine(
        (valor) => Number(valor.toFixed(decimales)) === valor,
        `${nombre} admite máximo ${decimales} decimales`,
      ),
  );

/**
 * El límite superior puede quedar vacío.
 * En ese caso se interpreta como NULL.
 */
const numeroOpcional = z.preprocess(
  (valor) => {
    if (valor === "" || valor === undefined || valor === null) {
      return null;
    }

    return Number(valor);
  },
  z
    .number({
      error: "El límite superior debe ser un número válido",
    })
    .finite("El límite superior debe ser un número válido")
    .min(0, "El límite superior no puede ser negativo")
    .nullable(),
);

/** Validación de un rango individual. */
export const arancelCalculoDetalleSchema = z
  .object({
    arancel_calculo_id: z
      .string()
      .uuid("Debe seleccionar una configuración de cálculo válida"),

    desde: numeroRequerido("El límite inferior"),

    hasta: numeroOpcional,

    porcentaje_base: numeroRequerido("El porcentaje base", 100, 6),

    monto_base: numeroRequerido("El monto base"),

    porcentaje_excedente: numeroRequerido("El porcentaje excedente", 100, 6),
  })
  .refine((datos) => datos.hasta === null || datos.hasta >= datos.desde, {
    message: "El límite superior debe ser mayor o igual al límite inferior",
    path: ["hasta"],
  });

/** Validación de un rango para el registro múltiple. */
export const arancelCalculoDetalleItemSchema = z
  .object({
    desde: numeroRequerido("El límite inferior"),

    hasta: numeroOpcional,

    porcentaje_base: numeroRequerido("El porcentaje base", 100, 6),

    monto_base: numeroRequerido("El monto base"),

    porcentaje_excedente: numeroRequerido("El porcentaje excedente", 100, 6),
  })
  .refine((datos) => datos.hasta === null || datos.hasta >= datos.desde, {
    message: "El límite superior debe ser mayor o igual al límite inferior",
    path: ["hasta"],
  });

/** Validación para registrar varios rangos. */
export const arancelCalculoDetalleVariosSchema = z.object({
  arancel_calculo_id: z
    .string()
    .uuid("Debe seleccionar una configuración de cálculo válida"),

  detalles: z
    .array(arancelCalculoDetalleItemSchema)
    .min(1, "Debe registrar al menos un rango de cálculo"),
});

export type ArancelCalculoDetalleVariosForm = z.input<
  typeof arancelCalculoDetalleVariosSchema
>;

export type ArancelCalculoDetalleVariosValidado = z.output<
  typeof arancelCalculoDetalleVariosSchema
>;
