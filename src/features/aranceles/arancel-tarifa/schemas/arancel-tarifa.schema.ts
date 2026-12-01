import { z } from "zod";
import {
  fechaRequerida,
  idRequerido,
  numeroRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de tarifas de arancel. */
export const arancelTarifaSchema = z.object({
  arancel_detalle_id: idRequerido("El detalle de arancel"),
  vigente_desde: fechaRequerida("La fecha de inicio"),
  vigente_hasta: z.string().nullable().optional().or(z.literal("")),
  monto: numeroRequerido("El monto de la tarifa"),
});
