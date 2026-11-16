import { z } from "zod";
import {
  emailOpcional,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de personas jurídicas. */
export const personaJuridicaSchema = z.object({
  nit: textoRequerido("El NIT", 30),
  razon_social: textoRequerido("La razón social", 250),
  telefono: textoOpcional("El teléfono", 20),
  email: emailOpcional("El correo"),
  domicilio: textoOpcional("El domicilio", 250),
});
