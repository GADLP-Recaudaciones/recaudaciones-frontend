/**
 * Módulo: Aranceles / ArancelGeneral
 * Archivo: tipos.ts
 */

export interface ArancelGeneral {
  id: string;
  nombre: string;
  descripcion: string | null;
  codigo: string;
  estado: string;
  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface ArancelGeneralDto {
  nombre: string;
  codigo: string;
  descripcion?: string | null;
}

export interface TarifaArancel {
  vigente_desde: string;
  vigente_hasta: string | null;
  monto: string;
  estado: string;
}

export interface TipoArancel {
  codigo: string;
  nombre: string;
  tipo: string;
  grupo: string;
}

export interface UnidadEjecutora {
  nombre: string;
  codigo: string;
  tipo_arancel: TipoArancel;
}

export interface ArancelGeneralDetalleResponse {
  id: string;
  nro_arancel: string;
  grupo: string;
  descripcion: string;
  monto_variable: boolean;
  monto: string | null;
  estado: string;
  unidad_ejecutora: UnidadEjecutora;
  tarifas: TarifaArancel[];
}

export interface ArancelGeneralCompletoResponse {
  id: string;
  nombre: string;
  codigo: string;
  descripcion: string | null;
  estado: string;
  detalles: ArancelGeneralDetalleResponse[];
}
