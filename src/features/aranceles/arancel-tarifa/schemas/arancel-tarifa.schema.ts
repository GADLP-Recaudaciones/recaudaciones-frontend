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

  tipo: z
    .string()
    .trim()
    .max(20, "El tipo no debe superar los 20 caracteres")
    .optional(),

  descripcion: z
    .string()
    .trim()
    .max(1000, "La descripción no debe superar los 1000 caracteres")
    .nullable()
    .optional(),

  tipo_moneda: z
    .string()
    .trim()
    .max(10, "El tipo de moneda no debe superar los 10 caracteres")
    .optional(),
});
