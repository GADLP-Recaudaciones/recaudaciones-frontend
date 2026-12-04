export interface Inmueble {
  id: string;
  numero_inmueble: string;
  codigo_catastral: string | null;
  folio_real: string | null;
  direccion: string;
  latitud: string | null;
  longitud: string | null;
  superficie_transferida: string | null;
  localidad: string | null;
  zona: string | null;
  superficie_total: string;
  tipo_inmueble: string | null;
  valor_catastral: string | null;
  unidad_medida: string | null;
  gestion_catastro: number;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface InmuebleDto {
  numero_inmueble: string;
  codigo_catastral?: string | null;
  folio_real?: string | null;
  direccion: string;
  latitud?: number | null;
  longitud?: number | null;
  superficie_transferida?: string | null;
  localidad?: string | null;
  zona?: string | null;
  superficie_total: string;
  tipo_inmueble?: string | null;
  valor_catastral?: string | null;
  unidad_medida?: string | null;
  gestion_catastro: number;
}
