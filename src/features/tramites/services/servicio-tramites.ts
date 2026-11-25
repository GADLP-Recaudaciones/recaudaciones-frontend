import 'server-only';
import { solicitar } from '@/lib/http/cliente-seguridad';
import type { Pagina, ParametrosListado } from '@/features/seguridad/comun/tipos';
import type { TipoTramite, Tramite } from '../tipos';

export function listarTramites(token: string, params: ParametrosListado) {
  return solicitar<Pagina<Tramite>>('/tramites', {
    token,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status ?? 'TODOS',
      sortBy: params.sortBy ?? 'fecha_ingreso',
      sortOrder: params.sortOrder ?? 'DESC',
    },
  });
}

export function listarTiposTramite(token: string, grupo?: TipoTramite['grupo']) {
  return solicitar<TipoTramite[]>('/tipos-tramite', { token, query: { grupo } });
}

export function crearTipoTramite(token: string, data: { nombre: string; grupo: TipoTramite['grupo']; descripcion?: string }) {
  return solicitar<TipoTramite>('/tipos-tramite', { method: 'POST', token, body: data });
}
