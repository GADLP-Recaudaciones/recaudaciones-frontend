import 'server-only';
import { solicitar } from '@/lib/http/cliente-seguridad';
import type { Pagina } from '@/features/seguridad/comun/tipos';

export interface PagoVut {
  id: string;
  tramite_id: string;
  cuenta_bancaria_id: string;
  monto: string;
  fecha: string;
  nro_comprobante: string | null;
  nro_transaccion: string | null;
  observacion: string | null;
  estado: string;
}

export interface CrearPagoVut {
  tramite_id: string;
  cuenta_bancaria_id: string;
  monto: string;
  fecha: string;
  nro_comprobante?: string;
  nro_transaccion?: string;
  observacion?: string;
}

export function listarPagoVut(token: string, tramiteId: string) {
  return solicitar<Pagina<PagoVut>>('/pagos', {
    token,
    query: { tramite_id: tramiteId, page: 1, limit: 10 },
  });
}

export function registrarPagoVut(token: string, datos: CrearPagoVut) {
  return solicitar<PagoVut>('/pagos', { method: 'POST', token, body: datos });
}

export function simularConfirmacionPagoVut(token: string, pagoId: string) {
  return solicitar<PagoVut>(
    `/pagos/${encodeURIComponent(pagoId)}/simular-confirmacion-banco-union`,
    { method: 'PATCH', token },
  );
}
