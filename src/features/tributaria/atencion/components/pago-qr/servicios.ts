import "server-only";
import type { PagoTributario } from "../../tipos-wizard";

/**
 * Servicios del Pago QR para Tributaria (DEMO).
 *
 * Reutiliza los mismos endpoints del backend que el flujo VUT
 * (`/pagos/qr/...`), pero aislado en el módulo de tributaria para que
 * las Server Actions validen el permiso TRIBUTARIA_PAGO_CREAR y no el
 * de aranceles.
 *
 * Para eliminar: borrar esta carpeta entera.
 */

export interface PagoQr {
  id: string;
  referencia_pago: string;
  url_qr: string;
  qr_data_url: string;
  expira_en: string;
  imagen_asset?: string;
}

export interface GenerarPagoQr {
  tramite_id: string;
  ingreso_tramite_id?: string;
  cuenta_bancaria_id: string;
  monto: string;
  fecha?: string;
}

function apiBase(): string {
  const url =
    process.env.SECURITY_API_URL ||
    process.env.NEXT_PUBLIC_RECAUDACIONES_API_URL ||
    "http://localhost:3001/api";
  return url.replace(/\/+$/, "");
}

export async function generarPagoQr(
  token: string,
  datos: GenerarPagoQr,
): Promise<PagoQr> {
  const r = await fetch(`${apiBase()}/pagos/qr/generar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
    cache: "no-store",
  });
  const cuerpo = await r.json().catch(() => null);
  if (!r.ok) {
    const mensaje =
      (Array.isArray(cuerpo?.message)
        ? cuerpo.message.join(" ")
        : cuerpo?.message) ?? "No se pudo generar el QR.";
    throw new Error(mensaje);
  }
  return cuerpo.data as PagoQr;
}

export async function confirmarPagoQr(
  referencia: string,
  secreto: string,
): Promise<PagoTributario> {
  const r = await fetch(
    `${apiBase()}/pagos/qr/${encodeURIComponent(referencia)}/confirmar`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-simulacion-secret": secreto,
      },
      cache: "no-store",
    },
  );
  const cuerpo = await r.json().catch(() => null);
  if (!r.ok) {
    const mensaje =
      (Array.isArray(cuerpo?.message)
        ? cuerpo.message.join(" ")
        : cuerpo?.message) ?? "No se pudo confirmar el pago QR.";
    throw new Error(mensaje);
  }
  return cuerpo.data as PagoTributario;
}

/* ────────────────────────────────────────────────────────────────────
 * Consulta única del pago QR por referencia (para la pantalla de éxito).
 * No es polling: se llama una sola vez después de los 10 s.
 * Para eliminar el modo QR: borrar esta función.
 * ──────────────────────────────────────────────────────────────────── */

export interface PagoQrConsultado {
  referencia_pago: string;
  estado_pago: string;
  monto: string;
  moneda: string;
  nro_comprobante: string | null;
  nro_transaccion: string | null;
  fecha: string;
  fecha_confirmacion: string | null;
}

export async function consultarPagoQr(
  referencia: string,
  secreto: string,
): Promise<PagoQrConsultado> {
  const r = await fetch(
    `${apiBase()}/pagos/qr/${encodeURIComponent(referencia)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "x-simulacion-secret": secreto,
      },
      cache: "no-store",
    },
  );
  const cuerpo = await r.json().catch(() => null);
  if (!r.ok) {
    const mensaje =
      (Array.isArray(cuerpo?.message)
        ? cuerpo.message.join(" ")
        : cuerpo?.message) ?? "No se pudo consultar el pago QR.";
    throw new Error(mensaje);
  }
  return cuerpo.data as PagoQrConsultado;
}
