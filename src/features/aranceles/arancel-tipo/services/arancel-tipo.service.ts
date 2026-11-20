import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";

import type { TipoArancel, TipoArancelDto } from "../tipos";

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
   TIPOS DE ARANCEL
------------------------------------------------------------ */

/** Listar tipos de arancel con filtros y paginación. */
export function listarTiposArancel(
  token: string,
  parametros: ParametrosListado,
) {
  return listar<TipoArancel>(token, "/tipo-arancel", parametros);
}

/** Registrar un tipo de arancel. */
export function crearTipoArancel(token: string, datos: TipoArancelDto) {
  return crear(token, "/tipo-arancel", datos);
}

/** Actualizar un tipo de arancel. */
export function actualizarTipoArancel(
  token: string,
  id: string,
  datos: Partial<TipoArancelDto>,
) {
  return actualizar(token, `/tipo-arancel/${encodeURIComponent(id)}`, datos);
}

/** Cambiar estado de un tipo de arancel. */
export function cambiarEstadoTipoArancel(token: string, id: string) {
  return alternarEstado(
    token,
    `/tipo-arancel/${encodeURIComponent(id)}/estado`,
  );
}

/** Buscar tipo de arancel por ID. */
export function obtenerTipoArancelPorId(token: string, id: string) {
  return solicitar<TipoArancel>(`/tipo-arancel/${encodeURIComponent(id)}`, {
    token,
  });
}

/** Buscar tipo de arancel por código. */
export function obtenerTipoArancelPorCodigo(token: string, codigo: string) {
  return solicitar<TipoArancel>(
    `/tipo-arancel/codigo/${encodeURIComponent(codigo)}`,
    { token },
  );
}

export function opcionesTiposArancel(token: string): Promise<Opcion[]> {
  return opciones<TipoArancel>(token, "/tipo-arancel", (tipo) => ({
    valor: tipo.id,
    etiqueta: `${tipo.codigo} · ${tipo.nombre}`,
  }));
}
