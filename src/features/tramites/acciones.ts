"use server";

import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import {
  ejecutarAccion,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import {
  actualizarTipoTramite,
  cambiarEstadoTipoTramite,
  crearTipoTramite,
  listarTiposTramite,
  listarTiposTramitePorUnidad,
  listarTramites,
} from "./services/servicio-tramites";
import type {
  ResultadoTiposTramite,
  TipoTramite,
  TipoTramiteDto,
  Tramite,
} from "./tipos";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { tipoTramiteSchema } from "./schemas/tipo-tramite.schema";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { opcional, texto } from "@/features/shared/schemas/campos";
import {
  listarPagosTramites,
  type FiltrosPagos,
} from "./services/servicio-pagos";
import type { PagoTramite } from "./tipos";

export async function listarTramitesAction(
  params: ParametrosListado,
): Promise<ResultadoListado<Tramite>> {
  const result = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) =>
    listarTramites(token, params),
  );
  return result.ok
    ? { ok: true, pagina: result.datos }
    : { ok: false, mensaje: result.mensaje };
}

export async function listarTiposTramiteAction(
  filtros:
    | TipoTramite["grupo"]
    | { grupo?: TipoTramite["grupo"]; status?: string; search?: string } = {},
): Promise<ResultadoTiposTramite> {
  const parametros = typeof filtros === "string" ? { grupo: filtros } : filtros;
  const result = await ejecutarLectura(PERMISOS.tipoTramiteVer, ({ token }) =>
    listarTiposTramite(token, parametros),
  );
  return result.ok
    ? { ok: true, tipos: result.datos }
    : { ok: false, mensaje: result.mensaje };
}

function construirDto(
  valores: Record<string, ValorFormulario>,
): TipoTramiteDto {
  return {
    nombre: texto(valores.nombre),
    grupo: texto(valores.grupo) as TipoTramite["grupo"],
    descripcion: opcional(valores.descripcion),
    unidad_organizacional_id: opcional(valores.unidad_organizacional_id),
  };
}

export async function crearTipoTramiteAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(tipoTramiteSchema, valores);
  if (!validacion.ok)
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  return ejecutarAccion(
    PERMISOS.tipoTramiteCrear,
    async ({ token }) => {
      const tipo = await crearTipoTramite(token, construirDto(valores));
      return `Tipo de trámite ${tipo.nombre} registrado correctamente.`;
    },
    [RUTAS.tramiteTipos],
  );
}

export async function actualizarTipoTramiteAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(tipoTramiteSchema, valores);
  if (!validacion.ok)
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  return ejecutarAccion(
    PERMISOS.tipoTramiteEditar,
    async ({ token }) => {
      const tipo = await actualizarTipoTramite(
        token,
        id,
        construirDto(valores),
      );
      return `Tipo de trámite ${tipo.nombre} actualizado correctamente.`;
    },
    [RUTAS.tramiteTipos],
  );
}

export async function cambiarEstadoTipoTramiteAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tipoTramiteEstado,
    async ({ token }) => {
      const resultado = await cambiarEstadoTipoTramite(token, id);
      return (
        resultado.message ||
        "Estado del tipo de trámite actualizado correctamente."
      );
    },
    [RUTAS.tramiteTipos],
  );
}
export async function listarPagosTramitesAction(
  params: ParametrosListado,
  filtros: FiltrosPagos = {},
): Promise<ResultadoListado<PagoTramite>> {
  const result = await ejecutarLectura(PERMISOS.pagoVer, ({ token }) =>
    listarPagosTramites(token, params, filtros),
  );
  return result.ok
    ? { ok: true, pagina: result.datos }
    : { ok: false, mensaje: result.mensaje };
}

export async function listarTiposTramitePorUnidadAction(
  unidadesIds: string | string[],
): Promise<ResultadoTiposTramite> {
  const result = await ejecutarLectura(PERMISOS.tipoTramiteVer, ({ token }) =>
    listarTiposTramitePorUnidad(token, unidadesIds),
  );

  return result.ok
    ? { ok: true, tipos: result.datos }
    : { ok: false, mensaje: result.mensaje };
}
