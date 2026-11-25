import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { AlicuotaTributaria, AlicuotaTributariaDto } from "../tipos";

type ParametrosAlicuotas = ParametrosListado & { tipo_tramite_id?: string };

export function listarAlicuotas(token: string, parametros: ParametrosAlicuotas) {
  return solicitar<Pagina<AlicuotaTributaria>>("/tributaria/alicuota", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
      tipo_tramite_id: parametros.tipo_tramite_id,
    },
  });
}

export function crearAlicuota(token: string, datos: AlicuotaTributariaDto) {
  return solicitar<{ id: string; message: string }>("/tributaria/alicuota", {
    method: "POST",
    token,
    body: datos,
  });
}

export function actualizarAlicuota(token: string, id: string, datos: AlicuotaTributariaDto) {
  return solicitar<{ message: string }>(`/tributaria/alicuota/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: datos,
  });
}

export function cambiarEstadoAlicuota(token: string, id: string) {
  return solicitar<{ message: string }>(`/tributaria/alicuota/${encodeURIComponent(id)}/estado`, {
    method: "PATCH",
    token,
  });
}
