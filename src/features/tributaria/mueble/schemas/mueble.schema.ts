import { z } from "zod";
import { numeroOpcional, textoOpcional, textoRequerido } from "@/features/shared/schemas/zod";

export const muebleSchema = z.object({
  tipo_bien: textoRequerido("El tipo de bien", 50),
  descripcion: textoRequerido("La descripción", 250),
  matricula: textoOpcional("La matrícula", 50),
  marca: textoOpcional("La marca", 80),
  modelo: textoOpcional("El modelo", 80),
  anio: numeroOpcional("El año", { min: 1900, entero: true }),
  placa: textoOpcional("La placa", 20),
  valor: textoOpcional("El valor"),
  detalle: z.string().optional().refine((value) => {
    if (!value?.trim()) return true;
    try {
      const parsed: unknown = JSON.parse(value);
      return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
    } catch {
      return false;
    }
  }, "El detalle debe ser un objeto JSON válido"),
  eslora: textoOpcional("La eslora"),
  material_construccion: textoOpcional("El material de construcción", 120),
  potencia_motor: textoOpcional("La potencia del motor"),
  cilindrada: textoOpcional("La cilindrada"),
  procedencia: textoOpcional("La procedencia", 120),
});
