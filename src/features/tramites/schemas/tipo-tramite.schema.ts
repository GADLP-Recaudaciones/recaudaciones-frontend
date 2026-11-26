import { z } from "zod";
import { textoOpcional, textoRequerido } from "@/features/shared/schemas/zod";

export const tipoTramiteSchema = z.object({
  nombre: textoRequerido("El nombre", 150),
  grupo: z.enum(["VUT", "TRIBUTARIO"], {
    error: "Seleccione un grupo válido.",
  }),
  descripcion: textoOpcional("La descripción", 1000),
});
