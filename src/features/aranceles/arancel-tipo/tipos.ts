/**
 * Módulo: Aranceles / Tipos de Arancel
 * Archivo: tipos.ts
 */

export interface TipoArancel {
  id: string;
  codigo: string;
  nombre: string;
  tipo: string;
  grupo: string;
  estado: string;
  responsable_creacion?: string | null;
  responsable_actualizacion?: string | null;
}

export interface TipoArancelDto {
  nombre: string;
  tipo: string;
  grupo: string;
}
