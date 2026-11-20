import { z } from "zod";
import {
  idRequerido,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de cuentas bancarias. */
export const cuentaBancariaSchema = z.object({
  banco_id: idRequerido("El banco"),
  unidad_organizacional_id: idRequerido("La unidad organizacional"),
  nro_cuenta: textoRequerido("El número de cuenta", 50).regex(
    /^\d+$/,
    "El número de cuenta solo debe contener dígitos.",
  ),
  nombre_cuenta: textoRequerido("El nombre de la cuenta", 150),
  tipo: textoRequerido("El tipo", 30),
});
