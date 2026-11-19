import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de tipos de arancel. */
export const tipoArancelSchema = z.object({
  nombre: textoRequerido("El nombre", 150),
  tipo: textoRequerido("El tipo", 50),
  grupo: textoRequerido("El grupo", 100),
});
