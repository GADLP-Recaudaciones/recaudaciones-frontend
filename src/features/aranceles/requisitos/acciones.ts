"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelRequisitoSchema } from "./schemas/arancel-requisito.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, numero } from "@/features/shared/schemas/campos";
import type { ArancelRequisito } from "./tipos";
import {
  listarArancelesRequisito,
  crearArancelRequisito,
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

export async function crearArancelRequisitoAction(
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
  const datos = {
    tipo_tramite_id: texto(valores.tipo_tramite_id),
    requisito_catalogo_id: texto(valores.requisito_catalogo_id),
    obligatorio: valores.obligatorio === true,
    orden: Math.max(1, Math.trunc(numero(valores.orden))),
  };
  if (!datos.tipo_tramite_id || !datos.requisito_catalogo_id) {
    return { ok: false, mensaje: "Tipo de trÃ¡mite y requisito son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.arancelRequisitoGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelRequisito(token, datos);
      return respuesta.message || "Requisito del trÃ¡mite registrado correctamente.";
    },
    [RUTAS.arancelRequisitos],
  );
}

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
  return ejecutarAccion(
    PERMISOS.arancelRequisitoGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelRequisito(token, id, {
        tipo_tramite_id: texto(valores.tipo_tramite_id),
        requisito_catalogo_id: texto(valores.requisito_catalogo_id),
        obligatorio: valores.obligatorio === true,
        orden: Math.max(1, Math.trunc(numero(valores.orden))),
      });
      return respuesta.message || "Requisito del trÃ¡mite actualizado correctamente.";
    },
    [RUTAS.arancelRequisitos],
  );
}

export async function cambiarEstadoArancelRequisitoAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelRequisitoGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelRequisito(token, id);
      return respuesta.message || "Estado del requisito actualizado.";
    },
    [RUTAS.arancelRequisitos],
  );
}

