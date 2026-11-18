
import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type {
  Inmueble,
  InmuebleDto,
  SubtipoTramiteOpcion,
} from "../tipos";

type ParametrosListadoInmuebles = ParametrosListado & {
  gestion?: number | string;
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
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
      gestion: parametros.gestion
        ? Number(parametros.gestion)
        : undefined,
    },
  });
}

export function crearInmueble(token: string, datos: InmuebleDto) {
  return solicitar<{ message: string }>("/tributaria/inmueble", {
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

export async function opcionesSubtipos(
  token: string,
): Promise<SubtipoTramiteOpcion[]> {
  try {
    const pagina = await solicitar<
      Pagina<{ id: string; nombre?: string; descripcion?: string }>
    >("/tributaria/subtipo-tramite", {
      token,
      query: {
        page: 1,
        limit: 100,
        status: "ACTIVO",
        sortBy: "createdAt",
        sortOrder: "ASC",
      },
    });

    return pagina.items.map((s) => ({
      id: s.id,
      nombre: s.nombre ?? s.descripcion ?? s.id,
    }));
  } catch {
    return [];
  }
}
