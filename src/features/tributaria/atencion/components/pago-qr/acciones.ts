"use server";

import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { ejecutarAccionConDato } from "@/features/seguridad/auth/services/accion-protegida";
import type { PagoTributario } from "../../tipos-wizard";
import {
  confirmarPagoQr,
  generarPagoQr,
  type GenerarPagoQr,
  type PagoQr,
} from "./servicios";

/**
 * Acciones del Pago QR para Tributaria (DEMO).
 *
 * AISLADO del flujo VUT/aranceles:
 * - La generación exige TRIBUTARIA_PAGO_CREAR (permiso del módulo TRIBUTARIA).
 * - La confirmación es pública (la llama el celular al escanear el QR) y se
 *   protege con el header x-simulacion-secret + expiración del QR.
 *
 * Para eliminar: borrar esta carpeta entera.
 */

export async function generarPagoQrActionTR(
  datos: GenerarPagoQr,
): Promise<{ ok: true; qr: PagoQr } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaPagoCrear,
    async ({ token }) => {
      const qr = await generarPagoQr(token, datos);
      return {
        dato: qr,
        mensaje: "El código QR se generó en modo simulación (DEMO).",
      };
    },
    [RUTAS.tributaria],
  );
  return resultado.ok
    ? { ok: true, qr: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function confirmarPagoQrActionTR(
  referencia: string,
): Promise<
  | { ok: true; pago: PagoTributario; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const secreto = process.env.SIMULACION_SECRET || "secreto-qr-local-2026";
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

export async function consultarPagoQrActionTR(
  referencia: string,
): Promise<
  | { ok: true; pago: import("./servicios").PagoQrConsultado }
  | { ok: false; mensaje: string }
> {
  const secreto = process.env.SIMULACION_SECRET || "secreto-qr-local-2026";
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