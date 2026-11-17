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
  codigo_catastral: textoOpcional("El código catastral", 50),
});