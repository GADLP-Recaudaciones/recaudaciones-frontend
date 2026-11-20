import { z } from "zod";
import {
  idOpcional,
  idRequerido,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de aranceles generales. */
export const arancelGeneralSchema = z.object({
  unidad_organizacional_id: idRequerido("La unidad organizacional"),
  nro_arancel_gral: textoRequerido("El número de arancel", 15),
  descripcion: textoRequerido("La descripción", 200),
  cuenta_destino_id: idOpcional("La cuenta destino"),
});
