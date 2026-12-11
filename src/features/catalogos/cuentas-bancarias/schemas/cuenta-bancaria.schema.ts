import { z } from "zod";
import {
  idRequerido,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de cuentas bancarias. */
export const cuentaBancariaSchema = z.object({
  banco_id: idRequerido("El banco"),
  unidad_organizacional_id: idRequerido("La unidad organizacional"),
  // Permitimos números y guiones (ej. 1-4707200)
  nro_cuenta: textoRequerido("El número de cuenta", 50).regex(
    /^[0-9-]+$/,
    "El número de cuenta solo debe contener números y guiones.",
  ),
  nombre_cuenta: textoRequerido("El nombre de la cuenta", 150),
  tipo: textoRequerido("El tipo", 30),
});
