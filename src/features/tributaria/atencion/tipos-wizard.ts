export interface IniciarAtencionTributariaDto {
  tipo_tramite_id: string;
  subtipo_tramite_id: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  fecha_ingreso: string;
  observaciones?: string;
}

export interface AtencionIniciada {
  message: string;
  tramite_id: string;
  transmision_id: string;
  nro_tramite: string;
  paso_actual: string;
}

export interface RequisitoAtencion {
  id: string;
  transmision_id: string;
  requisito_trib_id: string;
  requisito_trib_nombre?: string | null;
  requisito_trib_descripcion: string | null;
  entregado: boolean;
  estado_revision: "PENDIENTE" | "OBSERVADO" | "VERIFICADO";
  observaciones: string | null;
}

export interface SujetoAtencion {
  id: string;
  transmision_id: string;
  persona_natural_id: string | null;
  persona_natural_nombre: string | null;
  persona_natural_documento?: string | null;
  persona_juridica_id: string | null;
  persona_juridica_razon_social: string | null;
  persona_juridica_documento?: string | null;
  rol: string;
  parentesco: string | null;
  /** Decimal del API: 1 representa 100 %. */
  participacion: string;
  estado: string;
}

export interface PaginaAtencion<T> {
  items: T[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}
