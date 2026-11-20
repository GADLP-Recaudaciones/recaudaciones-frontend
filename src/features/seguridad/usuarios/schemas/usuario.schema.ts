import { z } from "zod";
import {
  emailRequerido,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/** Validación del formulario de usuarios. */
export const usuarioSchema = z
  .object({
    username: textoRequerido("El usuario", 50),
    email: emailRequerido("El correo electrónico"),
    ci: textoRequerido("La CI", 30),
    nombres: textoRequerido("Los nombres", 100),
    apellido_paterno: textoOpcional("El apellido paterno", 100),
    apellido_materno: textoOpcional("El apellido materno", 100),
    celular: textoOpcional("El celular", 20),
    unidad_organizacional_id: textoRequerido("La unidad organizacional", 100),
  })
  .refine(
    (datos) =>
      datos.apellido_paterno.trim().length > 0 ||
      datos.apellido_materno.trim().length > 0,
    {
      message: "Ingrese al menos un apellido (paterno o materno).",
      path: ["apellido_paterno"],
    },
  );
