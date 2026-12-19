"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { arancelGeneralSchema } from "./schemas/arancel-general.schema";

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

import type {
  ArancelesGeneralesPorUnidadesResponse,
  ArancelGeneral,
  ArancelGeneralCompletoResponse,
  PreviewCodigoResponse,
} from "./tipos";

import {
  listarArancelesGenerales,
  crearArancelGeneral,
  actualizarArancelGeneral,
  cambiarEstadoArancelGeneral,
  obtenerArancelGeneralPorId,
  listarArancelesGeneralesPorUnidades,
  previewCodigoArancelGeneral,
} from "./services/servicio-aranceles-generales";

/* --------------------------------------------------------
   Listar aranceles generales
-------------------------------------------------------- */

export async function listarArancelesGeneralesAction(
  parametros: ParametrosListado & {
    estado?: "TODOS" | "ACTIVOS" | "INACTIVOS";
    unidad_ejecutora_id?: string;
    nombre?: string;
    codigo?: string;
  },
): Promise<ResultadoListado<ArancelGeneral>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelGeneralVer,
    ({ token }) => listarArancelesGenerales(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/* --------------------------------------------------------
   Crear arancel general
-------------------------------------------------------- */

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
    unidad_ejecutora_id: texto(valores.unidad_ejecutora_id),
    nombre: texto(valores.nombre),
    descripcion: opcional(valores.descripcion),
  };

  if (!datos.unidad_ejecutora_id) {
    return {
      ok: false,
      mensaje: "La unidad ejecutora es obligatoria.",
    };
  }

  if (!datos.nombre) {
    return {
      ok: false,
      mensaje: "El nombre del arancel es obligatorio.",
    };
  }

  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await crearArancelGeneral(token, datos);

      return respuesta.message || "Arancel general registrado correctamente.";
    },
    [RUTAS.arancelGeneral],
  );
}

/* --------------------------------------------------------
   Actualizar arancel general
-------------------------------------------------------- */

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

  // ⚠️ `codigo` NO se envía: el backend lo recalcula si cambia la UE.
  const datos = {
    unidad_ejecutora_id: texto(valores.unidad_ejecutora_id),
    nombre: texto(valores.nombre),
    descripcion: opcional(valores.descripcion),
  };

  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await actualizarArancelGeneral(token, id, datos);

      return respuesta.message || "Arancel general actualizado correctamente.";
    },
    [RUTAS.arancelGeneral],
  );
}

/* --------------------------------------------------------
   Cambiar estado
-------------------------------------------------------- */

export async function cambiarEstadoArancelGeneralAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelGeneralGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoArancelGeneral(token, id);

      return respuesta.message || "Estado del arancel general actualizado.";
    },
    [RUTAS.arancelGeneral],
  );
}

/* --------------------------------------------------------
   Obtener por ID
-------------------------------------------------------- */

export async function obtenerArancelGeneralPorIdAction(id: string): Promise<
  | {
      ok: true;
      datos: ArancelGeneralCompletoResponse;
    }
  | {
      ok: false;
      mensaje: string;
    }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelGeneralVer,
    ({ token }) => obtenerArancelGeneralPorId(token, id),
  );

  return resultado.ok
    ? {
        ok: true,
        datos: resultado.datos,
      }
    : {
        ok: false,
        mensaje: resultado.mensaje,
      };
}

export async function listarArancelesGeneralesPorUnidadesAction(
  unidadesIds: string[],
): Promise<
  | {
      ok: true;
      aranceles: ArancelesGeneralesPorUnidadesResponse;
    }
  | {
      ok: false;
      mensaje: string;
    }
> {
  if (!unidadesIds.length) {
    return {
      ok: true,
      aranceles: [],
    };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.arancelGeneralVer,
    ({ token }) => listarArancelesGeneralesPorUnidades(token, unidadesIds),
  );

  return resultado.ok
    ? {
        ok: true,
        aranceles: resultado.datos,
      }
    : {
        ok: false,
        mensaje: resultado.mensaje,
      };
}

export async function previewCodigoArancelGeneralAction(
  unidadEjecutoraId: string,
): Promise<
  { ok: true; datos: PreviewCodigoResponse } | { ok: false; mensaje: string }
> {
  if (!unidadEjecutoraId) {
    return { ok: false, mensaje: "Debe seleccionar una unidad ejecutora." };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.arancelGeneralVer,
    ({ token }) => previewCodigoArancelGeneral(token, unidadEjecutoraId),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}
