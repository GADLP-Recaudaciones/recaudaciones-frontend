/**
 * Módulo: Aranceles / ArancelGeneral
 * Archivo: tipos.ts
 */

export interface ArancelGeneral {
  id: string;
  nombre: string;
  descripcion: string | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface ArancelGeneralDto {
  nombre: string;
  descripcion?: string | null;
}
