import { z } from "zod";
import {
  emailOpcional,
  fechaOpcional,
  fechaRequerida,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de personas naturales. */
export const personaNaturalSchema = z.object({
  tipo_documento: textoRequerido("El tipo de documento", 20),
  numero_documento: textoRequerido("El número de documento", 30),
  complemento: textoOpcional("El complemento", 10),
  expedido: textoOpcional("El expedido", 10),
  nombres: textoRequerido("Los nombres", 150),
  apellido_paterno: textoOpcional("El apellido paterno", 150),
  apellido_materno: textoOpcional("El apellido materno", 150),
  apellido_casada: textoOpcional("El apellido de casada", 150),
  fecha_nacimiento: fechaOpcional("La fecha de nacimiento"),
  telefono: textoOpcional("El teléfono", 20),
  email: emailOpcional(),
  domicilio: textoOpcional("El domicilio", 250),
});

/** Campos obligatorios del registro de personas dentro de atención tributaria. */
export const personaNaturalAtencionSchema = personaNaturalSchema.extend({
  apellido_paterno: textoRequerido("El apellido paterno", 150),
  fecha_nacimiento: fechaRequerida("La fecha de nacimiento"),
});

