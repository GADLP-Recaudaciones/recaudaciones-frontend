import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de roles. */
export const rolSchema = z.object({
  codigo: textoRequerido("El código", 40).regex(
    /^[A-Z0-9_]+$/,
    "Use mayúsculas, números y guion bajo.",
  ),
  descripcion: textoRequerido("La descripción", 150),
});
