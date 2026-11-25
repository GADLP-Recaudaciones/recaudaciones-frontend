import { z } from "zod";
import {
  fechaOpcional,
  fechaRequerida,
  idRequerido,
  numeroRequerido,
  textoRequerido,
} from "@/features/shared/schemas/zod";

export const alicuotaSchema = z
  .object({
    tipo_tramite_id: idRequerido("el tipo de trámite"),
    parentesco: textoRequerido("el parentesco", 50),
    porcentaje: numeroRequerido("el porcentaje", { min: 0, max: 99.9999 }),
    vigente_desde: fechaRequerida("la fecha de inicio de vigencia"),
    vigente_hasta: fechaOpcional("la fecha de fin de vigencia"),
  })
  .refine(
    ({ vigente_desde, vigente_hasta }) =>
      !vigente_hasta || vigente_hasta >= vigente_desde,
    {
      path: ["vigente_hasta"],
      message: "La fecha final no puede ser anterior a la fecha inicial.",
    },
  );
