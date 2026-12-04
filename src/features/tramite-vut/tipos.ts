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
    monto: string | number | null;
    monto_variable: boolean;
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
  monto_variable: boolean;
  monto: string | number;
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
