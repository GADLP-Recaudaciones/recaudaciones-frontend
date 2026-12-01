import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";

import type { ArancelTarifa, ArancelTarifaDto } from "../tipos";

interface Opcion {
  valor: string;
  etiqueta: string;
}

export interface ParametrosListadoArancelTarifa extends ParametrosListado {
  arancel_detalle_id?: string;
}

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListadoArancelTarifa,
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
      arancel_detalle_id: parametros.arancel_detalle_id,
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

/* -----------------------------------------------------------
   Arancel tarifa
----------------------------------------------------------- */

export function listarArancelesTarifas(
  token: string,
  parametros: ParametrosListadoArancelTarifa,
) {
  return listar<ArancelTarifa>(token, "/arancel-tarifa", parametros);
}

export function crearArancelTarifa(token: string, datos: ArancelTarifaDto) {
  return crear(token, "/arancel-tarifa", datos);
}

export function actualizarArancelTarifa(
  token: string,
  id: string,
  datos: Partial<ArancelTarifaDto>,
) {
  return actualizar(token, `/arancel-tarifa/${encodeURIComponent(id)}`, datos);
}

export function cambiarEstadoArancelTarifa(token: string, id: string) {
  return alternarEstado(
    token,
    `/arancel-tarifa/${encodeURIComponent(id)}/estado`,
  );
}

export function opcionesArancelesTarifas(token: string): Promise<Opcion[]> {
  return opciones<ArancelTarifa>(token, "/arancel-tarifa", (tarifa) => ({
    valor: tarifa.id,
    etiqueta: `${tarifa.monto} · ${tarifa.vigente_desde}`,
  }));
}
