/**
 * Módulo: Catálogos / PersonaNatural
 * Archivo: tipos.ts
 */

export interface PersonaNatural {
  id: string;
  tipo_documento: string;
  numero_documento: string;
  complemento: string;
  expedido: string;
  nombres: string;
  apellido_paterno: string | null;
  apellido_materno: string | null;
  apellido_casada: string | null;
  domicilio: string | null;
  telefono: string | null;
  email: string | null;
  fecha_nacimiento: string | null;
  estado_civil: string;
  estado: string;

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface PersonaNaturalDto {
  tipo_documento: string;
  numero_documento: string;
  complemento?: string;
  expedido?: string;
  nombres: string;
  apellido_paterno?: string | null;
  apellido_materno?: string | null;
  apellido_casada?: string | null;
  domicilio?: string | null;
  telefono?: string | null;
  email?: string | null;
  fecha_nacimiento?: string | null;
  estado_civil?: string;
}
