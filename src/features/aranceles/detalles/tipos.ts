/**
 * Módulo: Aranceles / ArancelDetalle
 * Archivo: tipos.ts
 */

export type TipoRelacionArancel = "SECUNDARIO" | "OPCIONAL" | "VALORES";

export interface ArancelDetalleRelacionDto {
  padre_id: string;
  hijo_id: string;
  tipo_relacion: TipoRelacionArancel;
}

export interface ArancelDetalleRelacion {
  id: string;
  padre_id: string;
  hijo_id: string;
  tipo_relacion: TipoRelacionArancel;
  estado: string;
}

/**
 * Información resumida de una relación jerárquica.
 * Se conserva para los servicios existentes.
 */
export interface ArancelDetalleRelacionItem {
  id: string;
  relacion_id: string;
  nro_arancel: string;
  descripcion: string;
  grupo: string;
  codigo_anterior: string | null;
  tipo_relacion: TipoRelacionArancel;
  estado: string;
}

export interface ArancelDetalle {
  id: string;
  arancel_general_id: string;
  arancel_general: string;

  nro_arancel: string;
  grupo: string;
  descripcion: string;
  codigo_anterior: string | null;
  estado: string;

  padres?: ArancelDetalleRelacionItem[];
  hijos?: ArancelDetalleRelacionItem[];

  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

/**
 * DTO para crear/actualizar detalle.
 * ⚠️ `nro_arancel` NO se envía: el backend lo genera.
 * ⚠️ `codigo_anterior` solo se envía en creación; en update se ignora.
 */
export interface ArancelDetalleDto {
  arancel_general_id: string;
  grupo: string;
  descripcion: string;
  codigo_anterior?: string | null;
}

/** Respuesta del endpoint de preview de nro_arancel. */
export interface PreviewNroArancelResponse {
  nro_arancel: string;
}

/**
 * Respuesta original.
 * Se conserva para no afectar otros servicios.
 */
export interface ArancelDetalleIdResponse {
  id: string;
  nro_arancel: string;
  grupo: string;
  descripcion: string;
  codigo_anterior: string | null;
  estado: string;

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;
  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;

  padres: {
    id: string;
    nro_arancel: string;
    descripcion: string;
    grupo: string;
    codigo_anterior: string | null;
    tipo_relacion: string;
    estado: string;
  }[];

  hijos: {
    id: string;
    nro_arancel: string;
    descripcion: string;
    grupo: string;
    codigo_anterior: string | null;
    tipo_relacion: string;
    estado: string;
  }[];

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
    tipo: string;
    descripcion: string | null;
    tipo_moneda: string;
    estado: string;
  }[];
}

export enum GrupoArancelDetalle {
  VALORES = "VALORES",
  REQUISITOS = "REQUISITOS",
}
