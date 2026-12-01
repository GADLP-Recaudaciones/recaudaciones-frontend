import { z } from "zod";
import { idRequerido, textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de detalles de arancel. */
export const arancelDetalleSchema = z
  .object({
    arancel_general_id: idRequerido("El arancel general"),
    unidad_ejecutora_id: idRequerido("La unidad ejecutora"),

    nro_arancel: textoRequerido("El número de arancel", 50),
    grupo: textoRequerido("El grupo del detalle de arancel", 50),
    descripcion: textoRequerido("La descripción", 250),

    monto_variable: z.boolean(),

    monto: z.preprocess(
      (valor) => {
        if (valor === "" || valor === null || valor === undefined) {
          return null;
        }

        if (typeof valor === "string") {
          const numero = Number(valor.replace(",", "."));
          return Number.isFinite(numero) ? numero : valor;
        }

        return valor;
      },
      z
        .number({
          error: "Ingresa un monto válido",
        })
        .min(0, "El monto no puede ser negativo")
        .refine(
          (valor) => Number.isInteger(valor * 100),
          "El monto debe tener máximo 2 decimales",
        )
        .nullable(),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.monto_variable && data.monto === null) {
      ctx.addIssue({
        code: "custom",
        path: ["monto"],
        message: "Debes ingresar el monto cuando es variable",
      });
    }

    if (!data.monto_variable && data.monto !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["monto"],
        message: "El monto debe estar vacío cuando no es variable",
      });
    }
  });
