import { z } from "zod";
import {
  fechaOpcional,
  fechaRequerida,
  idRequerido,
  numeroRequerido,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de tarifas. */
export const tarifaSchema = z.object({
  arancel_det_id: idRequerido("El detalle de arancel"),
  vigente_desde: fechaRequerida("La vigencia desde"),
  vigente_hasta: fechaOpcional("La vigencia hasta"),
  monto: numeroRequerido("El monto", { min: 0 }),
  referencia_aprobacion: textoRequerido("La referencia de aprobación", 200),
});
