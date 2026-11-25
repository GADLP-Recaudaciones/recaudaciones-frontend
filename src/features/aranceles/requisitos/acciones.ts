"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import {
  arancelRequisitoBulkSchema,
  arancelRequisitoCrearSchema,
  arancelRequisitoSchema,
} from "./schemas/arancel-requisito.schema";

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

import type { ArancelRequisito, ArancelRequisitoBulkDto } from "./tipos";

import {
  listarArancelesRequisito,
  crearArancelRequisito,
  crearArancelRequisitoEnBloque,
  actualizarArancelRequisito,
  cambiarEstadoArancelRequisito,
} from "./services/servicio-requisitos";

/* ----------------------------------------------------------------- Requisitos */

export async function listarArancelesRequisitoAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<ArancelRequisito>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelRequisitoVer,
    ({ token }) => listarArancelesRequisito(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/** Registrar un requisito individual. */
export async function crearArancelRequisitoAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(arancelRequisitoCrearSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const datos = {
    arancel_detalle_id: texto(valores.arancel_detalle_id),
    requisito_id: texto(valores.requisito_id),
  };

  return ejecutarAccion(
    PERMISOS.arancelRequisitoGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelRequisito(token, datos);

      return (
        respuesta.message || "Requisito asociado al arancel correctamente."
      );
    },
    [RUTAS.arancelRequisitos],
  );
}

/** Registrar varios requisitos en una sola operación. */
export async function crearArancelRequisitoEnBloqueAction(
  datos: ArancelRequisitoBulkDto,
): Promise<ResultadoAccion> {
  const validacion = arancelRequisitoBulkSchema.safeParse(datos);

  if (!validacion.success) {
    const errores: Record<string, string> = {};

    for (const error of validacion.error.issues) {
      const campo = error.path.join(".");

      errores[campo] = error.message;
    }

    return {
      ok: false,
      mensaje: "Verifica los datos de los requisitos.",
      errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelRequisitoGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelRequisitoEnBloque(
        token,
        validacion.data,
      );

      return (
        respuesta.message || "Requisitos asociados al arancel correctamente."
      );
    },
    [RUTAS.arancelRequisitos],
  );
}

/** Actualizar un requisito asociado al detalle del arancel. */
export async function actualizarArancelRequisitoAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(arancelRequisitoSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  console.log("VALORES ORIGINALES:", valores);
  console.log("ORDEN:", valores.orden);
  console.log("TIPO:", typeof valores.orden);
  const datos = {
    arancel_detalle_id: texto(valores.arancel_detalle_id),
    requisito_id: texto(valores.requisito_id),
    orden: Number(valores.orden),
  };

  return ejecutarAccion(
    PERMISOS.arancelRequisitoGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelRequisito(token, id, datos);

      return (
        respuesta.message || "Requisito de arancel actualizado correctamente."
      );
    },
    [RUTAS.arancelRequisitos],
  );
}

/** Cambiar estado del requisito asociado. */
export async function cambiarEstadoArancelRequisitoAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelRequisitoGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelRequisito(token, id);

      return respuesta.message || "Estado del requisito actualizado.";
    },
    [RUTAS.arancelRequisitos],
  );
}
