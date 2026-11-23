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
    .regex(/^\d{4}$/, "La gestión debe ser un año de 4 dígitos."),
  unidad_superior_id: idOpcional("La unidad superior"),
});

/** Tipo inferido para los valores del formulario. */
export type UnidadOrganizacionalFormValues = z.infer<
  typeof UnidadOrganizacionalSchema
>;