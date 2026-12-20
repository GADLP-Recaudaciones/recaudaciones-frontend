import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de inicio de sesión. */
export const loginSchema = z.object({
  username: textoRequerido("El usuario", 50),
  password: z.string().min(1, "Ingrese la contraseña."),
});

export const loginSoloUsuarioSchema = loginSchema.pick({ username: true });

/** Visible solo en `next dev` y con opt-in explícito para desarrollo. */
export const permitirLoginDesarrolloSoloUsuario =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_AUTH_DEV_USERNAME_FALLBACK === "true";
