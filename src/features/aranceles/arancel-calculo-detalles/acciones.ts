"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";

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
import {
  ActualizarArancelCalculoDetalleDto,
  ArancelCalculoDetalle,
  ArancelCalculoDetalleDto,
  ArancelCalculoDetalleVariosDto,
} from "./tipos";
import {
  actualizarArancelCalculoDetalle,
  cambiarEstadoArancelCalculoDetalle,
  crearArancelCalculoDetalle,
  crearVariosArancelCalculoDetalle,
  listarArancelesCalculoDetalle,
  listarArancelesCalculoDetallePorConfiguracion,
  obtenerArancelCalculoDetallePorId,
} from "./services/servicio-aranceles-calculo-detalles";
import {
  actualizarArancelCalculoDetalleSchema,
  arancelCalculoDetalleSchema,
  arancelCalculoDetalleVariosSchema,
} from "./schemas/arancel-calculo-detalle.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";

/**
 * Convierte un valor del formulario a número.
 */
function numero(valor: ValorFormulario): number {
  return Number(valor);
}

/**
 * Convierte el límite superior vacío a NULL.
 */
function numeroNulo(valor: ValorFormulario): number | null {
  if (valor === null || valor === undefined || valor === "") {
    return null;
  }

  return Number(valor);
}

/* --------------------------------------------------------
   Listar detalles de cálculo
-------------------------------------------------------- */

export async function listarArancelesCalculoDetalleAction(
  parametros: ParametrosListado & {
    arancel_calculo_id?: string;
  },
): Promise<ResultadoListado<ArancelCalculoDetalle>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelCalculoDetalleVer,
    ({ token }) => listarArancelesCalculoDetalle(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/* --------------------------------------------------------
   Crear un detalle de cálculo
-------------------------------------------------------- */

export async function crearArancelCalculoDetalleAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(arancelCalculoDetalleSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const datos: ArancelCalculoDetalleDto = {
    arancel_calculo_id: String(valores.arancel_calculo_id),
    desde: numero(valores.desde),
    hasta: numeroNulo(valores.hasta),
    porcentaje_base: numero(valores.porcentaje_base),
    monto_base: numero(valores.monto_base),
    porcentaje_excedente: numero(valores.porcentaje_excedente),
  };

  return ejecutarAccion(
    PERMISOS.arancelCalculoDetalleGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelCalculoDetalle(token, datos);

      return (
        respuesta.message || "Detalle de cálculo registrado correctamente."
      );
    },
    [RUTAS.arancelCalculoDetalle],
  );
}

/* --------------------------------------------------------
   Crear varios detalles de cálculo
-------------------------------------------------------- */

export async function crearVariosArancelCalculoDetalleAction(
  datos: ArancelCalculoDetalleVariosDto,
): Promise<ResultadoAccion> {
  const validacion = arancelCalculoDetalleVariosSchema.safeParse(datos);

  if (!validacion.success) {
    const errores: Record<string, string> = {};

    validacion.error.issues.forEach((error) => {
      errores[error.path.join(".")] = error.message;
    });

    return {
      ok: false,
      mensaje: "Verifique los datos de los rangos de cálculo",
      errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelCalculoDetalleGestionar,
    async ({ token }) => {
      const respuesta = await crearVariosArancelCalculoDetalle(
        token,
        validacion.data,
      );

      return (
        respuesta.message || "Detalles de cálculo registrados correctamente."
      );
    },
    [RUTAS.arancelCalculoDetalle],
  );
}

/* --------------------------------------------------------
   Actualizar detalle de cálculo
-------------------------------------------------------- */

export async function actualizarArancelCalculoDetalleAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(
    actualizarArancelCalculoDetalleSchema,
    valores,
  );

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const datos: ActualizarArancelCalculoDetalleDto = {
    desde: numero(valores.desde),
    hasta: numeroNulo(valores.hasta),
    porcentaje_base: numero(valores.porcentaje_base),
    monto_base: numero(valores.monto_base),
    porcentaje_excedente: numero(valores.porcentaje_excedente),
  };

  return ejecutarAccion(
    PERMISOS.arancelCalculoDetalleGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelCalculoDetalle(token, id, datos);

      return (
        respuesta.message || "Detalle de cálculo actualizado correctamente."
      );
    },
    [RUTAS.arancelCalculoDetalle],
  );
}

/* --------------------------------------------------------
   Cambiar estado
-------------------------------------------------------- */

export async function cambiarEstadoArancelCalculoDetalleAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelCalculoDetalleGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelCalculoDetalle(token, id);

      return (
        respuesta.message ||
        "Estado del detalle de cálculo actualizado correctamente."
      );
    },
    [RUTAS.arancelCalculoDetalle],
  );
}

/* --------------------------------------------------------
   Obtener detalle por ID
-------------------------------------------------------- */

export async function obtenerArancelCalculoDetallePorIdAction(id: string) {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelCalculoDetalleVer,
    ({ token }) => obtenerArancelCalculoDetallePorId(token, id),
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

export async function listarArancelesCalculoDetallePorConfiguracionAction(
  arancelCalculoId: string,
): Promise<
  { ok: true; datos: ArancelCalculoDetalle[] } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelCalculoDetalleVer,
    ({ token }) =>
      listarArancelesCalculoDetallePorConfiguracion(token, arancelCalculoId),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}
