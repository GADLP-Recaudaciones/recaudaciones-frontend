/**
 * Módulo: Aranceles / ArancelGeneral
 * Archivo: tipos.ts
 */

export interface ArancelGeneral {
  id: string;
  dependencia_id: string;
  nro_arancel_gral: string;
  descripcion: string;
  cuenta_destino_id: string | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface ArancelGeneralDto {
  dependencia_id: string;
  nro_arancel_gral: string;
  descripcion: string;
  cuenta_destino_id?: string | null;
}

