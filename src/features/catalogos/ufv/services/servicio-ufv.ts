import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { Ufv, UfvDto } from "../tipos";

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
      fecha: parametros.fecha,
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

/* --------------------------------------------------------------------- UFV */
export function listarUfv(token: string, parametros: ParametrosListado) {
  return listar<Ufv>(token, "/ufv", parametros, "fecha", "DESC");
}
export function crearUfv(token: string, datos: UfvDto) {
  return crear<UfvDto>(token, "/ufv", datos);
}
export function actualizarUfv(token: string, id: string, datos: Partial<UfvDto>) {
  return actualizar(token, `/ufv/${encodeURIComponent(id)}`, datos);
}
export function cambiarEstadoUfv(token: string, id: string) {
  return alternarEstado(token, `/ufv/${encodeURIComponent(id)}/estado`);
}
export function sincronizarUfv(token: string) {
  return solicitar<{ registrado: boolean; mensaje: string }>("/ufv/sincronizar", {
    method: "POST",
    token,
  });
}




