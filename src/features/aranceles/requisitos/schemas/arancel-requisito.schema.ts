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
