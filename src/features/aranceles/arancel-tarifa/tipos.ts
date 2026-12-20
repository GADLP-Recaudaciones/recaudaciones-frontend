/**
 * Módulo: Aranceles / ArancelTarifa
 * Archivo: tipos.ts
 */

export interface ArancelTarifa {
  id: string;
  arancel_detalle_id: string;

  // Datos del detalle (contexto)
  nro_arancel: string | null;
  descripcion_detalle: string | null; // 👈 antes: descripcion

  // Datos de la tarifa
  vigente_desde: string;
  vigente_hasta: string | null;
  monto: string;
  tipo: string;
  descripcion: string | null; // 👈 antes: descripcion_tarifa
  tipo_moneda: string;
  estado: string;

  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface ArancelTarifaDto {
  arancel_detalle_id: string;
  vigente_desde: string;
  vigente_hasta?: string | null;
  monto: number;
  tipo?: string;
  descripcion?: string | null;
  tipo_moneda?: string;
}
