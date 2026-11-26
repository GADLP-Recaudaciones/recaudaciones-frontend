/**
 * Módulo: Catálogos / Banco
 * Archivo: tipos.ts
 */

export interface Banco {
  id: string;
  nombre: string;
  codigo_bc: string;
  estado: string;

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface BancoDto {
  nombre: string;
  codigo_bc?: string;
}
