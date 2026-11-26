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

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface CalendarioDto {
  fecha: string;
  habil?: boolean;
  descripcion?: string | null;
}
