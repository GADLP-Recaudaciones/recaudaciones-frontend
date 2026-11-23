"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { unidadEjecutoraSchema } from "./schemas/unidad-ejecutora.schema";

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
import { texto } from "@/features/shared/schemas/campos";

import type { UnidadEjecutora } from "./tipos";

import {
  listarUnidadesEjecutoras,
  crearUnidadEjecutora,
  actualizarUnidadEjecutora,
  cambiarEstadoUnidadEjecutora,
} from "./service/unidad-ejecutora.service";

/* ------------------------------------------------------------
   Listar unidades ejecutoras
------------------------------------------------------------ */

export async function listarUnidadesEjecutorasAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<UnidadEjecutora>> {
  const resultado = await ejecutarLectura(
    PERMISOS.unidadEjecutoraVer,
    ({ token }) => listarUnidadesEjecutoras(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/* ------------------------------------------------------------
   Crear unidad ejecutora
------------------------------------------------------------ */

export async function crearUnidadEjecutoraAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(unidadEjecutoraSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const datos = {
    tipo_arancel_id: texto(valores.tipo_arancel_id),
    unidad_organizacional_id: texto(valores.unidad_organizacional_id),
    nombre: texto(valores.nombre),
    codigo: texto(valores.codigo),
  };

  if (
    !datos.tipo_arancel_id ||
    !datos.unidad_organizacional_id ||
    !datos.nombre ||
    !datos.codigo
  ) {
    return {
      ok: false,
      mensaje: "Todos los campos son obligatorios.",
    };
  }

  return ejecutarAccion(
    PERMISOS.unidadEjecutoraGestionar,
    async ({ token }) => {
      const respuesta = await crearUnidadEjecutora(token, datos);

      return respuesta.message || "Unidad ejecutora registrada correctamente.";
    },
    [RUTAS.unidadesEjecutoras],
  );
}

/* ------------------------------------------------------------
   Actualizar unidad ejecutora
------------------------------------------------------------ */

export async function actualizarUnidadEjecutoraAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(unidadEjecutoraSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.unidadEjecutoraGestionar,
    async ({ token }) => {
      const respuesta = await actualizarUnidadEjecutora(token, id, {
        tipo_arancel_id: texto(valores.tipo_arancel_id),
        unidad_organizacional_id: texto(valores.unidad_organizacional_id),
        nombre: texto(valores.nombre),
        codigo: texto(valores.codigo),
      });

      return respuesta.message || "Unidad ejecutora actualizada correctamente.";
    },
    [RUTAS.unidadesEjecutoras],
  );
}

/* ------------------------------------------------------------
   Cambiar estado
------------------------------------------------------------ */

export async function cambiarEstadoUnidadEjecutoraAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.unidadEjecutoraGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoUnidadEjecutora(token, id);

      return respuesta.message || "Estado de la unidad ejecutora actualizado.";
    },
    [RUTAS.unidadesEjecutoras],
  );
}
