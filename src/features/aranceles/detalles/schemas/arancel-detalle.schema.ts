import { z } from "zod";
import { idRequerido, textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de detalles de arancel. */
export const arancelDetalleSchema = z.object({
  arancel_general_id: idRequerido("El arancel general"),

  nro_arancel: textoRequerido("El número de arancel", 50),
  grupo: textoRequerido("El grupo del detalle de arancel", 50),
  descripcion: textoRequerido("La descripción", 250),
});
