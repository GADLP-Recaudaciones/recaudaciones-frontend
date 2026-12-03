import { z } from "zod";
import {
  emailRequerido,
  textoOpcional,
  textoRequerido,
} from "@/features/shared/schemas/zod";

/**
 * Validación del formulario de usuarios.
 *
 * `unidad_organizacional_ids` es la lista N:N de unidades del usuario:
 * el primer elemento se persiste como unidad principal en el backend
 * y el resto como unidades adicionales en la tabla puente.
 */
export const usuarioSchema = z
  .object({
    username: textoRequerido("El usuario", 50),
    email: emailRequerido("El correo electrónico"),
    ci: textoRequerido("La CI", 30),
    nombres: textoRequerido("Los nombres", 100),
    apellido_paterno: textoOpcional("El apellido paterno", 100),
    apellido_materno: textoOpcional("El apellido materno", 100),
    celular: textoOpcional("El celular", 20),
    unidad_organizacional_ids: z
      .array(z.string().min(1))
      .min(1, "Seleccione al menos una unidad organizacional."),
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