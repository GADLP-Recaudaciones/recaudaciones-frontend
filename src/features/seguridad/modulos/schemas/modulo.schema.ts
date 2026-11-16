import { z } from "zod";
import {
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de módulos. */
export const moduloSchema = z.object({
  nombre: textoRequerido("El nombre", 150),
  codigo: textoRequerido("El código", 50),
  ruta: textoRequerido("La ruta", 250).regex(
    /^\//,
    "La ruta debe empezar con /.",
  ),
  descripcion: textoOpcional("La descripción", 500),
});
