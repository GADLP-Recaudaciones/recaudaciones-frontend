/**
 * Módulo: Catálogos / PersonaJuridica
 * Archivo: tipos.ts
 */

export interface PersonaJuridica {
  id: string;
  nit: string;
  razon_social: string;
  domicilio: string | null;
  telefono: string | null;
  email: string | null;
  estado: string;

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface PersonaJuridicaDto {
  nit: string;
  razon_social: string;
  domicilio?: string | null;
  telefono?: string | null;
  email?: string | null;
}
