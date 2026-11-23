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
  nro_arancel: string;
  descripcion: string;
  monto_variable: boolean;
  grupo: string;
  monto: number | null;
}
