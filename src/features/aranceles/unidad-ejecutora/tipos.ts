/**
 * Módulo: Aranceles
 * Archivo: tipos.ts
 */

export interface UnidadEjecutora {
  id: string;
  tipo_arancel_id: string;
  unidad_organizacional_id: string;
  tipo_arancel: string;
  unidad_organizacional: string;
  nombre: string;
  codigo: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface UnidadEjecutoraDto {
  tipo_arancel_id: string;
  unidad_organizacional_id: string;
  nombre: string;
  codigo: string;
}
