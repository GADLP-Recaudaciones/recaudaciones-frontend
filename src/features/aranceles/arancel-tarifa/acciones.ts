"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelTarifaSchema } from "./schemas/arancel-tarifa.schema";

import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";

import {
  ejecutarAccion,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";

import { fecha, fechaOpcional } from "@/features/shared/schemas/campos";

import type { ArancelTarifa, ArancelTarifaDto } from "./tipos";

import {
  listarArancelesTarifas,
  crearArancelTarifa,
  actualizarArancelTarifa,
  cambiarEstadoArancelTarifa,
  ParametrosListadoArancelTarifa,
} from "./services/servicio-tarifas";

/* -----------------------------------------------------------
   Listar
----------------------------------------------------------- */

export async function listarArancelesTarifasAction(
  parametros: ParametrosListadoArancelTarifa,
): Promise<ResultadoListado<ArancelTarifa>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelTarifaVer,
    ({ token }) => listarArancelesTarifas(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/* -----------------------------------------------------------
   Crear
----------------------------------------------------------- */

export async function crearArancelTarifaAction(
  valores: ArancelTarifaDto,
): Promise<ResultadoAccion> {
  const datos = {
    arancel_detalle_id: valores.arancel_detalle_id,
    vigente_desde: fecha(valores.vigente_desde),
    vigente_hasta: fechaOpcional(valores.vigente_hasta),
    monto: valores.monto,
    tipo: valores.tipo ?? "",
    descripcion: valores.descripcion ?? null,
    tipo_moneda: valores.tipo_moneda ?? "",
  };

  const validacion = validarFormulario(arancelTarifaSchema, datos);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelTarifaGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelTarifa(token, {
        arancel_detalle_id: datos.arancel_detalle_id,
        vigente_desde: datos.vigente_desde,
        vigente_hasta: datos.vigente_hasta || null,
        monto: datos.monto,
        tipo: datos.tipo,
        descripcion: datos.descripcion,
        tipo_moneda: datos.tipo_moneda,
      });

      return respuesta.message || "Tarifa de arancel registrada correctamente.";
    },
    [RUTAS.arancelTarifas],
  );
}

/* -----------------------------------------------------------
   Actualizar
----------------------------------------------------------- */

export async function actualizarArancelTarifaAction(
  id: string,
  valores: ArancelTarifaDto,
): Promise<ResultadoAccion> {
  const datos = {
    arancel_detalle_id: valores.arancel_detalle_id,
    vigente_desde: fecha(valores.vigente_desde),
    vigente_hasta: fechaOpcional(valores.vigente_hasta),
    monto: valores.monto,
    tipo: valores.tipo ?? "",
    descripcion: valores.descripcion ?? null,
    tipo_moneda: valores.tipo_moneda ?? "",
  };

  const validacion = validarFormulario(arancelTarifaSchema, datos);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelTarifaGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelTarifa(token, id, {
        arancel_detalle_id: datos.arancel_detalle_id,
        vigente_desde: datos.vigente_desde,
        vigente_hasta: datos.vigente_hasta || null,
        monto: datos.monto,
        tipo: valores.tipo ?? "",
        descripcion: valores.descripcion ?? null,
        tipo_moneda: valores.tipo_moneda ?? "",
      });

      return (
        respuesta.message || "Tarifa de arancel actualizada correctamente."
      );
    },
    [RUTAS.arancelTarifas],
  );
}

/* -----------------------------------------------------------
   Cambiar estado
----------------------------------------------------------- */

export async function cambiarEstadoArancelTarifaAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelTarifaGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelTarifa(token, id);

      return respuesta.message || "Estado de tarifa actualizado correctamente.";
    },
    [RUTAS.arancelTarifas],
  );
}
