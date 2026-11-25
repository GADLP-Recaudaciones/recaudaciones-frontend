import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de permisos. */
export const permisoSchema = z.object({
  modulo_id: z
    .string({ message: "El módulo es obligatorio" })
    .uuid({ message: "Selecciona un módulo válido" }),
  codigo: textoRequerido("El código", 100),
  descripcion: textoRequerido("La descripción", 500),
});