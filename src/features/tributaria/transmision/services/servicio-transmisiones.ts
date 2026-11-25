import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Transmision, PaginaTransmisiones } from "../tipos";

export interface ParametrosTransmisiones {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  subtipo_tramite_id?: string;
  estado_transmision?: string;
}

/** Lista usando únicamente filtros soportados por QueryTransmisionDto. */
export function listarTransmisiones(
  token: string,
  parametros: ParametrosTransmisiones,
) {
  return solicitar<PaginaTransmisiones>("/tributaria/transmision", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "ACTIVO",
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
      subtipo_tramite_id: parametros.subtipo_tramite_id,
      estado_transmision: parametros.estado_transmision,
    },
  });
}

export function obtenerTransmision(token: string, id: string) {
  return solicitar<Transmision>(`/tributaria/transmision/${encodeURIComponent(id)}`, { token });
}

export function guardarPasoTransmision(token: string, id: string, paso_actual: string) {
  return solicitar<Transmision>(`/tributaria/transmision/${encodeURIComponent(id)}/progreso`, {
    method: "PATCH",
    token,
    body: { paso_actual },
  });
}

export type { Transmision };
