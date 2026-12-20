import { z } from "zod";
import { numeroOpcional, textoOpcional, textoRequerido } from "@/features/shared/schemas/zod";

export const muebleSchema = z.object({
  numero_mueble: textoRequerido("El número de mueble", 50),
  tipo_bien: textoRequerido("El tipo de bien", 50),
  descripcion: textoRequerido("La descripción", 250),
  matricula: textoOpcional("La matrícula", 50),
  marca: textoOpcional("La marca", 80),
  modelo: textoOpcional("El modelo", 80),
  anio: numeroOpcional("El año", { min: 1900, entero: true }),
  placa: textoOpcional("La placa", 20),
  valor: numeroOpcional("El valor", { min: 0 }),
  detalle: z.string().optional().refine((value) => {
    if (!value?.trim()) return true;
    try {
      const parsed: unknown = JSON.parse(value);
      return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
    } catch {
      return false;
    }
  }, "El detalle debe ser un objeto JSON válido"),
  eslora: numeroOpcional("La eslora", { min: 0 }),
  material_construccion: textoOpcional("El material de construcción", 120),
  potencia_motor: numeroOpcional("La potencia del motor", { min: 0 }),
  cilindrada: numeroOpcional("La cilindrada", { min: 0 }),
  procedencia: textoOpcional("La procedencia", 120),
  tipo_casco: textoOpcional("El tipo de casco", 50),
  tipo_vehiculo: textoOpcional("El tipo de vehículo", 50),
});
