/**
 * Módulo: Catálogos / Interes
 * Archivo: tipos.ts
 */

export interface Interes {
  id: string;
  fecha_publicacion: string;
  valor: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface InteresDto {
  fecha_publicacion: string;
  valor: number;
}

