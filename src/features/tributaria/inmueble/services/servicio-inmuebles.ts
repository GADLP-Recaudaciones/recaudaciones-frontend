
import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type {
  Inmueble,
  InmuebleDto,
} from "../tipos";

type ParametrosListadoInmuebles = ParametrosListado & {
  gestion_catastro?: number | string;
  numero_inmueble?: string;
};

export function listarInmuebles(
  token: string,
  parametros: ParametrosListadoInmuebles,
) {
  return solicitar<Pagina<Inmueble>>("/tributaria/inmueble", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      numero_inmueble: parametros.numero_inmueble,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
      gestion_catastro: parametros.gestion_catastro
        ? Number(parametros.gestion_catastro)
        : undefined,
    },
  });
}

export function crearInmueble(token: string, datos: InmuebleDto) {
  return solicitar<{ message: string; id: string }>("/tributaria/inmueble", {
    method: "POST",
    token,
    body: datos,
  });
}

export function actualizarInmueble(
  token: string,
  id: string,
  datos: InmuebleDto,
) {
  return solicitar<{ message: string }>(
    `/tributaria/inmueble/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      token,
      body: datos,
    },
  );
}

export function cambiarEstadoInmueble(token: string, id: string) {
  return solicitar<{ message: string }>(
    `/tributaria/inmueble/${encodeURIComponent(id)}/estado`,
    {
      method: "PATCH",
      token,
    },
  );
}

