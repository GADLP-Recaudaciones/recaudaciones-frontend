"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelRangoSchema } from "./schemas/arancel-rango.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, numero } from "@/features/shared/schemas/campos";
import type { ArancelRango } from "./tipos";
import {
  listarArancelesRango,
  crearArancelRango,
  actualizarArancelRango,
  cambiarEstadoArancelRango,
} from "./services/servicio-rangos";

/* --------------------------------------------------------------------- Rangos */
export async function listarArancelesRangoAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<ArancelRango>> {
  const resultado = await ejecutarLectura(PERMISOS.arancelRangoVer, ({ token }) =>
    listarArancelesRango(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearArancelRangoAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(arancelRangoSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    tarifa_id: texto(valores.tarifa_id),
    desde: numero(valores.desde),
    hasta: texto(valores.hasta) ? numero(valores.hasta) : null,
    base_fija: numero(valores.base_fija),
    porcentaje: numero(valores.porcentaje),
    excedente: numero(valores.excedente),
  };
  if (!datos.tarifa_id) return { ok: false, mensaje: "La tarifa es obligatoria." };
  return ejecutarAccion(
    PERMISOS.arancelRangoGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelRango(token, datos);
      return respuesta.message || "Rango registrado correctamente.";
    },
    [RUTAS.arancelRangos],
  );
}

export async function actualizarArancelRangoAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(arancelRangoSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.arancelRangoGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelRango(token, id, {
        tarifa_id: texto(valores.tarifa_id),
        desde: numero(valores.desde),
        hasta: texto(valores.hasta) ? numero(valores.hasta) : null,
        base_fija: numero(valores.base_fija),
        porcentaje: numero(valores.porcentaje),
        excedente: numero(valores.excedente),
      });
      return respuesta.message || "Rango actualizado correctamente.";
    },
    [RUTAS.arancelRangos],
  );
}

export async function cambiarEstadoArancelRangoAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelRangoGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelRango(token, id);
      return respuesta.message || "Estado del rango actualizado.";
    },
    [RUTAS.arancelRangos],
  );
}

