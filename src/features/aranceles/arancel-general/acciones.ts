"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelGeneralSchema } from "./schemas/arancel-general.schema";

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

import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";

import type { ArancelGeneral, ArancelGeneralDetalleResponse } from "./tipos";

import {
  listarArancelesGenerales,
  crearArancelGeneral,
  actualizarArancelGeneral,
  cambiarEstadoArancelGeneral,
  obtenerArancelGeneralPorId,
} from "./services/servicio-aranceles-generales";

/* --------------------------------------------------------
   Listar aranceles generales
-------------------------------------------------------- */

export async function listarArancelesGeneralesAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<ArancelGeneral>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelGeneralVer,
    ({ token }) => listarArancelesGenerales(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/* --------------------------------------------------------
   Crear arancel general
-------------------------------------------------------- */

export async function crearArancelGeneralAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(arancelGeneralSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const datos = {
    nombre: texto(valores.nombre),
    descripcion: opcional(valores.descripcion),
    codigo: texto(valores.codigo),
  };

  if (!datos.nombre) {
    return {
      ok: false,
      mensaje: "El nombre del arancel es obligatorio.",
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelGeneral(token, datos);

      return respuesta.message || "Arancel general registrado correctamente.";
    },
    [RUTAS.arancelGeneral],
  );
}

/* --------------------------------------------------------
   Actualizar arancel general
-------------------------------------------------------- */

export async function actualizarArancelGeneralAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(arancelGeneralSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelGeneral(token, id, {
        nombre: texto(valores.nombre),
        descripcion: opcional(valores.descripcion),
      });

      return respuesta.message || "Arancel general actualizado correctamente.";
    },
    [RUTAS.arancelGeneral],
  );
}

/* --------------------------------------------------------
   Cambiar estado
-------------------------------------------------------- */

export async function cambiarEstadoArancelGeneralAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelGeneral(token, id);

      return respuesta.message || "Estado del arancel general actualizado.";
    },
    [RUTAS.arancelGeneral],
  );
}

export async function obtenerArancelGeneralPorIdAction(
  id: string,
): Promise<
  | { ok: true; datos: ArancelGeneralDetalleResponse }
  | { ok: false; mensaje: string }
> {
  if (!id?.trim()) {
    return {
      ok: false,
      mensaje: "El identificador del arancel general es obligatorio.",
    };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.arancelGeneralVer,
    ({ token }) => obtenerArancelGeneralPorId(token, id),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}
