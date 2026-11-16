"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { interesSchema } from "./schemas/interes.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, numero } from "@/features/shared/schemas/campos";
import type { Interes } from "./tipos";
import {
  listarIntereses,
  crearInteres,
  actualizarInteres,
  cambiarEstadoInteres,
} from "./services/servicio-intereses";

/* ------------------------------------------------------------- Intereses */
export async function listarInteresesAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Interes>> {
  const resultado = await ejecutarLectura(PERMISOS.interesVer, ({ token }) =>
    listarIntereses(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearInteresAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(interesSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const fecha = texto(valores.fecha_publicacion);
  const valor = numero(valores.valor);
  if (!fecha) return { ok: false, mensaje: "La fecha es obligatoria." };
  if (valor < 4 || valor > 8) {
    return { ok: false, mensaje: "El interÃ©s debe estar entre 4 y 8." };
  }
  return ejecutarAccion(
    PERMISOS.interesGestionar,
    async ({ token }) => {
      const respuesta = await crearInteres(token, {
        fecha_publicacion: fecha,
        valor,
      });
      return respuesta.message || "InterÃ©s registrado correctamente.";
    },
    [RUTAS.catalogoIntereses],
  );
}

export async function actualizarInteresAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(interesSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.interesGestionar,
    async ({ token }) => {
      const respuesta = await actualizarInteres(token, id, {
        fecha_publicacion: texto(valores.fecha_publicacion),
        valor: numero(valores.valor),
      });
      return respuesta.message || "InterÃ©s actualizado correctamente.";
    },
    [RUTAS.catalogoIntereses],
  );
}

export async function cambiarEstadoInteresAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.interesGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoInteres(token, id);
      return respuesta.message || "Estado del interÃ©s actualizado.";
    },
    [RUTAS.catalogoIntereses],
  );
}

