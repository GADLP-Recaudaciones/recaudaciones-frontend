import "server-only";
import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type { TipoTramite, TipoTramiteDto, Tramite } from "../tipos";

export function listarTramites(token: string, params: ParametrosListado) {
  return solicitar<Pagina<Tramite>>("/tramites", {
    token,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status ?? "TODOS",
      sortBy: params.sortBy ?? "fecha_ingreso",
      sortOrder: params.sortOrder ?? "DESC",
    },
  });
}

export function listarTiposTramite(
  token: string,
  filtros: {
    grupo?: TipoTramite["grupo"];
    status?: string;
    search?: string;
  } = {},
) {
  return solicitar<TipoTramite[]>("/tipos-tramite", { token, query: filtros });
}

export function crearTipoTramite(token: string, data: TipoTramiteDto) {
  return solicitar<TipoTramite>("/tipos-tramite", {
    method: "POST",
    token,
    body: data,
  });
}

export function actualizarTipoTramite(
  token: string,
  id: string,
  data: TipoTramiteDto,
) {
  return solicitar<TipoTramite>(`/tipos-tramite/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: data,
  });
}

export function cambiarEstadoTipoTramite(token: string, id: string) {
  return solicitar<{ message: string }>(
    `/tipos-tramite/${encodeURIComponent(id)}/estado`,
    {
      method: "PATCH",
      token,
    },
  );
}
export function listarTiposTramitePorUnidad(
  token: string,
  unidadesIds: string | string[],
) {
  const ids = Array.isArray(unidadesIds) ? unidadesIds : [unidadesIds];

  return solicitar<TipoTramite[]>(
    `/tipos-tramite/por-unidad/${ids.map(encodeURIComponent).join(",")}`,
    { token },
  );
}
