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
  obtenerArancelCalculoDetallePorId,
} from "./services/servicio-aranceles-calculo-detalles";
import {
  arancelCalculoDetalleSchema,
  arancelCalculoDetalleVariosSchema,
} from "./schemas/arancel-calculo-detalle.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import z from "zod";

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
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  // Validar el identificador principal con el esquema compartido.
  const validacionId = z
    .string()
    .uuid("Debe seleccionar una configuración de cálculo válida")
    .safeParse(valores.arancel_calculo_id);

  if (!validacionId.success) {
    return {
      ok: false,
      mensaje: "Seleccione una configuración de cálculo válida",
      errores: {
        arancel_calculo_id: validacionId.error.issues[0].message,
      },
    };
  }

  // El arreglo se valida localmente con Zod.
  const detalles = valores.detalles;

  if (!Array.isArray(detalles)) {
    return {
      ok: false,
      mensaje: "Debe registrar al menos un rango de cálculo",
      errores: {
        detalles: "Debe registrar al menos un rango de cálculo",
      },
    };
  }

  const resultado = arancelCalculoDetalleVariosSchema.safeParse({
    arancel_calculo_id: valores.arancel_calculo_id,
    detalles,
  });

  if (!resultado.success) {
    const errores: Record<string, string> = {};

    resultado.error.issues.forEach((error) => {
      errores[error.path.join(".")] = error.message;
    });

    return {
      ok: false,
      mensaje: "Verifique los datos de los rangos de cálculo",
      errores,
    };
  }

  const datos: ArancelCalculoDetalleVariosDto = {
    arancel_calculo_id: resultado.data.arancel_calculo_id,

    detalles: resultado.data.detalles.map((detalle) => ({
      desde: detalle.desde,
      hasta: detalle.hasta,
      porcentaje_base: detalle.porcentaje_base,
      monto_base: detalle.monto_base,
      porcentaje_excedente: detalle.porcentaje_excedente,
    })),
  };

  return ejecutarAccion(
    PERMISOS.arancelCalculoDetalleGestionar,
    async ({ token }) => {
      const respuesta = await crearVariosArancelCalculoDetalle(token, datos);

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
  const validacion = validarFormulario(arancelCalculoDetalleSchema, valores);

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
