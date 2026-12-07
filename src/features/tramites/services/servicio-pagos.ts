import 'server-only';
import { solicitar } from '@/lib/http/cliente-seguridad';
import type { Pagina, ParametrosListado } from '@/features/seguridad/comun/tipos';
import type { PagoTramite, PagoTramiteDetalle } from '../tipos';

export interface FiltrosPagos {
  tramite_id?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export function listarPagosTramites(
  token: string,
  params: ParametrosListado,
  filtros: FiltrosPagos = {},
) {
  return solicitar<Pagina<PagoTramite>>('/pagos', {
    token,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      sortBy: params.sortBy ?? 'fecha',
      sortOrder: params.sortOrder ?? 'DESC',
      status: filtros.status,
      startDate: filtros.startDate,
      endDate: filtros.endDate,
      tramite_id: filtros.tramite_id,
    },
  });
}

export function obtenerPagoPorId(token: string, id: string) {
  return solicitar<PagoTramiteDetalle>(`/pagos/${encodeURIComponent(id)}`, { token });
}