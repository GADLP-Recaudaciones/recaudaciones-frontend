import { z } from "zod";
import { idRequerido, textoRequerido } from "@/features/shared/schemas/zod";

export const subtipoTramiteSchema = z.object({
  tipo_tramite_id: idRequerido("el tipo de trámite"),
  nombre: textoRequerido("El nombre", 150),
});
