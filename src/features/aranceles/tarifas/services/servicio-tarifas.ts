import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { Tarifa, TarifaDto } from "../tipos";

interface Opcion {
  valor: string;
  etiqueta: string;
}

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListado,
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

/* -------------------------------------------------------------------- Tarifas */
export function listarTarifas(token: string, parametros: ParametrosListado) {
  return listar<Tarifa>(token, "/tarifa", parametros);
}
export function crearTarifa(token: string, datos: TarifaDto) {
  return crear(token, "/tarifa", datos);
}
export function actualizarTarifa(
  token: string,
  id: string,
  datos: Partial<TarifaDto>,
) {
  return actualizar(token, `/tarifa/${encodeURIComponent(id)}`, datos);
}
export function cambiarEstadoTarifa(token: string, id: string) {
  return alternarEstado(token, `/tarifa/${encodeURIComponent(id)}/estado`);
}

export function opcionesTarifas(token: string): Promise<Opcion[]> {
  return opciones<Tarifa>(token, "/tarifa", (tarifa) => ({
    valor: tarifa.id,
    etiqueta: `${tarifa.monto} Â· desde ${tarifa.vigente_desde.slice(0, 10)}`,
  }));
}

