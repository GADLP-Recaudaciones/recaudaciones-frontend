/**
 * Módulo: Catálogos / Dependencia
 * Archivo: tipos.ts
 */

export interface Dependencia {
  id: string;
  codigo: string;
  nombre: string;
  abreviacion: string;
  es_unidad_desconcentrada: boolean;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface DependenciaDto {
  codigo: string;
  nombre: string;
  abreviacion: string;
}

