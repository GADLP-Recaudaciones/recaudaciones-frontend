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
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface PersonaJuridicaDto {
  nit: string;
  razon_social: string;
  domicilio?: string | null;
  telefono?: string | null;
  email?: string | null;
}

