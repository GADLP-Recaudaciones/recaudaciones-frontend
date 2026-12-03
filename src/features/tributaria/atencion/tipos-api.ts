export interface TipoTramiteAtencion {
  id: string;
  nombre: string;
  descripcion?: string | null;
  grupo: "TRIBUTARIO";
  estado: string;
}

export interface SubtipoTramiteAtencion {
  id: string;
  tipo_tramite_id: string;
  nombre: string;
  estado: string;
}

export type ResultadoOpciones<T> =
  | { ok: true; opciones: T[] }
  | { ok: false; mensaje: string };
