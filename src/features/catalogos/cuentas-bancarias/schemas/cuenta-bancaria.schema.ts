import { z } from "zod";
import {
  idOpcional,
  idRequerido,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de cuentas bancarias. */
export const cuentaBancariaSchema = z.object({
  banco_id: idRequerido("El banco"),
  unidad_organizacional_id: idOpcional("La unidad organizacional"),
  nro_cuenta: textoRequerido("El número de cuenta", 50),
  nombre_cuenta: textoRequerido("El nombre de la cuenta", 150),
  tipo: textoRequerido("El tipo", 30),
});
