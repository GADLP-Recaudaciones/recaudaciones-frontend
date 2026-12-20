import { redirect } from "next/navigation";
import { obtenerPagoVutActionTA } from "../acciones";

/** Impide abrir pasos editables de un ingreso cuyo pago ya fue confirmado. */
export async function verificarEdicionIngresoVut(
  tramiteId: string,
  ingresoId: string,
): Promise<string | null> {
  const resultado = await obtenerPagoVutActionTA(tramiteId, ingresoId);
  if (!resultado.ok) return resultado.mensaje;
  if (resultado.pago?.estado_pago === "PAGADO") {
    redirect(
      `/tramite-aranceles/expedientes/${encodeURIComponent(tramiteId)}/finalizacion?ingreso=${encodeURIComponent(ingresoId)}`,
    );
  }
  return null;
}
