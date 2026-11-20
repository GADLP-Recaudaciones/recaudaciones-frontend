import { z } from "zod";
import { idRequerido, textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de unidades ejecutoras. */
export const unidadEjecutoraSchema = z.object({
  tipo_arancel_id: idRequerido("El tipo de arancel"),
  unidad_organizacional_id: idRequerido("La unidad organizacional"),
  nombre: textoRequerido("El nombre", 150),
  codigo: textoRequerido("El código", 30),
});
