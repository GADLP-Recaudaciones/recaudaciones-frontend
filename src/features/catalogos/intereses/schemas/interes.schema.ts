import { z } from "zod";
import { fechaRequerida, numeroRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de intereses. */
export const interesSchema = z.object({
  fecha_publicacion: fechaRequerida("La fecha de publicación"),
  valor: numeroRequerido("El valor", { min: 4, max: 8 }),
});
