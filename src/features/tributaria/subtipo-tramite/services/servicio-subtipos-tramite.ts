import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { SubtipoTramite, SubtipoTramiteDto, TipoTramiteOpcion } from "../tipos";

type ParametrosSubtipos = ParametrosListado & { tipo_tramite_id?: string };

export function listarTiposTramiteTributaria(token: string) {
  return solicitar<TipoTramiteOpcion[]>("/tipos-tramite", {
    token,
    query: { grupo: "TRIBUTARIO" },
  });
}

export function listarSubtiposTramite(token: string, params: ParametrosSubtipos) {
  return solicitar<Pagina<SubtipoTramite>>("/tributaria/subtipo-tramite", {
    token,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status ?? "TODOS",
      sortBy: params.sortBy ?? "nombre",
      sortOrder: params.sortOrder ?? "ASC",
      tipo_tramite_id: params.tipo_tramite_id,
    },
  });
}

export function crearSubtipoTramite(token: string, datos: SubtipoTramiteDto) {
  return solicitar<{ id: string; message: string }>("/tributaria/subtipo-tramite", {
    method: "POST",
    token,
    body: datos,
  });
}

export function actualizarSubtipoTramite(token: string, id: string, datos: SubtipoTramiteDto) {
  return solicitar<{ message: string }>(`/tributaria/subtipo-tramite/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: datos,
  });
}

export function cambiarEstadoSubtipoTramite(token: string, id: string) {
  return solicitar<{ message: string }>(`/tributaria/subtipo-tramite/${encodeURIComponent(id)}/estado`, {
    method: "PATCH",
    token,
  });
}
