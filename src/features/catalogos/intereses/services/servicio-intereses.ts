import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { Interes, InteresDto } from "../tipos";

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

/* ---------------------------------------------------------------- Intereses */
export function listarIntereses(token: string, parametros: ParametrosListado) {
  return listar<Interes>(token, "/interes", parametros, "fecha_publicacion", "DESC");
}
export function crearInteres(token: string, datos: InteresDto) {
  return crear(token, "/interes", datos);
}
export function actualizarInteres(
  token: string,
  id: string,
  datos: Partial<InteresDto>,
) {
  return actualizar(token, `/interes/${encodeURIComponent(id)}`, datos);
}
export function cambiarEstadoInteres(token: string, id: string) {
  return alternarEstado(token, `/interes/${encodeURIComponent(id)}/estado`);
}




