/**
 * Módulo: Catálogos / Calendario
 * Archivo: tipos.ts
 */

export interface Calendario {
  id: string;
  fecha: string;
  dia_habil: boolean;
  descripcion: string | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface CalendarioDto {
  fecha: string;
  habil?: boolean;
  descripcion?: string | null;
}

