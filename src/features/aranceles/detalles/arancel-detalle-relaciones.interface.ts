/**
 * Módulo: Aranceles / ArancelDetalle
 * Archivo: arancel-detalle-relaciones.interface.ts
 *
 * Interfaces exclusivas para consultar el detalle completo
 * de un arancel y sus relaciones jerárquicas.
 */

export interface ArancelRelacionTarifaInterface {
  id: string;
  vigente_desde: string;
  vigente_hasta: string | null;
  monto: string;
  tipo: string;
  descripcion: string | null;
  tipo_moneda: string;
  estado: string;
}

export interface ArancelRelacionDetalleInterface {
  id: string;
  nro_arancel: string;
  descripcion: string;
  grupo: string;
  codigo_anterior: string | null;
  estado: string;
  tarifas: ArancelRelacionTarifaInterface[];
}

export interface ArancelDetalleRelacionInterface {
  id: string;
  tipo_relacion: string;
  estado: string;
  detalle: ArancelRelacionDetalleInterface;
}

export interface ArancelDetalleRequisitoInterface {
  id: string;
  requisito_id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  orden: number;
  estado: string;
}

export interface ArancelDetalleRelacionesResponse {
  id: string;
  nro_arancel: string;
  grupo: string;
  descripcion: string;
  codigo_anterior: string | null;
  estado: string;

  padres: ArancelDetalleRelacionInterface[];
  hijos: ArancelDetalleRelacionInterface[];

  requisitos: ArancelDetalleRequisitoInterface[];

  tarifas: ArancelRelacionTarifaInterface[];

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}
