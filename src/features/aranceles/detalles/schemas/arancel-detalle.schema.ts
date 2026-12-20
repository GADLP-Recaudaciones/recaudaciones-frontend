import { z } from "zod";
import { idRequerido, textoRequerido } from "@/features/shared/schemas/zod";

/**
 * Validación del formulario de detalles de arancel.
 * ⚠️ `nro_arancel` NO se valida: el backend lo genera.
 */
export const arancelDetalleSchema = z.object({
  arancel_general_id: idRequerido("El arancel general"),

  grupo: textoRequerido("El grupo del detalle de arancel", 50),
  descripcion: textoRequerido("La descripción", 250),

  codigo_anterior: z
    .string()
    .trim()
    .max(50, "El código anterior no debe superar los 50 caracteres")
    .nullable()
    .optional(),
});
