"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelGeneralSchema } from "./schemas/arancel-general.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";
import type { ArancelGeneral } from "./tipos";
import {
  listarArancelesGenerales,
  crearArancelGeneral,
  actualizarArancelGeneral,
  cambiarEstadoArancelGeneral,
} from "./services/servicio-aranceles-generales";

/* -------------------------------------------------------- Aranceles generales */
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
    unidad_organizacional_id: texto(valores.unidad_organizacional_id),
    nro_arancel_gral: texto(valores.nro_arancel_gral),
    descripcion: texto(valores.descripcion),
    cuenta_destino_id: opcional(valores.cuenta_destino_id),
  };
  if (!datos.unidad_organizacional_id || !datos.nro_arancel_gral || !datos.descripcion) {
    return { ok: false, mensaje: "Unidad organizacional, número y descripción son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelGeneral(token, datos);
      return respuesta.message || "Arancel registrado correctamente.";
    },
    [RUTAS.arancelGenerales],
  );
}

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
        unidad_organizacional_id: texto(valores.unidad_organizacional_id),
        nro_arancel_gral: texto(valores.nro_arancel_gral),
        descripcion: texto(valores.descripcion),
        cuenta_destino_id: opcional(valores.cuenta_destino_id),
      });
      return respuesta.message || "Arancel actualizado correctamente.";
    },
    [RUTAS.arancelGenerales],
  );
}

export async function cambiarEstadoArancelGeneralAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelGeneral(token, id);
      return respuesta.message || "Estado del arancel actualizado.";
    },
    [RUTAS.arancelGenerales],
  );
}

