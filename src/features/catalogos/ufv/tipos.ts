/**
 * Módulo: Catálogos / Ufv
 * Archivo: tipos.ts
 */

export interface Ufv {
  id: string;
  fecha: string;
  valor: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface UfvDto {
  fecha: string;
  valor: number;
}

