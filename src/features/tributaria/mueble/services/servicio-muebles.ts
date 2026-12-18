
import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type { Mueble, MuebleDto } from "../tipos";

type ParametrosListadoMuebles = ParametrosListado & {
  anio?: number | string;
  tipo_bien?: string;
  numero_mueble?: string;
};

export function listarMuebles(
  token: string,
  parametros: ParametrosListadoMuebles,
) {
  return solicitar<Pagina<Mueble>>("/tributaria/mueble", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      numero_mueble: parametros.numero_mueble,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
      anio: parametros.anio
        ? Number(parametros.anio)
        : undefined,
      tipo_bien: parametros.tipo_bien || undefined,
    },
  });
}

export function crearMueble(token: string, datos: MuebleDto) {
  return solicitar<{ message: string; id: string }>("/tributaria/mueble", {
    method: "POST",
    token,
    body: datos,
  });
}

export function actualizarMueble(
  token: string,
  id: string,
  datos: MuebleDto,
) {
  return solicitar<{ message: string }>(
    `/tributaria/mueble/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      token,
      body: datos,
    },
  );
}

export function obtenerSiguienteCodigoOtros(token: string) {
  return solicitar<{ codigo: string }>(
    "/tributaria/mueble/siguiente-codigo-otros",
    { token },
  );
}

export function cambiarEstadoMueble(token: string, id: string) {
  return solicitar<{ message: string }>(
    `/tributaria/mueble/${encodeURIComponent(id)}/estado`,
    {
      method: "PATCH",
      token,
    },
  );
}
