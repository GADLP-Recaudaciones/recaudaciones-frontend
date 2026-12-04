import { z } from "zod";
import { textoOpcional, textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de sucursales. */
export const sucursalSchema = z.object({
  nombre: textoRequerido("El nombre", 100),
  descripcion: textoOpcional("La descripción", 500),
  direccion: textoOpcional("La dirección", 250),
});