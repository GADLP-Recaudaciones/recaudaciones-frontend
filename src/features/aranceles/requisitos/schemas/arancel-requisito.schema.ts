import { z } from "zod";
import { idRequerido, numeroRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de requisitos del arancel. */
export const arancelRequisitoSchema = z.object({
  arancel_detalle_id: idRequerido("El detalle del arancel"),
  requisito_id: idRequerido("El requisito"),
  orden: numeroRequerido("El orden", {
    min: 1,
    max: 32767,
    entero: true,
  }),
});

export const arancelRequisitoBulkSchema = z.object({
  arancel_detalle_id: idRequerido("El detalle del arancel"),
  requisitos: z
    .array(
      z.object({
        requisito_id: idRequerido("El requisito"),
        orden: z.coerce
          .number()
          .int("El orden debe ser un número entero")
          .min(1, "El orden mínimo es 1")
          .max(32767, "El orden máximo es 32767"),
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
