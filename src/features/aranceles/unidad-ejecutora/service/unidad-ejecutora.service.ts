import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type { UnidadEjecutora, UnidadEjecutoraDto } from "../tipos";

interface Opcion {
  valor: string;
  etiqueta: string;
}

async function opciones<T>(
  token: string,
  ruta: string,
  mapear: (item: T) => Opcion,
): Promise<Opcion[]> {
  try {
    const pagina = await solicitar<Pagina<T>>(ruta, {
      token,
      query: {
        page: 1,
        limit: 100,
        status: "ACTIVO",
        sortBy: "_created_at",
        sortOrder: "ASC",
      },
    });
    return pagina.items.map(mapear);
  } catch {
    return [];
  }
}

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListado,
  sortBy = "_created_at",
  sortOrder: "ASC" | "DESC" = "DESC",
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

/* ------------------------------------------------------------
   Unidad Ejecutora
------------------------------------------------------------ */

const RUTA = "/unidad-ejecutora";

export function listarUnidadesEjecutoras(
  token: string,
  parametros: ParametrosListado,
) {
  return listar<UnidadEjecutora>(token, RUTA, parametros);
}

export function crearUnidadEjecutora(token: string, datos: UnidadEjecutoraDto) {
  return crear(token, RUTA, datos);
}

export function actualizarUnidadEjecutora(
  token: string,
  id: string,
  datos: Partial<UnidadEjecutoraDto>,
) {
  return actualizar(token, `${RUTA}/${encodeURIComponent(id)}`, datos);
}

export function cambiarEstadoUnidadEjecutora(token: string, id: string) {
  return alternarEstado(token, `${RUTA}/${encodeURIComponent(id)}/estado`);
}

export function opcionesUnidadEjecutora(token: string): Promise<Opcion[]> {
  return opciones<UnidadEjecutora>(token, "/unidad-ejecutora", (tipo) => ({
    valor: tipo.id,
    etiqueta: `${tipo.codigo} · ${tipo.nombre}`,
  }));
}
