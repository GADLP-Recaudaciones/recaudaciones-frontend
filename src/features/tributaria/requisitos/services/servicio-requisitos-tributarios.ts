import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { RequisitoTributarioDto, RequisitoTributario } from "../tipos";

type ParametrosRequisitos = ParametrosListado & { tipo_tramite_id?: string };

export function listarRequisitosTributarios(token: string, params: ParametrosRequisitos) {
  return solicitar<Pagina<RequisitoTributario>>("/tributaria/requisito-tributario", {
    token,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status ?? "TODOS",
      sortBy: params.sortBy ?? "orden",
      sortOrder: params.sortOrder ?? "ASC",
      tipo_tramite_id: params.tipo_tramite_id,
    },
  });
}

export function crearRequisitoTributario(token: string, datos: RequisitoTributarioDto) {
  return solicitar<{ id: string; message: string }>("/tributaria/requisito-tributario", {
    method: "POST",
    token,
    body: datos,
  });
}

export function actualizarRequisitoTributario(
  token: string,
  id: string,
  datos: RequisitoTributarioDto,
) {
  return solicitar<{ message: string }>(
    `/tributaria/requisito-tributario/${encodeURIComponent(id)}`,
    { method: "PATCH", token, body: datos },
  );
}

export function cambiarEstadoRequisitoTributario(token: string, id: string) {
  return solicitar<{ message: string }>(
    `/tributaria/requisito-tributario/${encodeURIComponent(id)}/estado`,
    { method: "PATCH", token },
  );
}
