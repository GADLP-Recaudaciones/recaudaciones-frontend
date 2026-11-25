export interface TipoTramiteOpcion {
  id: string;
  nombre: string;
  grupo: "TRIBUTARIO";
  estado: string;
}

export interface SubtipoTramite {
  id: string;
  tipo_tramite_id: string;
  tipo_tramite_nombre: string | null;
  nombre: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface SubtipoTramiteDto {
  tipo_tramite_id: string;
  nombre: string;
}

export type ResultadoTiposTramite =
  | { ok: true; tipos: TipoTramiteOpcion[] }
  | { ok: false; mensaje: string };
