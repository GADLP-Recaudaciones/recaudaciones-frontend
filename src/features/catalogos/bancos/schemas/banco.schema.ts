import { z } from "zod";
import { textoOpcional, textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de bancos. */
export const bancoSchema = z.object({
  nombre: textoRequerido("El nombre", 100),
  codigo_bc: textoOpcional("El código BC", 10),
});
