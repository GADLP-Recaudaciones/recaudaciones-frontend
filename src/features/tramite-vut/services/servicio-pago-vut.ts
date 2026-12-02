import "server-only";
import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina } from "@/features/seguridad/comun/tipos";

export interface PagoVut {
  id: string;
  tramite_id: string;
  cuenta_bancaria_id: string;
  monto: string;
  moneda: string;
  fecha: string;
  referencia_pago: string;

  nro_comprobante: string | null;
  nro_transaccion: string | null;
  tipo_pago: string;

  origen_registro: string;
  estado_pago: string;

  fecha_transaccion: Date | null;
  fecha_confirmacion: Date | null;

  nombre_pagador: string | null;
  documento_pagador: string | null;

  fecha_expiracion_qr: Date | null;

  observacion: string | null;
  motivo_rechazo: string | null;
  observacion_verificacion: string | null;

  verificado_por_id: string | null;

  estado: string;

  created_at: Date;
  updated_at: Date | null;
  deleted_at: Date | null;
}

export interface CrearPagoVut {
  tramite_id: string;
  ingreso_tramite_id: string;
  cuenta_bancaria_id: string;
  monto: string;
  fecha?: string;
  tipo_pago: "QR" | "TRANSFERENCIA" | "DEPOSITO" | "VENTANILLA" | "OTRO";
  nro_comprobante?: string | null;
  nro_transaccion?: string | null;
  observacion?: string | null;
}

export function listarPagoVut(token: string, tramiteId: string, limit = 100, ingresoId?: string) {
  return solicitar<Pagina<PagoVut>>("/pagos", {
    token,
    query: { tramite_id: tramiteId, ...(ingresoId ? { ingreso_tramite_id: ingresoId } : {}), page: 1, limit },
  });
}

export function listarPagosPorTramiteVut(token: string, tramiteId: string) {
  return solicitar<PagoVut[]>(`/pagos/tramite/${encodeURIComponent(tramiteId)}`, { token });
}

export function registrarPagoVut(token: string, datos: CrearPagoVut) {
  return solicitar<PagoVut>("/pagos", {
    method: "POST",
    token,
    body: datos,
  });
}

export function simularConfirmacionPagoVut(token: string, pagoId: string) {
  return solicitar<PagoVut>(
    `/pagos/${encodeURIComponent(pagoId)}/simular-confirmacion-banco-union`,
    { method: "PATCH", token },
  );
}
