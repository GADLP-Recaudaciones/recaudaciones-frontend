import type {
  ArancelGeneral,
  ArancelGeneralCompletoResponse,
} from "@/features/aranceles/arancel-general/tipos";
import type { ArancelDetalle } from "@/features/aranceles/detalles/tipos";
import type { Tramite } from "@/features/tramites/tipos";
export type { TipoTramite, Tramite } from "@/features/tramites/tipos";
export type { PagoVut } from "./services/servicio-pago-vut";

export interface AtencionVut {
  tramite: Tramite;
  ingreso_tramite_id: string;
  servicio_origen_id: string;
  servicio: {
    id: string;
    nro_arancel: string;
    descripcion: string;
    arancel_general?: string | null;
    tarifa: {
      id: string;
      arancel_detalle_id: string;
      vigente_desde: string;
      vigente_hasta: string | null;
      monto: string;
      estado: string;
      _created_at: string;
      _updated_at: string | null;
      _deleted_at: string | null;
      _user_created: string;
      _user_update: string | null;
      _user_delete: string | null;
    } | null;
  };
  requisitos: {
    id: string;
    arancel_requisito_id: string;
    codigo: string;
    nombre: string;
    descripcion: string;
    orden: number;
    estado_revision: "PENDIENTE" | "OBSERVADO" | "VERIFICADO";
    observacion: string | null;
    adjuntos: AdjuntoVut[];
  }[];
}

export interface AdjuntoVut {
  id: string;
  requisito_entregado_id: string;
  nombre_origen: string;
  nombre_archivo: string;
  mime_type: string;
  extension: string;
  descripcion: string | null;
  created_at: string;
}

export interface LiquidacionVut {
  id: string;
  ingreso_tramite_id: string;
  nro_liquidacion: string;
  fecha: string;
  monto_total: string;
  observacion: string | null;
  estado_liquidacion: string;
  estado: string;
  detalles: LineaLiquidacionVut[];
}

export interface LineaLiquidacionVut {
  id?: string;
  arancel_detalle_id: string;
  nro_arancel: string;
  descripcion: string;
  cantidad: number;
  monto_base?: string | number | null;
  precio_unitario: string | number;
  sub_total?: string | number;
  codigo_certificado?: string | null;
}

export interface ConceptoLiquidacionVut {
  arancel_detalle_id: string;
  nro_arancel: string;
  descripcion: string;
  arancel_general: string;
  tarifa: {
    id: string;
    vigente_desde: string;
    vigente_hasta: string | null;
    monto: string | number;
    estado: string;
  };
}

export type ResultadoLiquidacionVut =
  | { ok: true; liquidacion: LiquidacionVut | null }
  | { ok: false; mensaje: string };

export type ResultadoConceptosLiquidacionVut =
  | { ok: true; conceptos: ConceptoLiquidacionVut[] }
  | { ok: false; mensaje: string };

export type ResultadoAtencionVut =
  | { ok: true; atencion: AtencionVut }
  | { ok: false; mensaje: string };

export type ResultadoAranceles =
  | { ok: true; opciones: ArancelGeneral[] }
  | { ok: false; mensaje: string };

export type ResultadoDetallesArancel =
  | { ok: true; opciones: ArancelDetalle[] }
  | { ok: false; mensaje: string };

export type ResultadoArancelSeleccionado =
  | { ok: true; arancel: ArancelGeneralCompletoResponse }
  | { ok: false; mensaje: string };

export type RespuestaCrearTramite =
  | {
      ok: true;
      tramite: { id: string; nro_tramite: string; ingreso_tramite_id: string };
    }
  | { ok: false; mensaje: string };
export interface AtencionLiquidacionDetalleResumen {
  id: string;
  arancel_detalle_id: string;
  nro_arancel: string | null;
  descripcion: string | null;
  cantidad: number;
  precio_unitario: string;
  subtotal: string;
  codigo_certificado: string | null;
}

export interface AtencionLiquidacionResumen {
  id: string;
  nro_liquidacion: string;
  fecha: string;
  monto_total: string;
  estado_liquidacion: string;
  estado: string;
  observacion: string | null;
  detalles: AtencionLiquidacionDetalleResumen[];
}

export interface AtencionPagoResumen {
  id: string;
  monto: string;
  moneda: string;
  fecha: string;
  nro_comprobante: string | null;
  nro_transaccion: string | null;
  tipo_pago: string;
  estado_pago: string;
  fecha_confirmacion: string | null;
  nombre_pagador: string | null;
  documento_pagador: string | null;
  observacion: string | null;
  motivo_rechazo: string | null;
}

export type EstadoAtencionResumen =
  | "PENDIENTE_LIQUIDACION"
  | "EN_CURSO"
  | "CONCLUIDA";

export interface AtencionResumenTramite {
  ingreso_tramite_id: string;
  fecha_ingreso: string;
  estado_ingreso: string;
  estado_atencion: EstadoAtencionResumen;
  servicio: {
    id: string;
    nro_arancel: string;
    descripcion: string;
    arancel_general: string | null;
  };
  liquidacion: AtencionLiquidacionResumen | null;
  pagos: AtencionPagoResumen[];
  total_pagado: string;
  saldo: string;
}

export interface AtencionesVutResponse {
  tramite: Tramite;
  atenciones: AtencionResumenTramite[];
}

export type ResultadoAtencionesVut =
  | { ok: true; datos: AtencionesVutResponse }
  | { ok: false; mensaje: string };