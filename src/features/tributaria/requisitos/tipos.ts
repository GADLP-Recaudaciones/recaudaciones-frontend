export interface RequisitoTributario {
  id: string;
  tipo_tramite_id: string;
  tipo_tramite_nombre: string | null;
  requisito_id: string;
  requisito_nombre: string | null;
  requisito_codigo: string | null;
  requisito_descripcion: string | null;
  orden: number;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface CrearRequisitoTributarioDto {
  tipo_tramite_id: string;
  requisito_ids: string[];
  orden: number;
}

export interface ActualizarRequisitoTributarioDto {
  tipo_tramite_id: string;
  requisito_id: string;
  orden: number;
}
