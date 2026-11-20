import { z } from "zod";
import {
  idOpcional,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de tipos de trámite. */
export const tipoTramiteSchema = z.object({
  codigo: textoRequerido("El código", 30),
  nombre: textoRequerido("El nombre", 200),
  tipo_vut: textoRequerido("El tipo VUT", 30),
  unidad_organizacional_ejecutora_id: idOpcional("La unidad organizacional ejecutora"),
  descripcion: textoOpcional("La descripción", 500),
  requiere_hoja_ruta: z.boolean(),
  requiere_derivacion: z.boolean(),
});
