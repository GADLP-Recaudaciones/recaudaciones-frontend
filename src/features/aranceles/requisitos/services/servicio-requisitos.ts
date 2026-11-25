import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";

import type {
  ArancelRequisito,
  ArancelRequisitoDto,
  ArancelRequisitoBulkDto,
  ArancelRequisitoUpdateDto,
} from "../tipos";

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListado,
  sortBy = "_created_at",
  sortOrder: "ASC" | "DESC" = "ASC",
): Promise<Pagina<T>> {
  return solicitar<Pagina<T>>(ruta, {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      sortBy:
        parametros.sortBy === "createdAt"
          ? "_created_at"
          : (parametros.sortBy ?? sortBy),
      sortOrder: parametros.sortOrder ?? sortOrder,
    },
  });
}

async function crear<TDto>(
  token: string,
  ruta: string,
  datos: TDto,
): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, {
    method: "POST",
    token,
    body: datos,
  });
}

async function actualizar<TDto>(
  token: string,
  ruta: string,
  datos: Partial<TDto>,
): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, {
    method: "PATCH",
    token,
    body: datos,
  });
}

async function alternarEstado(
  token: string,
  ruta: string,
): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, {
    method: "PATCH",
    token,
  });
}

/* ------------------------------------------------------------ Requisitos */

export function listarArancelesRequisito(
  token: string,
  parametros: ParametrosListado,
) {
  return listar<ArancelRequisito>(token, "/arancel-requisito", parametros);
}

export function crearArancelRequisito(
  token: string,
  datos: ArancelRequisitoDto,
) {
  return crear(token, "/arancel-requisito", datos);
}

/** Registrar varios requisitos para un detalle de arancel. */
export function crearArancelRequisitoEnBloque(
  token: string,
  datos: ArancelRequisitoBulkDto,
) {
  return crear(token, "/arancel-requisito/bloque", datos);
}

export function actualizarArancelRequisito(
  token: string,
  id: string,
  datos: Partial<ArancelRequisitoUpdateDto>,
) {
  return actualizar(
    token,
    `/arancel-requisito/${encodeURIComponent(id)}`,
    datos,
  );
}

export function cambiarEstadoArancelRequisito(token: string, id: string) {
  return alternarEstado(
    token,
    `/arancel-requisito/${encodeURIComponent(id)}/estado`,
  );
}
