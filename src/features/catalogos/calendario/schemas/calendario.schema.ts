import { z } from "zod";
import {
  fechaRequerida,
  textoOpcional,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de calendario. */
export const calendarioSchema = z.object({
  fecha: fechaRequerida("La fecha"),
  habil: z.boolean(),
  descripcion: textoOpcional("La descripción", 120),
});
