"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelDetalleSchema } from "./schemas/arancel-detalle.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";
import type { ArancelDetalle } from "./tipos";
import {
  listarArancelesDetalle,
  crearArancelDetalle,
  actualizarArancelDetalle,
  cambiarEstadoArancelDetalle,
} from "./services/servicio-detalles";

/* ----------------------------------------------------------- Arancel detalle */
export async function listarArancelesDetalleAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<ArancelDetalle>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) => listarArancelesDetalle(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearArancelDetalleAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(arancelDetalleSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    arancel_general_id: texto(valores.arancel_general_id),
    tipo_tramite_id: texto(valores.tipo_tramite_id),
    nro_arancel_det: texto(valores.nro_arancel_det),
    descripcion: texto(valores.descripcion),
    monto_variable: valores.monto_variable === true,
    unidad_calculo: opcional(valores.unidad_calculo),
  };
  if (!datos.arancel_general_id || !datos.tipo_tramite_id || !datos.nro_arancel_det) {
    return { ok: false, mensaje: "Arancel general, tipo de trÃ¡mite y nÃºmero son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelDetalle(token, datos);
      return respuesta.message || "Detalle de arancel registrado correctamente.";
    },
    [RUTAS.arancelDetalles],
  );
}

export async function actualizarArancelDetalleAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(arancelDetalleSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelDetalle(token, id, {
        arancel_general_id: texto(valores.arancel_general_id),
        tipo_tramite_id: texto(valores.tipo_tramite_id),
        nro_arancel_det: texto(valores.nro_arancel_det),
        descripcion: texto(valores.descripcion),
        monto_variable: valores.monto_variable === true,
        unidad_calculo: opcional(valores.unidad_calculo),
      });
      return respuesta.message || "Detalle de arancel actualizado correctamente.";
    },
    [RUTAS.arancelDetalles],
  );
}

export async function cambiarEstadoArancelDetalleAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelDetalle(token, id);
      return respuesta.message || "Estado del detalle actualizado.";
    },
    [RUTAS.arancelDetalles],
  );
}

