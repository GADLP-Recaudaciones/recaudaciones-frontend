"use server";

import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { ejecutarAccionConDato } from "@/features/seguridad/auth/services/accion-protegida";
import type { PagoVut } from "../../services/servicio-pago-vut";
import {
  confirmarPagoQr,
  generarPagoQr,
  type GenerarPagoQr,
  type PagoQr,
} from "./servicios";

/**
 * Acciones del Pago QR (DEMO).
 *
 * AISLADO: no modifica acciones.ts global.
 * Para eliminar: borrar esta carpeta entera.
 */

export async function generarPagoQrActionTA(
  datos: GenerarPagoQr,
): Promise<{ ok: true; qr: PagoQr } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tramiteArancelPagoCrear,
    async ({ token }) => {
      const qr = await generarPagoQr(token, datos);
      return {
        dato: qr,
        mensaje: "El código QR se generó en modo simulación (DEMO).",
      };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return resultado.ok
    ? { ok: true, qr: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function confirmarPagoQrActionTA(
  referencia: string,
): Promise<
  { ok: true; pago: PagoVut; mensaje: string } | { ok: false; mensaje: string }
> {
  const secreto = process.env.SIMULACION_SECRET ?? "";
  if (!secreto) {
    return { ok: false, mensaje: "Falta SIMULACION_SECRET en el servidor." };
  }
  try {
    const pago = await confirmarPagoQr(referencia, secreto);
    return {
      ok: true,
      pago,
      mensaje:
        "El pago QR fue confirmado en modo demo. No se realizó ninguna transacción bancaria real.",
    };
  } catch (error) {
    return {
      ok: false,
      mensaje:
        error instanceof Error
          ? error.message
          : "No se pudo confirmar el pago QR.",
    };
  }
}
/* ────────────────────────────────────────────────────────────────────
 * Consulta única del pago QR por referencia (pantalla de éxito).
 * Para eliminar el modo QR: borrar esta acción.
 * ──────────────────────────────────────────────────────────────────── */

export async function consultarPagoQrActionTA(
  referencia: string,
): Promise<
  | { ok: true; pago: import("./servicios").PagoQrConsultado }
  | { ok: false; mensaje: string }
> {
  const secreto = process.env.SIMULACION_SECRET ?? "";
  if (!secreto) {
    return { ok: false, mensaje: "Falta SIMULACION_SECRET en el servidor." };
  }
  try {
    const { consultarPagoQr } = await import("./servicios");
    const pago = await consultarPagoQr(referencia, secreto);
    return { ok: true, pago };
  } catch (error) {
    return {
      ok: false,
      mensaje:
        error instanceof Error
          ? error.message
          : "No se pudo consultar el pago QR.",
    };
  }
}