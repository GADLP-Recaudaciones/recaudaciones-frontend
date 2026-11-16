import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de requisitos. */
export const requisitoCatalogoSchema = z.object({
  codigo: textoRequerido("El código", 50),
  descripcion: textoRequerido("La descripción", 300),
});
