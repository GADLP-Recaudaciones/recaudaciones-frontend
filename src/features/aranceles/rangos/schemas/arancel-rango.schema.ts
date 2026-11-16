import { z } from "zod";
import {
  idRequerido,
  numeroOpcional,
  numeroRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de rangos de tarifa. */
export const arancelRangoSchema = z.object({
  tarifa_id: idRequerido("La tarifa"),
  desde: numeroRequerido("El desde", { min: 0 }),
  hasta: numeroOpcional("El hasta", { min: 0 }),
  base_fija: numeroRequerido("La base fija", { min: 0 }),
  porcentaje: numeroRequerido("El porcentaje", { min: 0, max: 99.9999 }),
  excedente: numeroRequerido("El excedente", { min: 0 }),
});
