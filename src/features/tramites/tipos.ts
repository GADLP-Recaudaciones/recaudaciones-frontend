import type { Pagina } from "@/features/seguridad/comun/tipos";
import type { PagoVut } from "@/features/tramite-vut/services/servicio-pago-vut";

export interface TipoTramite {
  id: string;
  nombre: string;
  grupo: "ARANCEL" | "TRIBUTARIO";
  descripcion: string | null;

  unidad_organizacional_id: string | null;

  unidad_organizacional: {
    id: string;
    codigo: string;
    nombre: string;
  } | null;

  usuario_creador: {
    id: string;
    username: string;
  } | null;

  usuario_actualizador: {
    id: string;
    username: string;
  } | null;

  estado: string;
  _created_at: string;
  _updated_at: string | null;
  _deleted_at: string | null;

  _user_created: string;
  _user_update: string | null;
  _user_delete: string | null;
}

export type TipoTramiteDto = Pick<TipoTramite, "nombre" | "grupo"> & {
  descripcion?: string | null;
  unidad_organizacional_id?: string | null;
};

export interface Tramite {
  id: string;
  ingreso_tramite_id?: string;

  tipo_tramite_id: string;
  tipo_tramite: {
    id: string;
    nombre: string;
    grupo?: string;
  } | null;
  tipo_tramite_grupo: string | null;

  fecha_ingreso: string;
  nro_tramite: string;

  persona_natural_id: string | null;
  persona_juridica_id: string | null;
  persona: string | null;

  titular: {
    tramite_persona_id: string;
    persona_natural_id: string | null;
    persona_juridica_id: string | null;
    nombre: string;
    documento: string | null;
  } | null;

  gestion: number;
  observaciones: string | null;
  estado_tramite: string;
  estado: string;
}

export type PaginaTramite = Pagina<Tramite>;

export type ResultadoTiposTramite =
  | { ok: true; tipos: TipoTramite[] }
  | { ok: false; mensaje: string };

export interface TipoTramiteResumen {
  id: string;
  nombre: string;
  grupo: "ARANCEL" | "TRIBUTARIO" | string;
}

export interface TramiteResumenPago {
  id: string;
  nro_tramite: string;
  tipo_tramite_id: string;
  tipo_tramite: TipoTramiteResumen | null;
  persona: string | null;
}
export interface PagoTramite extends PagoVut {
  tramite?: TramiteResumenPago | null;
}

export type ResultadoPagosTramites =
  | { ok: true; pagina: Pagina<PagoTramite> }
  | { ok: false; mensaje: string };

export interface UnidadOrganizacional {
  id: string;
  nombre: string;
  estado: string;
}

export interface TipoTramiteUnidad {
  id: string;
  unidad_organizacional_id: string;
  nombre: string;
  grupo: string;
  descripcion: string;
  estado: string;
  user_created: string;
  user_update: string | null;
  user_delete: string | null;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
  unidad_organizacional: UnidadOrganizacional;
}
export interface PagoTramiteDetalle {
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
  fecha_transaccion: string | null;
  fecha_confirmacion: string | null;
  nombre_pagador: string | null;
  documento_pagador: string | null;
  fecha_expiracion_qr: string | null;
  observacion: string | null;
  motivo_rechazo: string | null;
  observacion_verificacion: string | null;
  verificado_por_id: string | null;
  estado: string;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
  user_created: string;
  user_update: string | null;
  user_delete: string | null;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
  responsable_verificacion: string | null;
  tramite: {
    id: string;
    nro_tramite: string;
    fecha_ingreso: string;
    tipo_tramite_id: string;
    tipo_tramite: { id: string; nombre: string; grupo: string } | null;
    persona_natural?: { nombres: string; apellido_paterno: string; apellido_materno: string; numero_documento: string } | null;
    persona_juridica?: { razon_social: string; nit: string } | null;
  };
  cuenta_bancaria?: {
    id: string;
    nro_cuenta: string;
    nombre_cuenta: string;
    tipo: string;
  } | null;
}

export type TipoTramiteUnidadResponse = TipoTramiteUnidad[];
