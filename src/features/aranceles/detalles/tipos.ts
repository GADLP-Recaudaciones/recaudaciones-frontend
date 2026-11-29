/**
 * Módulo: Aranceles / ArancelDetalle
 * Archivo: tipos.ts
 */

export interface ArancelDetalle {
  id: string;
  arancel_general_id: string;
  arancel_general: string;
  unidad_ejecutora_id: string;
  unidad_ejecutora: string;

  padre_id: string | null;
  padre: {
    id: string;
    nro_arancel: string;
    descripcion: string;
  } | null;

  nro_arancel: string;
  grupo: string;
  descripcion: string;
  monto_variable: boolean;
  monto: number | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface ArancelDetalleDto {
  arancel_general_id: string;
  unidad_ejecutora_id: string;
  padre_id?: string | null;
  nro_arancel: string;
  descripcion: string;
  monto_variable: boolean;
  grupo: string;
  monto: number | null;
}

export interface ArancelDetalleIdResponse {
  id: string;
  nro_arancel: string;
  grupo: string;
  descripcion: string;
  monto_variable: boolean;
  monto: string | null;
  estado: string;
  padre_id: string | null;
  padre: {
    id: string;
    nro_arancel: string;
    descripcion: string;
  } | null;
  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;
  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
  requisitos: {
    requisito_id: string;
    codigo: string;
    descripcion: string;
    orden: number;
  }[];

  tarifas: {
    id: string;
    vigente_desde: string;
    vigente_hasta: string | null;
    monto: string;
    estado: string;
  }[];
}

export enum GrupoArancelDetalle {
  VALORES = "VALORES",
  REQUISITOS = "REQUISITOS",
}
