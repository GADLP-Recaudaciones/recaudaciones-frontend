import { z } from "zod";
import { textoOpcional, textoRequerido } from "@/features/shared/schemas/zod";

export const tipoTramiteTributarioSchema = z.object({
  codigo: textoRequerido("El código", 30),
  nombre: textoRequerido("El nombre", 150),
  ocurrencia: z.boolean(),
  descripcion: textoOpcional("La descripción", 1000),
});