import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";

import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";

import type {
  ArancelCalculo,
  ArancelCalculoDto,
  CalcularArancelDto,
  CalcularArancelResponse,
  TieneConfiguracionResponse,
} from "../tipos";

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

/* --------------------------------------------------------
   Aranceles cálculo
-------------------------------------------------------- */

export function listarArancelesCalculo(
  token: string,
  parametros: ParametrosListado,
) {
  return listar<ArancelCalculo>(token, "/arancel-calculo", parametros);
}

export function crearArancelCalculo(token: string, datos: ArancelCalculoDto) {
  return crear(token, "/arancel-calculo", datos);
}

export function actualizarArancelCalculo(
  token: string,
  id: string,
  datos: Partial<ArancelCalculoDto>,
) {
  return actualizar(token, `/arancel-calculo/${encodeURIComponent(id)}`, datos);
}

export function cambiarEstadoArancelCalculo(token: string, id: string) {
  return alternarEstado(
    token,
    `/arancel-calculo/${encodeURIComponent(id)}/estado`,
  );
}

export function obtenerArancelCalculoPorId(
  token: string,
  id: string,
): Promise<ArancelCalculo> {
  return solicitar<ArancelCalculo>(
    `/arancel-calculo/${encodeURIComponent(id)}`,
    { token },
  );
}

/* --------------------------------------------------------
   Calcular arancel
-------------------------------------------------------- */

export function calcularArancel(
  token: string,
  datos: CalcularArancelDto,
): Promise<CalcularArancelResponse> {
  return solicitar<CalcularArancelResponse>("/arancel-calculo/calcular", {
    method: "POST",
    token,
    body: datos,
  });
}

/* --------------------------------------------------------
   Verificar configuración
-------------------------------------------------------- */

export function tieneConfiguracionArancel(
  token: string,
  arancelDetalleId: string,
): Promise<TieneConfiguracionResponse> {
  return solicitar<TieneConfiguracionResponse>(
    `/arancel-calculo/tiene-configuracion/${encodeURIComponent(arancelDetalleId)}`,
    { token },
  );
}

export function obtenerArancelCalculoPorArancelDetalle(
  token: string,
  arancelDetalleId: string,
): Promise<ArancelCalculo> {
  return solicitar<ArancelCalculo>(
    `/arancel-calculo/por-arancel-detalle/${encodeURIComponent(arancelDetalleId)}`,
    { token },
  );
}

export interface CalcularSwitchResponse {
  monto_a_pagar: number;
}

export interface CalcularSwitchInput {
  monto_contrato?: number;
  monto_base?: number;
  [key: string]: unknown;
}

export interface CalcularSwitchResponse {
  monto_a_pagar: number;
}

export function calcularSwitchArancel(
  token: string,
  arancelDetalleId: string,
  input: CalcularSwitchInput,
): Promise<CalcularSwitchResponse> {
  return solicitar<CalcularSwitchResponse>(
    `/arancel-calculo/calcular-switch/${encodeURIComponent(arancelDetalleId)}`,
    {
      token,
      method: "POST",
      body: input,
    },
  );
}
