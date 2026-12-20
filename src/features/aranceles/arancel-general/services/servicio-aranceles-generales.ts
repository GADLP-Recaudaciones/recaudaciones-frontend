import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";

import type {
  ArancelesGeneralesPorUnidadesResponse,
  ArancelGeneral,
  ArancelGeneralCompletoResponse,
  ArancelGeneralDto,
  PreviewCodigoResponse,
} from "../tipos";

interface Opcion {
  valor: string;
  etiqueta: string;
}

interface ParametrosArancelGeneral extends ParametrosListado {
  status?: "TODOS" | "ACTIVO" | "INACTIVO";
  startDate?: string;
  endDate?: string;
  unidad_ejecutora_id?: string;
  nombre?: string;
  codigo?: string;
}

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosArancelGeneral,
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
      startDate: parametros.startDate,
      endDate: parametros.endDate,
      unidad_ejecutora_id: parametros.unidad_ejecutora_id,
      nombre: parametros.nombre,
      codigo: parametros.codigo,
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

/* --------------------------------------------------------
   Aranceles generales
-------------------------------------------------------- */

export function listarArancelesGenerales(
  token: string,
  parametros: ParametrosArancelGeneral,
) {
  return listar<ArancelGeneral>(token, "/arancel-general", parametros);
}

export function crearArancelGeneral(token: string, datos: ArancelGeneralDto) {
  return crear(token, "/arancel-general", datos);
}

export function actualizarArancelGeneral(
  token: string,
  id: string,
  datos: Partial<ArancelGeneralDto>,
) {
  return actualizar(token, `/arancel-general/${encodeURIComponent(id)}`, datos);
}

export function cambiarEstadoArancelGeneral(token: string, id: string) {
  return alternarEstado(
    token,
    `/arancel-general/${encodeURIComponent(id)}/estado`,
  );
}

export function obtenerArancelGeneralPorId(
  token: string,
  id: string,
): Promise<ArancelGeneralCompletoResponse> {
  return solicitar<ArancelGeneralCompletoResponse>(
    `/arancel-general/${encodeURIComponent(id)}`,
    { token },
  );
}

/* --------------------------------------------------------
   Opciones para otros formularios
-------------------------------------------------------- */

export function opcionesArancelesGenerales(token: string): Promise<Opcion[]> {
  return opciones<ArancelGeneral>(token, "/arancel-general", (arancel) => ({
    valor: arancel.id,
    etiqueta: arancel.nombre,
  }));
}

export function listarArancelesGeneralesPorUnidades(
  token: string,
  unidadesIds: string[],
): Promise<ArancelesGeneralesPorUnidadesResponse> {
  return solicitar<ArancelesGeneralesPorUnidadesResponse>(
    "/arancel-general/por-unidades-organizacionales",
    {
      token,
      query: {
        unidadesIds: unidadesIds.join(","),
      },
    },
  );
}

export function previewCodigoArancelGeneral(
  token: string,
  unidadEjecutoraId: string,
): Promise<PreviewCodigoResponse> {
  return solicitar<PreviewCodigoResponse>(
    `/arancel-general/preview-codigo/${encodeURIComponent(unidadEjecutoraId)}`,
    { token },
  );
}
