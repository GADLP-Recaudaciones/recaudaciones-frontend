import { z } from "zod";
import { textoRequerido } from "@/features/shared/schemas/zod";

/** Validación del formulario de configuración de cálculo. */
export const arancelCalculoSchema = z
  .object({
    arancel_detalle_id: z
      .string({
        error: "Debe seleccionar un detalle de arancel",
      })
      .uuid("El identificador del detalle de arancel debe ser un UUID válido"),

    nombre: textoRequerido("El nombre", 150),

    vigencia_desde: z
      .string()
      .min(1, "La fecha de inicio es obligatoria")
      .date("La fecha de inicio no es válida"),

    vigencia_hasta: z
      .string()
      .optional()
      .nullable()
      .refine(
        (fecha) => !fecha || !Number.isNaN(Date.parse(fecha)),
        "La fecha de finalización no es válida",
      ),
  })
  .refine(
    (datos) =>
      !datos.vigencia_hasta || datos.vigencia_hasta >= datos.vigencia_desde,
    {
      message:
        "La fecha de finalización no puede ser anterior a la fecha de inicio",
      path: ["vigencia_hasta"],
    },
  );
