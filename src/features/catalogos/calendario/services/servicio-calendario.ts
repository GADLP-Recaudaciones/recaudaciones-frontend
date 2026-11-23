import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { Calendario, CalendarioDto } from "../tipos";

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

/* -------------------------------------------------------------- Calendario */
export function listarCalendario(token: string, parametros: ParametrosListado) {
  return listar<Calendario>(
    token,
    "/catalogos/calendario",
    parametros,
    "fecha",
    "DESC",
  );
}
export function crearCalendario(token: string, datos: CalendarioDto) {
  return crear<CalendarioDto>(token, "/catalogos/calendario", datos);
}
export function crearCalendarioRango(
  token: string,
  datos: { fecha_inicio: string; fecha_fin: string; habil?: boolean; descripcion?: string },
) {
  return crear(token, "/catalogos/calendario/rango", datos);
}
export function actualizarCalendario(
  token: string,
  id: string,
  datos: Partial<CalendarioDto>,
) {
  return actualizar(token, `/catalogos/calendario/${encodeURIComponent(id)}`, datos);
}
export function cambiarEstadoCalendario(token: string, id: string) {
  return alternarEstado(token, `/catalogos/calendario/${encodeURIComponent(id)}/estado`);
}




