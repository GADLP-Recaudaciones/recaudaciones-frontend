import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "../../comun/tipos";
import type {
  ActualizarUnidadOrganizacionalDto,
  CrearUnidadOrganizacionalDto,
  UnidadOrganizacional,
  UnidadOrganizacionalMessageResponse,
} from "../tipos";

/**
 * Módulo: Seguridad / Unidad Organizacional
 * Archivo: servicio-unidad-organizacional.ts
 *
 * Capa de acceso HTTP al recurso `unidad-organizacional`.
 */

/** Parámetros propios del listado. */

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
        sortBy: "createdAt",
        sortOrder: "ASC",
      },
    });
    return pagina.items.map(mapear);
  } catch {
    return [];
  }
}

export interface ParametrosUnidadesOrganizacionales extends ParametrosListado {
  startDate?: string;
  endDate?: string;
  search?: string;
}

/** Lista unidades organizacionales con filtros y paginación. */
export async function listarUnidadesOrganizacionales(
  token: string,
  parametros: ParametrosUnidadesOrganizacionales = {},
): Promise<Pagina<UnidadOrganizacional>> {
  return solicitar<Pagina<UnidadOrganizacional>>("/unidad-organizacional", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
      status: parametros.status ?? "TODOS",
      startDate: parametros.startDate,
      endDate: parametros.endDate,
      search: parametros.search,
    },
  });
}

/** Opciones activas para formularios que necesitan asociar una unidad. */
export async function opcionesUnidadesOrganizacionales(
  token: string,
): Promise<{ valor: string; etiqueta: string }[]> {
  try {
    const pagina = await listarUnidadesOrganizacionales(token, {
      page: 1,
      limit: 100,
      sortBy: "nombre",
      sortOrder: "ASC",
      status: "ACTIVO",
    });

    return pagina.items.map((unidad) => ({
      valor: unidad.id,
      etiqueta: `${unidad.codigo} · ${unidad.nombre}`,
    }));
  } catch {
    return [];
  }
}

/** Obtiene una unidad organizacional por UUID. */
export async function obtenerUnidadOrganizacional(
  token: string,
  id: string,
): Promise<UnidadOrganizacional> {
  return solicitar<UnidadOrganizacional>(
    `/unidad-organizacional/${encodeURIComponent(id)}`,
    { token },
  );
}

/** Registra una unidad organizacional. */
export async function crearUnidadOrganizacional(
  token: string,
  datos: CrearUnidadOrganizacionalDto,
): Promise<UnidadOrganizacionalMessageResponse> {
  return solicitar<UnidadOrganizacionalMessageResponse>(
    "/unidad-organizacional",
    {
      method: "POST",
      token,
      body: datos,
    },
  );
}

/** Actualiza parcialmente una unidad organizacional. */
export async function actualizarUnidadOrganizacional(
  token: string,
  id: string,
  datos: ActualizarUnidadOrganizacionalDto,
): Promise<UnidadOrganizacionalMessageResponse> {
  return solicitar<UnidadOrganizacionalMessageResponse>(
    `/unidad-organizacional/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      token,
      body: datos,
    },
  );
}

/** Alterna el estado entre ACTIVO e INACTIVO. */
export async function cambiarEstadoUnidadOrganizacional(
  token: string,
  id: string,
): Promise<UnidadOrganizacionalMessageResponse> {
  return solicitar<UnidadOrganizacionalMessageResponse>(
    `/unidad-organizacional/${encodeURIComponent(id)}/estado`,
    {
      method: "PATCH",
      token,
    },
  );
}

/** Obtiene la unidad organizacional perteneciente a un usuario. */
export async function obtenerUnidadPorUsuario(
  token: string,
  usuarioId: string,
): Promise<UnidadOrganizacional> {
  return solicitar<UnidadOrganizacional>(
    `/unidad-organizacional/usuario/${encodeURIComponent(usuarioId)}`,
    { token },
  );
}

export function opcionesUnidadOrganizacional(token: string): Promise<Opcion[]> {
  return opciones<UnidadOrganizacional>(
    token,
    "/unidad-organizacional",
    (tipo) => ({
      valor: tipo.id,
      etiqueta: `${tipo.codigo} · ${tipo.nombre}`,
    }),
  );
}
