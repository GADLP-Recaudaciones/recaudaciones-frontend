/**
 * Módulo: Aranceles / ArancelRequisito
 * Archivo: tipos.ts
 */

export interface ArancelRequisito {
  id: string;

  arancel_detalle_id: string;
  nro_arancel: string;
  descripcion_arancel: string;

  requisito_id: string;
  codigo_requisito: string;
  descripcion_requisito: string;

  orden: number;
  estado: string;

  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface ArancelRequisitoDto {
  arancel_detalle_id: string;
  requisito_id: string;
  orden: number;
}

/** DTO para registrar requisitos en bloque. */
export interface ArancelRequisitoBulkDto {
  arancel_detalle_id: string;
  requisitos: {
    requisito_id: string;
    orden: number;
  }[];
}
