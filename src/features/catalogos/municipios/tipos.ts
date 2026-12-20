export interface ProvinciaMunicipioOpcion {
  id: string;
  codigo_provincia: string;
  codigo_departamento: string;
  nombre: string;
  departamento_id: string;
  departamento_nombre: string;
}

export interface Municipio {
  id: string;
  codigo_municipio: string;
  provincia_id: string;
  provincia_nombre: string;
  departamento_id: string;
  departamento_nombre: string;
  nombre: string;
  estado: string;
  coordenadas: { lat: number | string; lng: number | string } | null;
  _created_at: string | Date | null;
  _updated_at: string | Date | null;
  _deleted_at: string | Date | null;
  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface MunicipioDto {
  codigo_municipio: string;
  provincia_id: string;
  nombre: string;
  coordenadas?: { lat: string; lng: string } | null;
}
