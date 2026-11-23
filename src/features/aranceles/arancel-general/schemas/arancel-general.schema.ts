import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de aranceles generales. */
export const arancelGeneralSchema = z.object({
  nombre: textoRequerido("El nombre", 150),
  descripcion: z
    .string()
    .max(2000, "La descripción no debe superar los 2000 caracteres")
    .nullable()
    .optional(),
  codigo: textoRequerido("El codigo", 150),
});
