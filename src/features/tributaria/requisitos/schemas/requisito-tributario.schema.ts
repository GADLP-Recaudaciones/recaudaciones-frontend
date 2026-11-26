import { z } from "zod";
import { idRequerido, numeroRequerido } from "@/features/shared/schemas/zod";

export const requisitoTributarioSchema = z.object({
  tipo_tramite_id: idRequerido("el tipo de trámite"),
  requisito_ids: z
    .array(idRequerido("el requisito"))
    .min(1, "Selecciona al menos un requisito del catálogo."),
  orden: numeroRequerido("El orden", { min: 0, entero: true }),
});

export const actualizarRequisitoTributarioSchema = z.object({
  tipo_tramite_id: idRequerido("el tipo de trámite"),
  requisito_id: idRequerido("el requisito"),
  orden: numeroRequerido("El orden", { min: 0, entero: true }),
});
