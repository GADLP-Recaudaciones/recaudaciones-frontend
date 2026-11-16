import { z } from "zod";
import {
  idOpcional,
  idRequerido,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de aranceles generales. */
export const arancelGeneralSchema = z.object({
  dependencia_id: idRequerido("La dependencia"),
  nro_arancel_gral: textoRequerido("El número de arancel", 15),
  descripcion: textoRequerido("La descripción", 200),
  cuenta_destino_id: idOpcional("La cuenta destino"),
});
