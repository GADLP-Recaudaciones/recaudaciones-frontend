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
  
  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface RequisitoCatalogoDto {
  codigo: string;
  nombre: string;
  descripcion: string;
}
