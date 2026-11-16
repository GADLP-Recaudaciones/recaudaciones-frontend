import { z } from "zod";
import {
  idRequerido,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de detalles de arancel. */
export const arancelDetalleSchema = z.object({
  arancel_general_id: idRequerido("El arancel general"),
  tipo_tramite_id: idRequerido("El tipo de trámite"),
  nro_arancel_det: textoRequerido("El número de detalle", 20),
  descripcion: textoRequerido("La descripción", 250),
  monto_variable: z.boolean(),
  unidad_calculo: textoOpcional("La unidad de cálculo", 80),
});
