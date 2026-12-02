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
import type {
  ArancelDetalle,
  ArancelDetalleRelacionDto,
  ArancelDetalleRelacionItem,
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
