import { z } from "zod";
import { textoRequerido, idOpcional } from "@/features/shared/schemas/zod";

/** Validación del formulario de unidades organizacionales. */
export const UnidadOrganizacionalSchema = z.object({
  codigo: textoRequerido("El código", 30),
  nombre: textoRequerido("El nombre", 200),
  tipo: textoRequerido("El tipo", 30),
  gestion: z
    .string()
    .trim()
    .min(1, "Ingrese la gestión.")
    .refine(
      (valor) => {
        const numero = Number(valor);
        return Number.isInteger(numero) && numero >= 2000 && numero <= 2100;
      },
      "La gestión debe ser un año entre 2000 y 2100.",
    ),
  unidad_superior_id: idOpcional("La unidad superior"),
});

/** Tipo inferido para los valores del formulario. */
export type UnidadOrganizacionalFormValues = z.infer<
  typeof UnidadOrganizacionalSchema
>;