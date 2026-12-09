import { z } from "zod";
import { idRequerido, numeroOpcional, textoRequerido } from "@/features/shared/schemas/zod";

const coordenada = numeroOpcional("la coordenada", { min: -180, max: 180 });

export const municipioSchema = z.object({
  codigo_municipio: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "El código debe contener exactamente 6 dígitos.")
    .or(z.literal(""))
    .optional(),
  provincia_id: idRequerido("la provincia"),
  nombre: textoRequerido("el nombre", 150),
  latitud: coordenada,
  longitud: coordenada,
}).superRefine((datos, contexto) => {
  const tieneLatitud = datos.latitud.trim() !== "";
  const tieneLongitud = datos.longitud.trim() !== "";
  if (tieneLatitud !== tieneLongitud) {
    contexto.addIssue({ code: "custom", path: [tieneLatitud ? "longitud" : "latitud"], message: "Ingrese ambas coordenadas o deje las dos vacías." });
  }
  if (tieneLatitud && (Number(datos.latitud) < -90 || Number(datos.latitud) > 90)) {
    contexto.addIssue({ code: "custom", path: ["latitud"], message: "La latitud debe estar entre -90 y 90." });
  }
  if (tieneLongitud && (Number(datos.longitud) < -180 || Number(datos.longitud) > 180)) {
    contexto.addIssue({ code: "custom", path: ["longitud"], message: "La longitud debe estar entre -180 y 180." });
  }
});