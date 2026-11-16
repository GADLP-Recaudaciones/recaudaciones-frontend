import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { ArancelRango, ArancelRangoDto } from "../tipos";

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListado,
  sortBy = "createdAt",
  sortOrder: "ASC" | "DESC" = "ASC",
): Promise<Pagina<T>> {
  return solicitar<Pagina<T>>(ruta, {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? sortBy,
      sortOrder: parametros.sortOrder ?? sortOrder,
    },
  });
}

async function crear<TDto>(token: string, ruta: string, datos: TDto): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, { method: "POST", token, body: datos });
}

async function actualizar<TDto>(
  token: string,
  ruta: string,
  datos: Partial<TDto>,
): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, { method: "PATCH", token, body: datos });
}

async function alternarEstado(token: string, ruta: string): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, { method: "PATCH", token });
}

/* --------------------------------------------------------------- Rangos */
export function listarArancelesRango(token: string, parametros: ParametrosListado) {
  return listar<ArancelRango>(token, "/arancel-rango", parametros);
}
export function crearArancelRango(token: string, datos: ArancelRangoDto) {
  return crear(token, "/arancel-rango", datos);
}
export function actualizarArancelRango(
  token: string,
  id: string,
  datos: Partial<ArancelRangoDto>,
) {
  return actualizar(token, `/arancel-rango/${encodeURIComponent(id)}`, datos);
}
export function cambiarEstadoArancelRango(token: string, id: string) {
  return alternarEstado(token, `/arancel-rango/${encodeURIComponent(id)}/estado`);
}




