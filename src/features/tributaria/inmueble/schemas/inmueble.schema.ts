import { z } from "zod";
import {
  idRequerido,
  numeroRequerido,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

export const inmuebleSchema = z.object({
  subtipo_tramite_id: idRequerido("el subtipo de trámite"),
  codigo_catastral: textoOpcional("El código catastral", 50),
  folio_real: textoOpcional("El folio real", 80),
  direccion: textoRequerido("La dirección", 250),
  localidad: textoOpcional("La localidad", 150),
  urbano_rural: textoRequerido("El área (urbano/rural)", 10),
  superficie_total: numeroRequerido("La superficie total", { min: 0 }),
  tipo_vivienda: textoOpcional("El tipo de vivienda", 50),
  valor_catastral: textoOpcional("El valor catastral"),
  gestion: numeroRequerido("La gestión", { min: 1900, entero: true }),
});