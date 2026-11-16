"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { calendarioSchema } from "./schemas/calendario.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";
import type { Calendario } from "./tipos";
import {
  listarCalendario,
  crearCalendario,
  actualizarCalendario,
  cambiarEstadoCalendario,
} from "./services/servicio-calendario";

/* ------------------------------------------------------------ Calendario */
export async function listarCalendarioAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Calendario>> {
  const resultado = await ejecutarLectura(PERMISOS.calendarioVer, ({ token }) =>
    listarCalendario(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearCalendarioAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(calendarioSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const fecha = texto(valores.fecha);
  if (!fecha) return { ok: false, mensaje: "La fecha es obligatoria." };
  return ejecutarAccion(
    PERMISOS.calendarioGestionar,
    async ({ token }) => {
      const respuesta = await crearCalendario(token, {
        fecha,
        habil: valores.habil === true,
        descripcion: opcional(valores.descripcion),
      });
      return respuesta.message || "Fecha registrada correctamente.";
    },
    [RUTAS.catalogoCalendario],
  );
}

export async function actualizarCalendarioAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(calendarioSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.calendarioGestionar,
    async ({ token }) => {
      const respuesta = await actualizarCalendario(token, id, {
        fecha: texto(valores.fecha),
        habil: valores.habil === true,
        descripcion: opcional(valores.descripcion),
      });
      return respuesta.message || "Fecha actualizada correctamente.";
    },
    [RUTAS.catalogoCalendario],
  );
}

export async function cambiarEstadoCalendarioAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.calendarioGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoCalendario(token, id);
      return respuesta.message || "Estado de la fecha actualizado.";
    },
    [RUTAS.catalogoCalendario],
  );
}

