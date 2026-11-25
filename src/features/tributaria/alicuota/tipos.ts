export interface AlicuotaTributaria {
  id: string;
  tipo_tramite_id: string;
  tipo_tramite_nombre: string | null;
  parentesco: string;
  porcentaje: string;
  vigente_desde: string;
  vigente_hasta: string | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface AlicuotaTributariaDto {
  tipo_tramite_id: string;
  parentesco: string;
  porcentaje: string;
  vigente_desde: string;
  vigente_hasta: string | null;
}
