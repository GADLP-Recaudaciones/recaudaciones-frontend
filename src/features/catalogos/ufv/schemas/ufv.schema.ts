import { z } from "zod";
import { fechaRequerida, numeroRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de UFV. */
export const ufvSchema = z.object({
  fecha: fechaRequerida("La fecha"),
  valor: numeroRequerido("El valor", { min: 0.000001 }),
});
