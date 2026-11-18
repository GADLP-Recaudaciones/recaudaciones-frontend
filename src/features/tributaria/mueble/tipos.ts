export interface Mueble {
  id: string;
  tipo_bien: string;
  descripcion: string;
  matricula: string | null;
  marca: string | null;
  modelo: string | null;
  anio: number | null;
  placa: string | null;
  valor: string | null;
  detalle: Record<string, unknown> | null;
  ruta: string | null;
  codigo_catastral: string | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface MuebleDto {
  tipo_bien: string;
  descripcion: string;
  matricula?: string | null;
  marca?: string | null;
  modelo?: string | null;
  anio?: number | null;
  placa?: string | null;
  valor?: string | null;
  detalle?: Record<string, unknown> | null;
  ruta?: string | null;
  codigo_catastral?: string | null;
}