"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelDetalleSchema } from "./schemas/arancel-detalle.schema";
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
import type { ArancelDetalle, ArancelDetalleIdResponse } from "./tipos";

import {
  listarArancelesDetalle,
  crearArancelDetalle,
  actualizarArancelDetalle,
  cambiarEstadoArancelDetalle,
  buscarArancelDetallePorId,
} from "./services/servicio-detalles";

function obtenerMonto(valor: ValorFormulario): number | null {
  if (valor === "" || valor === null || valor === undefined) {
    return null;
  }

  const monto = Number(String(valor).replace(",", "."));

  return Number.isFinite(monto) ? monto : null;
}

/* -----------------------------------------------------------
   Arancel detalle
----------------------------------------------------------- */

export async function listarArancelesDetalleAction(
  parametros: ParametrosListado,
  grupo?: string,
): Promise<ResultadoListado<ArancelDetalle>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) => listarArancelesDetalle(token, parametros, grupo),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}
/* -----------------------------------------------------------
   Crear
----------------------------------------------------------- */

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
    unidad_ejecutora_id: texto(valores.unidad_ejecutora_id),
    nro_arancel: texto(valores.nro_arancel),
    grupo: texto(valores.grupo),
    descripcion: texto(valores.descripcion),
    monto_variable: valores.monto_variable === true,
    monto: valores.monto_variable === true ? obtenerMonto(valores.monto) : null,
  };

  if (
    !datos.arancel_general_id ||
    !datos.unidad_ejecutora_id ||
    !datos.nro_arancel
  ) {
    return {
      ok: false,
      mensaje:
        "Arancel general, unidad ejecutora y número de arancel son obligatorios.",
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelDetalle(token, datos);

      return (
        respuesta.message || "Detalle de arancel registrado correctamente."
      );
    },
    [RUTAS.arancelDetalles],
  );
}

/* -----------------------------------------------------------
   Actualizar
----------------------------------------------------------- */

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

  const datos = {
    arancel_general_id: texto(valores.arancel_general_id),
    unidad_ejecutora_id: texto(valores.unidad_ejecutora_id),
    nro_arancel: texto(valores.nro_arancel),
    grupo: texto(valores.grupo),
    descripcion: texto(valores.descripcion),
    monto_variable: valores.monto_variable === true,
    monto: valores.monto_variable === true ? obtenerMonto(valores.monto) : null,
  };

  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelDetalle(token, id, datos);

      return (
        respuesta.message || "Detalle de arancel actualizado correctamente."
      );
    },
    [RUTAS.arancelDetalles],
  );
}

/* -----------------------------------------------------------
   Cambiar estado
----------------------------------------------------------- */

export async function cambiarEstadoArancelDetalleAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelDetalle(token, id);

      return respuesta.message || "Estado del detalle actualizado.";
    },
    [RUTAS.arancelDetalles],
  );
}

export async function buscarArancelDetallePorIdAction(
  id: string,
): Promise<
  { ok: true; datos: ArancelDetalleIdResponse } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) => buscarArancelDetallePorId(token, id),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}
