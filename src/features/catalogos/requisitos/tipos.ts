/**
 * Módulo: Catálogos / RequisitoCatalogo
 * Archivo: tipos.ts
 */

export interface RequisitoCatalogo {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
  responsable_eliminacion: string | null;
}

export interface RequisitoCatalogoDto {
  codigo: string;
  nombre: string;
  descripcion: string;
}

