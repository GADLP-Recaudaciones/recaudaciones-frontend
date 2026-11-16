/**
 * Módulo: Catálogos / Banco
 * Archivo: tipos.ts
 */

export interface Banco {
  id: string;
  nombre: string;
  codigo_bc: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface BancoDto {
  nombre: string;
  codigo_bc?: string;
}

