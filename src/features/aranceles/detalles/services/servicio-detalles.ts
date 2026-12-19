import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type {
  ArancelDetalle,
  ArancelDetalleDto,
  PreviewNroArancelResponse,
} from "../tipos";

interface Opcion {
  valor: string;
  etiqueta: string;
}

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListado,
  sortBy = "_created_at",
  sortOrder: "ASC" | "DESC" = "ASC",
  grupo?: string,
  tipo_relacion?: string,
  padre_id?: string,
  id?: string,
  arancelGeneralId?: string,
): Promise<Pagina<T>> {
  return solicitar<Pagina<T>>(ruta, {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      ...(grupo ? { grupo } : {}),
      ...(tipo_relacion ? { tipo_relacion } : {}),
      ...(padre_id ? { padre_id } : {}),
      sortBy:
        parametros.sortBy === "createdAt"
          ? "_created_at"
          : (parametros.sortBy ?? sortBy),
      sortOrder: parametros.sortOrder ?? sortOrder,
      ...(id ? { id } : {}),
      ...(arancelGeneralId ? { arancel_general_id: arancelGeneralId } : {}),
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
        sortBy: "createdAt",
        sortOrder: "ASC",
      },
    });

    return pagina.items.map(mapear);
  } catch {
    return [];
  }
}

/* -----------------------------------------------------------
   Arancel detalle
----------------------------------------------------------- */

export function listarArancelesDetalle(
  token: string,
  parametros: ParametrosListado,
  grupo?: string,
  tipo_relacion?: string,
  padre_id?: string,
  id?: string,
  arancelGeneralId?: string,
) {
  return listar<ArancelDetalle>(
    token,
    "/arancel-detalle",
    parametros,
    "_created_at",
    "ASC",
    grupo,
    tipo_relacion,
    padre_id,
    id,
    arancelGeneralId,
  );
}

export function crearArancelDetalle(token: string, datos: ArancelDetalleDto) {
  return crear(token, "/arancel-detalle", datos);
}

export function actualizarArancelDetalle(
  token: string,
  id: string,
  datos: Partial<ArancelDetalleDto>,
) {
  return actualizar(token, `/arancel-detalle/${encodeURIComponent(id)}`, datos);
}

export function cambiarEstadoArancelDetalle(token: string, id: string) {
  return alternarEstado(
    token,
    `/arancel-detalle/${encodeURIComponent(id)}/estado`,
  );
}

export function opcionesArancelesDetalle(token: string): Promise<Opcion[]> {
  return opciones<ArancelDetalle>(token, "/arancel-detalle", (detalle) => ({
    valor: detalle.id,
    etiqueta: `${detalle.nro_arancel} · ${detalle.descripcion}`,
  }));
}

export function buscarArancelDetallePorId(
  token: string,
  id: string,
): Promise<ArancelDetalleRelacionesResponse> {
  return solicitar<ArancelDetalleRelacionesResponse>(
    `/arancel-detalle/${encodeURIComponent(id)}`,
    {
      token,
    },
  );
}

import type {
  ArancelDetalleRelacionDto,
  ArancelDetalleRelacionItem,
  TipoRelacionArancel,
} from "../tipos";
import { ArancelDetalleRelacionesResponse } from "../arancel-detalle-relaciones.interface";

/** Registrar relación entre aranceles. */
export function crearRelacionArancelDetalle(
  token: string,
  datos: ArancelDetalleRelacionDto,
) {
  return crear(token, "/arancel-detalle/relaciones", datos);
}

/** Actualizar relación entre aranceles. */
export function actualizarRelacionArancelDetalle(
  token: string,
  id: string,
  datos: ArancelDetalleRelacionDto,
) {
  return actualizar(
    token,
    `/arancel-detalle/relaciones/${encodeURIComponent(id)}`,
    datos,
  );
}

/** Cambiar estado de una relación. */
export function cambiarEstadoRelacionArancelDetalle(token: string, id: string) {
  return alternarEstado(
    token,
    `/arancel-detalle/relaciones/${encodeURIComponent(id)}/estado`,
  );
}

/** Obtener hijos de un arancel padre. */
export function obtenerHijosPorPadre(
  token: string,
  padreId: string,
  tipoRelacion?: TipoRelacionArancel,
): Promise<ArancelDetalleRelacionItem[]> {
  return solicitar<ArancelDetalleRelacionItem[]>(
    `/arancel-detalle/${encodeURIComponent(padreId)}/hijos`,
    {
      token,
      query: {
        ...(tipoRelacion ? { tipoRelacion } : {}),
      },
    },
  );
}

/** Obtener padres de un arancel hijo. */
export function obtenerPadresPorHijo(
  token: string,
  hijoId: string,
  tipoRelacion?: TipoRelacionArancel,
): Promise<ArancelDetalleRelacionItem[]> {
  return solicitar<ArancelDetalleRelacionItem[]>(
    `/arancel-detalle/${encodeURIComponent(hijoId)}/padres`,
    {
      token,
      query: {
        ...(tipoRelacion ? { tipoRelacion } : {}),
      },
    },
  );
}
export function previewNroArancelDetalle(
  token: string,
  arancelGeneralId: string,
): Promise<PreviewNroArancelResponse> {
  return solicitar<PreviewNroArancelResponse>(
    `/arancel-detalle/preview-nro/${encodeURIComponent(arancelGeneralId)}`,
    { token },
  );
}
