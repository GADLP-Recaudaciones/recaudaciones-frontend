import { z } from "zod";
import { idRequerido, numeroRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de requisitos del trámite. */
export const arancelRequisitoSchema = z.object({
  tipo_tramite_id: idRequerido("El tipo de trámite"),
  requisito_catalogo_id: idRequerido("El requisito"),
  orden: numeroRequerido("El orden", { min: 1, entero: true }),
  obligatorio: z.boolean(),
});
