import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de permisos. */
export const permisoSchema = z.object({
  codigo: textoRequerido("El código", 100),
  descripcion: textoRequerido("La descripción", 500),
});
