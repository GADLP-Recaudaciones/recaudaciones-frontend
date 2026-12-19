import { z } from "zod";

export const arancelCalculoSchema = z.object({
  arancel_detalle_id: z.string().optional(),
  nombre: z.string().min(1, "El nombre es obligatorio").max(150),
  vigencia_desde: z.string().min(1, "La fecha de vigencia es obligatoria"),
  vigencia_hasta: z.string().optional().or(z.literal("")),
  origen_calculo: z.string().min(1, "El origen es obligatorio"),
  tipo_calculo: z.string().min(1, "El tipo de cálculo es obligatorio"),
});
