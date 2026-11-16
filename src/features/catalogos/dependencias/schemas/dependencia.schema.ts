import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de dependencias. */
export const dependenciaSchema = z.object({
  codigo: textoRequerido("El código", 20),
  abreviacion: textoRequerido("La abreviación", 30),
  nombre: textoRequerido("El nombre", 200),
});
