import { z } from "zod";
import { idRequerido } from "@/features/shared/schemas/zod";

export const arancelRequisitoSchema = z.object({
  arancel_detalle_id: idRequerido("El detalle del arancel"),
  requisito_id: idRequerido("El requisito"),
  orden: z
    .union([z.string(), z.number()])
    .transform((v) => Number(String(v).trim()))
    .pipe(
      z
        .number()
        .int("El orden debe ser un número entero.")
        .min(1, "El orden mínimo es 1.")
        .max(32767, "El orden máximo es 32767."),
    ),
});

export const arancelRequisitoCrearSchema = arancelRequisitoSchema.omit({
  orden: true,
});

export const arancelRequisitoBulkSchema = z.object({
  arancel_detalle_id: idRequerido("El detalle del arancel"),
  requisitos: z
    .array(
      z.object({
        requisito_id: idRequerido("El requisito"),
      }),
    )
    .min(1, "Debes agregar al menos un requisito")
    .refine(
      (requisitos) =>
        new Set(requisitos.map((r) => r.requisito_id)).size ===
        requisitos.length,
      "No puedes agregar requisitos duplicados",
    ),
});
