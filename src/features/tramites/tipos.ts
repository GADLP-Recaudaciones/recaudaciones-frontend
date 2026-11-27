import type { Pagina } from '@/features/seguridad/comun/tipos';

export interface TipoTramite {
  id: string;
  nombre: string;
  grupo: 'VUT' | 'TRIBUTARIO';
  descripcion: string | null;
  estado: string;
}

export type TipoTramiteDto = Pick<TipoTramite, "nombre" | "grupo"> & {
  descripcion?: string | null;
};

export interface Tramite {
  id: string;
  ingreso_tramite_id?: string;
  tipo_tramite_id: string;
  tipo_tramite: { id: string; nombre: string } | null;
  fecha_ingreso: string;
  nro_tramite: string;
  persona_natural_id: string | null;
  persona_juridica_id: string | null;
  persona: string | null;
  gestion: number;
  observaciones: string | null;
  estado_tramite: string;
  estado: string;
}

export type PaginaTramite = Pagina<Tramite>;

export type ResultadoTiposTramite =
  | { ok: true; tipos: TipoTramite[] }
  | { ok: false; mensaje: string };
