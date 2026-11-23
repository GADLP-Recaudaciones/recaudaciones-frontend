"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { ufvSchema } from "./schemas/ufv.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarAccionConDato, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, numero } from "@/features/shared/schemas/campos";
import type { Ufv } from "./tipos";
import {
  listarUfv,
  crearUfv,
  actualizarUfv,
  cambiarEstadoUfv,
  sincronizarUfv,
} from "./services/servicio-ufv";

/* ------------------------------------------------------------------- UFV */
export async function listarUfvAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Ufv>> {
  const resultado = await ejecutarLectura(PERMISOS.ufvVer, ({ token }) =>
    listarUfv(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearUfvAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(ufvSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const fecha = texto(valores.fecha);
  const valor = numero(valores.valor);
  if (!fecha) return { ok: false, mensaje: "La fecha es obligatoria." };
  if (valor <= 0) return { ok: false, mensaje: "El valor de la UFV debe ser mayor a 0." };
  return ejecutarAccion(
    PERMISOS.ufvGestionar,
    async ({ token }) => {
      const respuesta = await crearUfv(token, { fecha, valor });
      return respuesta.message || "UFV registrada correctamente.";
    },
    [RUTAS.catalogoUfv],
  );
}

export async function actualizarUfvAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(ufvSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.ufvGestionar,
    async ({ token }) => {
      const respuesta = await actualizarUfv(token, id, {
        fecha: texto(valores.fecha),
        valor: numero(valores.valor),
      });
      return respuesta.message || "UFV actualizada correctamente.";
    },
    [RUTAS.catalogoUfv],
  );
}

export async function cambiarEstadoUfvAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.ufvGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoUfv(token, id);
      return respuesta.message || "Estado de la UFV actualizado.";
    },
    [RUTAS.catalogoUfv],
  );
}

export async function sincronizarUfvAction(): Promise<
  | { ok: true; mensaje: string; registrado: boolean }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.ufvGestionar,
    async ({ token }) => {
      const respuesta = await sincronizarUfv(token);
      return {
        dato: respuesta.registrado,
        mensaje: respuesta.mensaje || "Sincronización de UFV ejecutada.",
      };
    },
    [RUTAS.catalogoUfv],
  );

  return resultado.ok
    ? { ok: true, mensaje: resultado.mensaje, registrado: resultado.dato }
    : resultado;
}

