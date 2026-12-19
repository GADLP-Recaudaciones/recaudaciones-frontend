/**
 * Módulo: Aranceles / ArancelGeneral
 * Archivo: tipos.ts
 */

export interface ArancelGeneral {
  id: string;
  unidad_ejecutora_id: string;
  unidad_ejecutora: UnidadEjecutoraResponse;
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

/**
 * DTO para crear/actualizar arancel general.
 * ⚠️ `codigo` NO se envía: el backend lo genera automáticamente.
 */
export interface ArancelGeneralDto {
  unidad_ejecutora_id: string;
  nombre: string;
  descripcion?: string | null;
}

export interface UnidadEjecutoraResponse {
  nombre: string;
  codigo: string;
  tipo_arancel: {
    codigo: string;
    nombre: string;
    tipo: string;
    grupo: string;
  };
}

/** Respuesta del endpoint de preview de código. */
export interface PreviewCodigoResponse {
  codigo: string;
}

export interface ArancelTarifaResponse {
  id: string;
  vigente_desde: string;
  vigente_hasta: string | null;
  monto: string;
  tipo: string;
  descripcion: string | null;
  tipo_moneda: string;
  estado: string;
}

export interface ArancelGeneralDetalleResponse {
  id: string;
  arancel_general_id: string;
  nro_arancel: string;
  grupo: string;
  descripcion: string | null;
  codigo_anterior: string | null;
  estado: string;

  tarifas: ArancelTarifaResponse[];

  requisitos: ArancelRequisitoResponse[];

  relaciones_padre: ArancelDetalleRelacionResponse[];
  relaciones_hijo: ArancelDetalleRelacionResponse[];
}

export interface ArancelGeneralCompletoResponse {
  id: string;
  unidad_ejecutora_id: string;
  unidad_ejecutora: UnidadEjecutoraResponse;

  nombre: string;
  codigo: string;
  descripcion: string | null;
  estado: string;

  detalles: ArancelGeneralDetalleResponse[];
}

export interface ArancelRequisitoResponse {
  id: string;
  requisito_id: string;
  nombre: string;
  descripcion: string | null;
  orden: number;
  estado: string;
}

export interface ArancelDetalleRelacionResponse {
  id: string;
  tipo_relacion: string;
  estado: string;

  detalle: {
    id: string;
    nro_arancel: string;
    descripcion: string;
    grupo: string;
    codigo_anterior: string | null;
    estado: string;
    tarifas: ArancelTarifaResponse[];
  };
}

export type ArancelesGeneralesPorUnidadesResponse = ArancelGeneral[];
