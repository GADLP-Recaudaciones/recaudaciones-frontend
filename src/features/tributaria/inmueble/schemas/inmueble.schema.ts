import { z } from "zod";
import {
  numeroRequerido,
  numeroOpcional,
  textoOpcional,
  textoRequerido,
  idOpcional,
  idRequerido,
} from "@/features/shared/schemas/zod";

const camposInmueble = {
  numero_inmueble: textoRequerido("El número de inmueble", 50),
  provincia_id: idOpcional("la provincia"),
  municipio_id: idOpcional("el municipio"),
  codigo_catastral: textoOpcional("El código catastral", 50),
  folio_real: textoOpcional("El folio real", 80),
  direccion: textoRequerido("La dirección", 250),
  superficie_transferida: numeroOpcional("La superficie transferida", { min: 0 }),
  localidad: textoOpcional("La localidad", 150),
  zona: textoOpcional("La zona", 120),
  superficie_total: numeroRequerido("La superficie total", { min: 0 }),
  tipo_inmueble: textoOpcional("El tipo de inmueble", 80),
  valor_catastral: numeroOpcional("El valor catastral", { min: 0 }),
  unidad_medida: textoOpcional("La unidad de medida", 30),
  ambito: z
    .union([z.literal("URBANO"), z.literal("RURAL"), z.literal("")])
    .optional(),
  gestion_catastro: numeroRequerido("La gestión catastral", { min: 1900, entero: true }),
};

/** Validación compatible con inmuebles antiguos al editar. */
export const inmuebleSchema = z.object(camposInmueble);

/** El alta del catálogo exige provincia y municipio para georreferenciar. */
export const nuevoInmuebleSchema = z.object({
  ...camposInmueble,
  provincia_id: idRequerido("la provincia"),
  municipio_id: idRequerido("el municipio"),
});
