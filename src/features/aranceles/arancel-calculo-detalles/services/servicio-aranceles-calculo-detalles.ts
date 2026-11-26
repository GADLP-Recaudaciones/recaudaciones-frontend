import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";

import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";

import type {
  ArancelCalculoDetalle,
  ArancelCalculoDetalleDto,
  ArancelCalculoDetalleVariosDto,
  ActualizarArancelCalculoDetalleDto,
} from "../tipos";

/* --------------------------------------------------------
   Listar detalles
-------------------------------------------------------- */

export async function listarArancelesCalculoDetalle(
  token: string,
  parametros: ParametrosListado & {
    arancel_calculo_id?: string;
  },
): Promise<Pagina<ArancelCalculoDetalle>> {
  return solicitar<Pagina<ArancelCalculoDetalle>>("/arancel-calculo-detalle", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? "orden",
      sortOrder: parametros.sortOrder ?? "ASC",
      arancel_calculo_id: parametros.arancel_calculo_id,
    },
  });
}

/* --------------------------------------------------------
   Crear un detalle
-------------------------------------------------------- */

export function crearArancelCalculoDetalle(
  token: string,
  datos: ArancelCalculoDetalleDto,
): Promise<{ message: string }> {
  return solicitar("/arancel-calculo-detalle", {
    method: "POST",
    token,
    body: datos,
  });
}

/* --------------------------------------------------------
   Crear varios detalles
-------------------------------------------------------- */

export function crearVariosArancelCalculoDetalle(
  token: string,
  datos: ArancelCalculoDetalleVariosDto,
): Promise<{ message: string }> {
  return solicitar("/arancel-calculo-detalle/varios", {
    method: "POST",
    token,
    body: datos,
  });
}

/* --------------------------------------------------------
   Obtener por ID
-------------------------------------------------------- */

export function obtenerArancelCalculoDetallePorId(
  token: string,
  id: string,
): Promise<ArancelCalculoDetalle> {
  return solicitar<ArancelCalculoDetalle>(
    `/arancel-calculo-detalle/${encodeURIComponent(id)}`,
    {
      token,
    },
  );
}

/* --------------------------------------------------------
   Actualizar
-------------------------------------------------------- */

export function actualizarArancelCalculoDetalle(
  token: string,
  id: string,
  datos: ActualizarArancelCalculoDetalleDto,
): Promise<{ message: string }> {
  return solicitar(`/arancel-calculo-detalle/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: datos,
  });
}

/* --------------------------------------------------------
   Cambiar estado
-------------------------------------------------------- */

export function cambiarEstadoArancelCalculoDetalle(
  token: string,
  id: string,
): Promise<{ message: string }> {
  return solicitar(
    `/arancel-calculo-detalle/${encodeURIComponent(id)}/estado`,
    {
      method: "PATCH",
      token,
    },
  );
}

export function listarArancelesCalculoDetallePorConfiguracion(
  token: string,
  arancelCalculoId: string,
): Promise<ArancelCalculoDetalle[]> {
  return solicitar<ArancelCalculoDetalle[]>(
    `/arancel-calculo-detalle/por-configuracion/${encodeURIComponent(arancelCalculoId)}`,
    {
      token,
    },
  );
}
