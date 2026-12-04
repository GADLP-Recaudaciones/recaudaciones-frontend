import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { Sucursal, SucursalDto } from "../tipos";

/**
 * Módulo: Catálogos / Sucursal
 * Archivo: servicio-sucursales.ts
 *
 * Acceso HTTP al recurso `sucursal`.
 */

interface Opcion {
  valor: string;
  etiqueta: string;
}

export function listarSucursales(
  token: string,
  parametros: ParametrosListado,
) {
  return solicitar<Pagina<Sucursal>>("/sucursal", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
    },
  });
}

export function crearSucursal(token: string, datos: SucursalDto) {
  return solicitar<{ message: string }>("/sucursal", {
    method: "POST",
    token,
    body: datos,
  });
}

export function actualizarSucursal(
  token: string,
  id: string,
  datos: Partial<SucursalDto>,
) {
  return solicitar<{ message: string }>(
    `/sucursal/${encodeURIComponent(id)}`,
    { method: "PATCH", token, body: datos },
  );
}

export function cambiarEstadoSucursal(token: string, id: string) {
  return solicitar<{ message: string }>(
    `/sucursal/${encodeURIComponent(id)}/estado`,
    { method: "PATCH", token },
  );
}

/**
 * Opciones de sucursales activas para selects.
 * Usa el endpoint dedicado `/sucursal/activas`.
 */
export async function opcionesSucursales(token: string): Promise<Opcion[]> {
  try {
    const sucursales = await solicitar<Sucursal[]>("/sucursal/activas", {
      token,
    });
    return sucursales.map((sucursal) => ({
      valor: sucursal.id,
      etiqueta: sucursal.nombre,
    }));
  } catch {
    return [];
  }
}