import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  DatosBienTransmisionDto,
  Transmision,
  PaginaTransmisiones,
  VerificacionFormularioResponse,
} from "../tipos";

export interface ParametrosTransmisiones {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  subtipo_tramite_id?: string;
  tipo_tramite_id?: string;
  estado_transmision?: string;
  tipo_bien?: "INMUEBLE" | "MUEBLE";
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
      tipo_tramite_id: parametros.tipo_tramite_id,
      estado_transmision: parametros.estado_transmision,
      tipo_bien: parametros.tipo_bien,
    },
  });
}

export function obtenerTransmision(token: string, id: string) {
  return solicitar<Transmision>(
    `/tributaria/transmision/${encodeURIComponent(id)}`,
    { token },
  );
}

export function guardarPasoTransmision(
  token: string,
  id: string,
  estado_tramite: string,
) {
  return solicitar<Transmision>(
    `/tributaria/transmision/${encodeURIComponent(id)}/progreso`,
    {
      method: "PATCH",
      token,
      body: { estado_tramite },
    },
  );
}

export function actualizarDatosBienTransmision(
  token: string,
  id: string,
  datos: DatosBienTransmisionDto,
) {
  return solicitar<{ message: string }>(
    `/tributaria/transmision/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      token,
      body: datos,
    },
  );
}
export function obtenerTransmisionPorTramite(token: string, tramiteId: string) {
  return solicitar<PaginaTransmisiones>("/tributaria/transmision", {
    token,
    query: { tramite_id: tramiteId, page: 1, limit: 1, status: "TODOS" },
  });
}
export type { Transmision };
export function obtenerFormularioVerificacion(idTransmision: string) {
  if (!idTransmision || idTransmision === "undefined") {
    return Promise.reject(new Error("ID de transmisión inválido"));
  }
  return solicitar<{ html: string }>(
    `/tributaria/transmision/verificacion/${encodeURIComponent(idTransmision)}/formulario`,
    {},
  );
}

export function verificarFormularioTransmision(idTransmision: string) {
  if (!idTransmision || idTransmision === "undefined") {
    return Promise.reject(new Error("ID de transmisión inválido"));
  }

  return solicitar<VerificacionFormularioResponse>(
    `/tributaria/transmision/verificacion/${encodeURIComponent(idTransmision)}`,
    {},
  );
}
