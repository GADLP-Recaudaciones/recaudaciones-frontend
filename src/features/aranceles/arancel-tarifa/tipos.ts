/**
 * Módulo: Aranceles / ArancelTarifa
 * Archivo: tipos.ts
 */

export interface ArancelTarifa {
  id: string;
  arancel_detalle_id: string;
  nro_arancel: string | null;
  descripcion: string | null;
  vigente_desde: string;
  vigente_hasta: string | null;
  monto: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface ArancelTarifaDto {
  arancel_detalle_id: string;
  vigente_desde: string;
  vigente_hasta?: string | null;
  monto: number;
}
