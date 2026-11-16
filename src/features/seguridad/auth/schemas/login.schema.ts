import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de inicio de sesión. */
export const loginSchema = z.object({
  username: textoRequerido("El usuario", 50),
  password: z.string().min(1, "Ingrese la contraseña."),
});
