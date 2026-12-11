import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { CuentaBancaria, CuentaBancariaDto } from "../tipos";

interface Opcion {
  valor: string;
  etiqueta: string;
}

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListado & { tramite_id?: string },
  sortBy = "createdAt",
  sortOrder: "ASC" | "DESC" = "ASC",
): Promise<Pagina<T>> {
  return solicitar<Pagina<T>>(ruta, {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? sortBy,
      sortOrder: parametros.sortOrder ?? sortOrder,
      unidad_organizacional_id: parametros.unidad_organizacional_id,
      tramite_id: parametros.tramite_id, // <-- Enviamos el ID del trámite al backend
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

async function opciones<T>(
  token: string,
  ruta: string,
  mapear: (item: T) => Opcion,
): Promise<Opcion[]> {
  try {
    const pagina = await solicitar<Pagina<T>>(ruta, {
      token,
      query: { page: 1, limit: 100, status: "ACTIVO", sortBy: "createdAt", sortOrder: "ASC" },
    });
    return pagina.items.map(mapear);
  } catch {
    return [];
  }
}

/* ----------------------------------------------------------------- Cuentas */
export function listarCuentasBancarias(
  token: string, 
  parametros: ParametrosListado & { tramite_id?: string }
) {
  return listar<CuentaBancaria>(
    token,
    "/cuenta-bancaria",
    parametros,
    "createdAt",
    "DESC",
  );
}
export function crearCuentaBancaria(token: string, datos: CuentaBancariaDto) {
  return crear(token, "/cuenta-bancaria", datos);
}
export function actualizarCuentaBancaria(
  token: string,
  id: string,
  datos: Partial<CuentaBancariaDto>,
) {
  return actualizar(token, `/cuenta-bancaria/${encodeURIComponent(id)}`, datos);
}
export function cambiarEstadoCuentaBancaria(token: string, id: string) {
  return alternarEstado(token, `/cuenta-bancaria/${encodeURIComponent(id)}/estado`);
}

export function opcionesCuentasBancarias(token: string): Promise<Opcion[]> {
  return opciones<CuentaBancaria>(token, "/cuenta-bancaria", (cuenta) => ({
    valor: cuenta.id,
    etiqueta: `${cuenta.nro_cuenta} · ${cuenta.nombre_cuenta}`,
  })).catch(() => []);
}

