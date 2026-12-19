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
import { opcional, texto } from "@/features/shared/schemas/campos";
import type {
  ArancelDetalle,
  ArancelDetalleRelacionDto,
  ArancelDetalleRelacionItem,
  PreviewNroArancelResponse,
  TipoRelacionArancel,
} from "./tipos";

import {
  listarArancelesDetalle,
  crearArancelDetalle,
  actualizarArancelDetalle,
  cambiarEstadoArancelDetalle,
  buscarArancelDetallePorId,
  crearRelacionArancelDetalle,
  actualizarRelacionArancelDetalle,
  cambiarEstadoRelacionArancelDetalle,
  obtenerHijosPorPadre,
  obtenerPadresPorHijo,
  previewNroArancelDetalle,
} from "./services/servicio-detalles";
import { ArancelDetalleRelacionesResponse } from "./arancel-detalle-relaciones.interface";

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
  filtros?: {
    grupo?: string;
    arancel_general_id?: string;
    tipo_relacion?: string;
    padre_id?: string;
    id?: string;
  },
): Promise<ResultadoListado<ArancelDetalle>> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) =>
      listarArancelesDetalle(
        token,
        parametros,
        filtros?.grupo,
        filtros?.tipo_relacion,
        filtros?.padre_id,
        filtros?.id,
        filtros?.arancel_general_id,
      ),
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

  // ⚠️ `nro_arancel` NO se envía: lo genera el backend.
  // ✅ `codigo_anterior` sí se envía si viene.
  const datos = {
    arancel_general_id: texto(valores.arancel_general_id),
    grupo: texto(valores.grupo),
    descripcion: texto(valores.descripcion),
    codigo_anterior: opcional(valores.codigo_anterior) ?? null,
  };

  if (!datos.arancel_general_id) {
    return {
      ok: false,
      mensaje: "El arancel general es obligatorio.",
    };
  }

  if (!datos.grupo) {
    return {
      ok: false,
      mensaje: "El grupo es obligatorio.",
    };
  }

  if (!datos.descripcion) {
    return {
      ok: false,
      mensaje: "La descripción es obligatoria.",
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

  // ⚠️ `nro_arancel` NO se envía: no se puede cambiar.
  // ⚠️ `codigo_anterior` NO se envía: nunca se actualiza.
  const datos = {
    arancel_general_id: texto(valores.arancel_general_id),
    grupo: texto(valores.grupo),
    descripcion: texto(valores.descripcion),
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
  | { ok: true; datos: ArancelDetalleRelacionesResponse }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) => buscarArancelDetallePorId(token, id),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/** Crear relación entre padre e hijo. */
export async function crearRelacionArancelDetalleAction(
  datos: ArancelDetalleRelacionDto,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await crearRelacionArancelDetalle(token, datos);

      return (
        respuesta.message ||
        "Relación entre aranceles registrada correctamente."
      );
    },
    [RUTAS.arancelDetalles],
  );
}

/** Actualizar relación entre padre e hijo. */
export async function actualizarRelacionArancelDetalleAction(
  id: string,
  datos: ArancelDetalleRelacionDto,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await actualizarRelacionArancelDetalle(
        token,
        id,
        datos,
      );

      return (
        respuesta.message ||
        "Relación entre aranceles actualizada correctamente."
      );
    },
    [RUTAS.arancelDetalles],
  );
}

/** Cambiar estado de una relación. */
export async function cambiarEstadoRelacionArancelDetalleAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.arancelDetalleGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoRelacionArancelDetalle(token, id);

      return respuesta.message || "Estado de la relación actualizado.";
    },
    [RUTAS.arancelDetalles],
  );
}

/** Obtener hijos de un arancel. */
export async function obtenerHijosPorPadreAction(
  padreId: string,
  tipoRelacion?: TipoRelacionArancel,
): Promise<
  | { ok: true; datos: ArancelDetalleRelacionItem[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) => obtenerHijosPorPadre(token, padreId, tipoRelacion),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/** Obtener padres de un arancel. */
export async function obtenerPadresPorHijoAction(
  hijoId: string,
  tipoRelacion?: TipoRelacionArancel,
): Promise<
  | { ok: true; datos: ArancelDetalleRelacionItem[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) => obtenerPadresPorHijo(token, hijoId, tipoRelacion),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function previewNroArancelDetalleAction(arancelGeneralId: string) {

  if (!arancelGeneralId) {
    return { ok: false, mensaje: "Debe seleccionar un arancel general." };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.arancelDetalleVer,
    ({ token }) => previewNroArancelDetalle(token, arancelGeneralId),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}
