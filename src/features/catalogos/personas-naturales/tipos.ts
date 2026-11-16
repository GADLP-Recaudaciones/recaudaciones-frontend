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
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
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

