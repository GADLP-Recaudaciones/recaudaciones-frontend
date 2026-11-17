export interface Inmueble {
  id: string;
  subtipo_tramite_id: string;
  subtipo_tramite_nombre: string | null;
  codigo_catastral: string | null;
  folio_real: string | null;
  direccion: string;
  localidad: string | null;
  urbano_rural: string;
  superficie_total: string;
  tipo_vivienda: string | null;
  valor_catastral: string | null;
  gestion: number;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface InmuebleDto {
  subtipo_tramite_id: string;
  codigo_catastral?: string | null;
  folio_real?: string | null;
  direccion: string;
  localidad?: string | null;
  urbano_rural: string;
  superficie_total: string;
  tipo_vivienda?: string | null;
  valor_catastral?: string | null;
  gestion: number;
}

export interface SubtipoTramiteOpcion {
  id: string;
  nombre: string;
}