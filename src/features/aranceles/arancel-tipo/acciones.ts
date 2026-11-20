"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";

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

import type { TipoArancel } from "./tipos";
import {
  actualizarTipoArancel,
  cambiarEstadoTipoArancel,
  crearTipoArancel,
  listarTiposArancel,
} from "./services/arancel-tipo.service";
import { tipoArancelSchema } from "./schemas/arancel-tipo.schema";

export async function listarTiposArancelAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<TipoArancel>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelTipoVer,
    ({ token }) => listarTiposArancel(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/* ------------------------------------------------------------
   CREAR TIPO DE ARANCEL
------------------------------------------------------------ */

export async function crearTipoArancelAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(tipoArancelSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const datos = {
    nombre: texto(valores.nombre),
    tipo: texto(valores.tipo),
    grupo: texto(valores.grupo),
  };

  if (!datos.nombre || !datos.tipo || !datos.grupo) {
    return {
      ok: false,
      mensaje: "Nombre, tipo y grupo son obligatorios.",
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelTipoGestionar,
    async ({ token }) => {
      const respuesta = await crearTipoArancel(token, datos);

      return respuesta.message || "Tipo de arancel registrado correctamente.";
    },
    [RUTAS.arancelTipos],
  );
}

/* ------------------------------------------------------------
   ACTUALIZAR TIPO DE ARANCEL
------------------------------------------------------------ */

export async function actualizarTipoArancelAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(tipoArancelSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const datos = {
    nombre: texto(valores.nombre),
    tipo: texto(valores.tipo),
    grupo: texto(valores.grupo),
  };

  if (!datos.nombre || !datos.tipo || !datos.grupo) {
    return {
      ok: false,
      mensaje: "Nombre, tipo y grupo son obligatorios.",
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelTipoGestionar,
    async ({ token }) => {
      const respuesta = await actualizarTipoArancel(token, id, datos);

      return respuesta.message || "Tipo de arancel actualizado correctamente.";
    },
    [RUTAS.arancelTipos],
  );
}

/* ------------------------------------------------------------
   CAMBIAR ESTADO
------------------------------------------------------------ */

export async function cambiarEstadoTipoArancelAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelTipoGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoTipoArancel(token, id);

      return respuesta.message || "Estado del tipo de arancel actualizado.";
    },
    [RUTAS.arancelTipos],
  );
}
