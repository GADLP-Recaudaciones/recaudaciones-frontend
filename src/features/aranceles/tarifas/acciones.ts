"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { tarifaSchema } from "./schemas/tarifa.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, numero, opcional } from "@/features/shared/schemas/campos";
import type { Tarifa } from "./tipos";
import {
  listarTarifas,
  crearTarifa,
  actualizarTarifa,
  cambiarEstadoTarifa,
} from "./services/servicio-tarifas";

/* -------------------------------------------------------------------- Tarifas */
export async function listarTarifasAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Tarifa>> {
  const resultado = await ejecutarLectura(PERMISOS.tarifaVer, ({ token }) =>
    listarTarifas(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearTarifaAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(tarifaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    arancel_det_id: texto(valores.arancel_det_id),
    vigente_desde: texto(valores.vigente_desde),
    vigente_hasta: opcional(valores.vigente_hasta),
    monto: numero(valores.monto),
    referencia_aprobacion: texto(valores.referencia_aprobacion),
  };
  if (!datos.arancel_det_id || !datos.vigente_desde || !datos.referencia_aprobacion) {
    return { ok: false, mensaje: "Detalle, vigencia y referencia son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.tarifaGestionar,
    async ({ token }) => {
      const respuesta = await crearTarifa(token, datos);
      return respuesta.message || "Tarifa registrada correctamente.";
    },
    [RUTAS.arancelTarifas],
  );
}

export async function actualizarTarifaAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(tarifaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.tarifaGestionar,
    async ({ token }) => {
      const respuesta = await actualizarTarifa(token, id, {
        arancel_det_id: texto(valores.arancel_det_id),
        vigente_desde: texto(valores.vigente_desde),
        vigente_hasta: opcional(valores.vigente_hasta),
        monto: numero(valores.monto),
        referencia_aprobacion: texto(valores.referencia_aprobacion),
      });
      return respuesta.message || "Tarifa actualizada correctamente.";
    },
    [RUTAS.arancelTarifas],
  );
}

export async function cambiarEstadoTarifaAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tarifaGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoTarifa(token, id);
      return respuesta.message || "Estado de la tarifa actualizado.";
    },
    [RUTAS.arancelTarifas],
  );
}

