import { z } from "zod";
import {
  emailOpcional,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** ValidaciÃ³n del formulario de personas jurÃ­dicas. */
export const personaJuridicaSchema = z.object({
  nit: textoRequerido("El NIT", 30),
  razon_social: textoRequerido("La razÃ³n social", 250),
  telefono: textoOpcional("El telÃ©fono", 20),
  email: emailOpcional(),
  domicilio: textoOpcional("El domicilio", 250),
});

