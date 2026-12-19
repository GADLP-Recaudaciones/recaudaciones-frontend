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

import { texto, opcional } from "@/features/shared/schemas/campos";
import {
  ArancelCalculo,
  ArancelCalculoDto,
  CalcularArancelDto,
  CalcularArancelResponse,
  OrigenCalculo,
  TieneConfiguracionResponse,
  TipoCalculo,
} from "./tipos";
import {
  actualizarArancelCalculo,
  calcularArancel,
  cambiarEstadoArancelCalculo,
  crearArancelCalculo,
  listarArancelesCalculo,
  obtenerArancelCalculoPorArancelDetalle,
  obtenerArancelCalculoPorId,
  tieneConfiguracionArancel,
} from "./services/servicio-aranceles-calculo";
import { arancelCalculoSchema } from "./schemas/arancel-calculo.schema";

/* --------------------------------------------------------
   Listar configuraciones
-------------------------------------------------------- */

export async function listarArancelesCalculoAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<ArancelCalculo>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelCalculoVer,
    ({ token }) => listarArancelesCalculo(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/* --------------------------------------------------------
   Crear configuración
-------------------------------------------------------- */

export async function crearArancelCalculoAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(arancelCalculoSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  let configuracion: Record<string, unknown> = {};
  try {
    configuracion = JSON.parse(texto(valores.configuracion));
  } catch {
    return {
      ok: false,
      mensaje: "La configuración no es un JSON válido.",
    };
  }

  const datos: ArancelCalculoDto = {
    arancel_detalle_id: texto(valores.arancel_detalle_id),
    nombre: texto(valores.nombre),
    vigencia_desde: texto(valores.vigencia_desde),
    vigencia_hasta: opcional(valores.vigencia_hasta),
    origen_calculo: texto(valores.origen_calculo) as OrigenCalculo,
    tipo_calculo: valores.tipo_calculo as TipoCalculo,
    configuracion,
  };

  return ejecutarAccion(
    PERMISOS.arancelCalculoGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelCalculo(token, datos);

      return (
        respuesta.message ||
        "Configuración de cálculo registrada correctamente."
      );
    },
    [RUTAS.arancelCalculo],
  );
}

/* --------------------------------------------------------
   Actualizar configuración
-------------------------------------------------------- */

export async function actualizarArancelCalculoAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(arancelCalculoSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  let configuracion: Record<string, unknown> = {};
  try {
    configuracion = JSON.parse(texto(valores.configuracion));
  } catch {
    return {
      ok: false,
      mensaje: "La configuración no es un JSON válido.",
    };
  }

  const datos: ArancelCalculoDto = {
    arancel_detalle_id: texto(valores.arancel_detalle_id),
    nombre: texto(valores.nombre),
    vigencia_desde: texto(valores.vigencia_desde),
    vigencia_hasta: opcional(valores.vigencia_hasta),
    origen_calculo: texto(valores.origen_calculo) as OrigenCalculo,
    tipo_calculo: valores.tipo_calculo as TipoCalculo,
    configuracion,
  };
  return ejecutarAccion(
    PERMISOS.arancelCalculoGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelCalculo(token, id, datos);

      return (
        respuesta.message ||
        "Configuración de cálculo actualizada correctamente."
      );
    },
    [RUTAS.arancelCalculo],
  );
}

/* --------------------------------------------------------
   Cambiar estado
-------------------------------------------------------- */

export async function cambiarEstadoArancelCalculoAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelCalculoGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelCalculo(token, id);

      return (
        respuesta.message || "Estado de configuración de cálculo actualizado."
      );
    },
    [RUTAS.arancelCalculo],
  );
}

/* --------------------------------------------------------
   Obtener por ID
-------------------------------------------------------- */

export async function obtenerArancelCalculoPorIdAction(id: string) {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelCalculoVer,
    ({ token }) => obtenerArancelCalculoPorId(token, id),
  );

  return resultado.ok
    ? {
        ok: true as const,
        datos: resultado.datos,
      }
    : {
        ok: false as const,
        mensaje: resultado.mensaje,
      };
}

/* --------------------------------------------------------
   Calcular arancel
-------------------------------------------------------- */

export async function calcularArancelAction(
  datos: CalcularArancelDto,
): Promise<
  { ok: true; datos: CalcularArancelResponse } | { ok: false; mensaje: string }
> {
  return ejecutarLectura(PERMISOS.arancelCalculoVer, ({ token }) =>
    calcularArancel(token, datos),
  ).then((resultado) =>
    resultado.ok
      ? { ok: true as const, datos: resultado.datos }
      : { ok: false as const, mensaje: resultado.mensaje },
  );
}

/* --------------------------------------------------------
   Verificar si tiene configuración
-------------------------------------------------------- */

export async function tieneConfiguracionArancelAction(
  arancelDetalleId: string,
): Promise<
  | { ok: true; datos: TieneConfiguracionResponse }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelCalculoVer,
    ({ token }) => tieneConfiguracionArancel(token, arancelDetalleId),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}
export async function obtenerArancelCalculoPorArancelDetalleAction(
  arancelDetalleId: string,
) {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelCalculoVer,
    ({ token }) =>
      obtenerArancelCalculoPorArancelDetalle(token, arancelDetalleId),
  );

  return resultado.ok
    ? {
        ok: true as const,
        datos: resultado.datos,
      }
    : {
        ok: false as const,
        mensaje: resultado.mensaje,
      };
}
