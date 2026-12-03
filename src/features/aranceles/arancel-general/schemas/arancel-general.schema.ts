import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de aranceles generales. */
export const arancelGeneralSchema = z.object({
  unidad_ejecutora_id: z
    .string({
      error: "La unidad ejecutora debe ser un identificador válido",
    })
    .uuid("El identificador de la unidad ejecutora no es válido"),

  nombre: textoRequerido("El nombre", 150),

  descripcion: z
    .string()
    .max(2000, "La descripción no debe superar los 2000 caracteres")
    .nullable()
    .optional(),

  codigo: z
    .string({
      error: "El código debe ser un texto",
    })
    .trim()
    .min(1, "El código no puede estar vacío")
    .max(150, "El código no debe superar los 150 caracteres"),
});
