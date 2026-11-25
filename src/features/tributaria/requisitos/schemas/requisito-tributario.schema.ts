import { z } from "zod";
import { idRequerido, numeroRequerido } from "@/features/shared/schemas/zod";

export const requisitoTributarioSchema = z.object({
  tipo_tramite_id: idRequerido("el tipo de trámite"),
  requisito_id: idRequerido("el requisito"),
  orden: numeroRequerido("El orden", { min: 0, entero: true }),
});
