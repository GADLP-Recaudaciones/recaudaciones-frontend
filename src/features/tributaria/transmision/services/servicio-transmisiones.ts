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

export type { Transmision };
